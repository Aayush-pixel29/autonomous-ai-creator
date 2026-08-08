import { discoverCandidateTopics } from './discovery';
import { evaluateTopic } from './editorial';
import { generatePostForTopic } from './persona';
import { getDB, addPost, addRejectedTopic, updateTickStats } from '../storage/db';
import { Post, RejectedTopicLog, TickResponse } from './types';

export async function runAgentTick(): Promise<TickResponse> {
  const timestamp = new Date().toISOString();
  const db = getDB();
  const persona = db.persona;
  const memory = db.memory;

  // 1. Discover candidates from live APIs and tech trends
  const candidates = await discoverCandidateTopics();

  const rejectedInThisTick: RejectedTopicLog[] = [];
  let publishedPost: Post | undefined;

  // 2. Evaluate candidates using Editorial Engine
  for (const candidate of candidates) {
    // Skip if already in published memory
    if (memory.publishedHashes.includes(candidate.id) || memory.publishedTopicTitles.includes(candidate.title.toLowerCase())) {
      continue;
    }

    const evaluation = evaluateTopic(candidate, persona, memory);

    if (evaluation.passed && !publishedPost) {
      // Best passing topic selected for publication
      publishedPost = generatePostForTopic(candidate, persona, evaluation);
    } else {
      // Collect rejected candidate log
      const rejectedLog: RejectedTopicLog = {
        candidate,
        evaluation
      };
      rejectedInThisTick.push(rejectedLog);
    }
  }

  // 3. Persist findings to DB
  if (publishedPost) {
    addPost(publishedPost);
  }

  // Save top rejected candidates to DB rejection log
  rejectedInThisTick.slice(0, 5).forEach(log => {
    addRejectedTopic(log);
  });

  updateTickStats(timestamp);

  const message = publishedPost
    ? `Successfully published article "${publishedPost.title}" after evaluating ${candidates.length} candidates.`
    : `Evaluated ${candidates.length} candidates, but none passed the editorial threshold (6.5/10). All logged to memory.`;

  return {
    success: true,
    publishedPost,
    rejectedCandidates: rejectedInThisTick,
    message,
    timestamp
  };
}
