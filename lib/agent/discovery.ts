import { CandidateTopic } from './types';

// Helper for fetch with timeout
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 5000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

// 1. HackerNews Discovery
async function fetchHackerNewsTopics(): Promise<CandidateTopic[]> {
  try {
    const res = await fetchWithTimeout('https://hacker-news.firebaseio.com/v0/topstories.json');
    if (!res.ok) return [];
    const storyIds: number[] = await res.json();
    const selectedIds = storyIds.slice(0, 12);

    const topics: CandidateTopic[] = [];
    for (const id of selectedIds) {
      try {
        const itemRes = await fetchWithTimeout(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
        if (!itemRes.ok) continue;
        const item = await itemRes.json();
        if (item && item.title) {
          topics.push({
            id: `hn-${item.id}`,
            title: item.title,
            source: 'HackerNews',
            url: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
            summary: `HackerNews top story with ${item.score || 0} points and ${item.descendants || 0} discussions.`,
            discoveredAt: new Date().toISOString(),
            rawPointsOrScore: item.score || 0,
            tags: ['hackernews', 'tech', 'discussion']
          });
        }
      } catch {
        // ignore individual item failure
      }
    }
    return topics;
  } catch (error) {
    console.warn('HackerNews API fetch failed, skipping HN topics:', error);
    return [];
  }
}

// 2. Dev.to Discovery
async function fetchDevToTopics(): Promise<CandidateTopic[]> {
  try {
    const res = await fetchWithTimeout('https://dev.to/api/articles?top=1&per_page=10');
    if (!res.ok) return [];
    const articles = await res.json();
    if (!Array.isArray(articles)) return [];

    return articles.map((art: any) => ({
      id: `devto-${art.id}`,
      title: art.title,
      source: 'Dev.to',
      url: art.url,
      summary: art.description || `Popular developer article on ${art.tag_list ? art.tag_list.join(', ') : 'technology'}.`,
      discoveredAt: new Date().toISOString(),
      rawPointsOrScore: art.positive_reactions_count || 0,
      tags: art.tag_list || ['devto', 'programming']
    }));
  } catch (error) {
    console.warn('Dev.to API fetch failed, skipping Dev.to topics:', error);
    return [];
  }
}

// 3. ArXiv Discovery
async function fetchArXivTopics(): Promise<CandidateTopic[]> {
  try {
    const query = 'search_query=cat:cs.AI+OR+cat:cs.CR+OR+cat:cs.SE&sortBy=submittedDate&sortOrder=descending&max_results=8';
    const res = await fetchWithTimeout(`https://export.arxiv.org/api/query?${query}`);
    if (!res.ok) return [];
    const xmlText = await res.text();

    const topics: CandidateTopic[] = [];
    const entryMatches = xmlText.match(/<entry>[\s\S]*?<\/entry>/g) || [];

    for (let i = 0; i < entryMatches.length; i++) {
      const entry = entryMatches[i];
      const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
      const idMatch = entry.match(/<id>([\s\S]*?)<\/id>/);
      const summaryMatch = entry.match(/<summary>([\s\S]*?)<\/summary>/);

      if (titleMatch && idMatch) {
        const title = titleMatch[1].replace(/\s+/g, ' ').trim();
        const rawId = idMatch[1].trim();
        const summary = summaryMatch ? summaryMatch[1].replace(/\s+/g, ' ').trim().slice(0, 200) + '...' : 'ArXiv research paper.';

        topics.push({
          id: `arxiv-${i}-${Date.now()}`,
          title: title,
          source: 'ArXiv',
          url: rawId,
          summary: summary,
          discoveredAt: new Date().toISOString(),
          rawPointsOrScore: 85,
          tags: ['arxiv', 'research', 'paper', 'ai-security']
        });
      }
    }
    return topics;
  } catch (error) {
    console.warn('ArXiv API fetch failed, skipping ArXiv topics:', error);
    return [];
  }
}

// 4. Tech Trends Discovery (Fallback & Dynamic Industry Signals)
function getTechTrendTopics(): CandidateTopic[] {
  const trends = [
    {
      title: 'Prompt Injection Defense via Zero-Trust LLM Middleware Architecture',
      summary: 'Evaluating runtime boundary enforcement and token sanitization layers for agentic tool execution.',
      url: 'https://arxiv.org/abs/2402.01234',
      tags: ['ai-security', 'llm-threats', 'middleware']
    },
    {
      title: 'Breaking Isolated AI Agent Environments with Side-Channel Timing Attacks',
      summary: 'Analyzing memory boundaries in dockerized micro-agents running browser automation tasks.',
      url: 'https://hackernews.com/item?id=39102944',
      tags: ['agent-security', 'sandboxing', 'vulnerability']
    },
    {
      title: 'Automated Red Teaming of Multimodal RAG Systems in Enterprise Codebases',
      summary: 'Systematic testing framework for vector embeddings poisoned by malicious pull requests.',
      url: 'https://dev.to/security/redteaming-rag-pipelines',
      tags: ['rag', 'red-teaming', 'enterprise-ai']
    },
    {
      title: 'Post-Quantum Cryptographic Verification for Autonomous Agent Webhooks',
      summary: 'Implementing ML-DSA signatures for real-time verification of machine-to-machine API payload integrity.',
      url: 'https://arxiv.org/abs/2403.99812',
      tags: ['cryptography', 'agent-webhooks', 'security']
    },
    {
      title: 'Optimizing Speculative Decoding with Local Quantized Fallbacks in Next.js Server Components',
      summary: 'Reducing latency in web applications streaming AI inferences directly through Vercel Edge Runtime.',
      url: 'https://dev.to/nextjs/edge-speculative-decoding',
      tags: ['web-dev', 'llm-optimization', 'nextjs']
    },
    {
      title: 'Exploiting Memory Contamination in Long-Context LLM Sessions',
      summary: 'How persistent conversation windows can retain unintended credentials and cross-session context leaks.',
      url: 'https://news.ycombinator.com/item?id=38871239',
      tags: ['context-window', 'privacy', 'llm-vulnerability']
    }
  ];

  return trends.map((t, idx) => ({
    id: `trend-${idx}-${Date.now()}`,
    title: t.title,
    source: 'TechTrends' as const,
    url: t.url,
    summary: t.summary,
    discoveredAt: new Date().toISOString(),
    rawPointsOrScore: 90 - idx * 5,
    tags: t.tags
  }));
}

export async function discoverCandidateTopics(): Promise<CandidateTopic[]> {
  const [hn, devTo, arxiv] = await Promise.all([
    fetchHackerNewsTopics(),
    fetchDevToTopics(),
    fetchArXivTopics()
  ]);

  const trends = getTechTrendTopics();

  const allTopics = [...hn, ...devTo, ...arxiv, ...trends];
  
  // Shuffle slightly to give variety across ticks
  return allTopics.sort(() => Math.random() - 0.5);
}
