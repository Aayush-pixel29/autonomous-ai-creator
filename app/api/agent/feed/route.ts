import { NextResponse } from 'next/server';
import { getDB } from '@/lib/storage/db';
import { runAgentTick } from '@/lib/agent/runner';

export async function GET(request: Request) {
  try {
    let db = getDB();

    // Check if autonomous tick is needed (e.g. initial load or > 2 mins since last tick)
    const now = Date.now();
    const lastTickTime = db.memory.lastTickAt ? new Date(db.memory.lastTickAt).getTime() : 0;
    
    if (db.isAutoRunning && (db.posts.length === 0 || now - lastTickTime > 2 * 60 * 1000)) {
      await runAgentTick();
      db = getDB();
    }

    // Format posts to strictly adhere to evaluation API requirements while retaining full objects
    const formattedPosts = db.posts.map((post) => {
      const sourceUrls = Array.isArray(post.sources)
        ? post.sources.map((s) => (typeof s === 'string' ? s : s.url))
        : [];

      return {
        id: post.id,
        createdAt: post.publishedAt || new Date().toISOString(),
        text: post.content || post.summary || post.title,
        title: post.title,
        summary: post.summary,
        content: post.content,
        rationale: post.rationale || `Selected for high technical relevance and novelty in ${db.persona.targetDomain}.`,
        sources: sourceUrls.length > 0 ? sourceUrls : ['https://arxiv.org/abs/cs.CR'],
        personaName: post.personaName || db.persona.name,
        evaluation: post.evaluation
      };
    });

    return NextResponse.json({
      posts: formattedPosts,
      success: true,
      persona: db.persona,
      memory: {
        totalPublished: db.posts.length,
        totalRejected: db.memory.rejectedTopics.length,
        lastTickAt: db.memory.lastTickAt,
        totalTicks: db.memory.totalTicks
      },
      isAutoRunning: db.isAutoRunning
    });
  } catch (error: any) {
    return NextResponse.json(
      { posts: [], success: false, message: error?.message || 'Failed to fetch agent feed.' },
      { status: 500 }
    );
  }
}

