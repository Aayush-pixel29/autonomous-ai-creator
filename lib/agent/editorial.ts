import { CandidateTopic, EditorialEvaluation, Persona, AgentMemory } from './types';

// Helper function to calculate Jaccard similarity between two title strings
function calculateTitleSimilarity(str1: string, str2: string): number {
  const words1 = new Set(str1.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 3));
  const words2 = new Set(str2.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 3));
  
  if (words1.size === 0 || words2.size === 0) return 0;
  
  let intersection = 0;
  words1.forEach(w => {
    if (words2.has(w)) intersection++;
  });
  
  const union = new Set([...words1, ...words2]).size;
  return union === 0 ? 0 : intersection / union;
}

export function evaluateTopic(
  candidate: CandidateTopic,
  persona: Persona,
  memory: AgentMemory
): EditorialEvaluation {
  const textContent = `${candidate.title} ${candidate.summary} ${candidate.tags.join(' ')}`.toLowerCase();
  
  // 1. Calculate Domain Relevance Score (0 - 10)
  let domainScore = 4.0; // Base score
  const matchedKeywords: string[] = [];
  
  persona.keywords.forEach(keyword => {
    const kw = keyword.toLowerCase();
    if (textContent.includes(kw)) {
      matchedKeywords.push(kw);
      domainScore += 1.2;
    }
  });

  // Source-specific boost if aligns with persona domain
  if (candidate.source === 'ArXiv') domainScore += 1.0;
  if (candidate.source === 'TechTrends') domainScore += 0.8;
  
  domainScore = Math.min(10.0, Math.max(0.0, parseFloat(domainScore.toFixed(1))));

  // 2. Calculate Novelty Score (0 - 10)
  let noveltyScore = 10.0;
  let maxSimilarity = 0;

  for (const publishedTitle of memory.publishedTopicTitles) {
    const sim = calculateTitleSimilarity(candidate.title, publishedTitle);
    if (sim > maxSimilarity) {
      maxSimilarity = sim;
    }
  }

  if (maxSimilarity > 0.6) {
    noveltyScore = 2.0; // Severe duplicate penalty
  } else if (maxSimilarity > 0.4) {
    noveltyScore = 4.5;
  } else if (maxSimilarity > 0.25) {
    noveltyScore = 7.0;
  }

  noveltyScore = parseFloat(noveltyScore.toFixed(1));

  // 3. Calculate Technical Depth Score (0 - 10)
  const depthKeywords = [
    'architecture', 'vulnerability', 'code', 'protocol', 'exploit',
    'transformer', 'quantum', 'benchmark', 'quantized', 'side-channel',
    'middleware', 'rag', 'zero-trust', 'algorithm', 'memory', 'runtime', 'proof'
  ];
  
  let depthScore = 4.5;
  depthKeywords.forEach(dk => {
    if (textContent.includes(dk)) {
      depthScore += 1.0;
    }
  });

  if (candidate.title.length > 40) depthScore += 0.5;
  depthScore = Math.min(10.0, Math.max(0.0, parseFloat(depthScore.toFixed(1))));

  // 4. Calculate Overall Weighted Score
  const overallScore = parseFloat(
    ((domainScore * 0.45) + (noveltyScore * 0.35) + (depthScore * 0.20)).toFixed(1)
  );

  // 5. Determine Pass/Fail & Rejection Rationale
  let passed = false;
  let rejectionCategory: EditorialEvaluation['rejectionCategory'] | undefined;
  let decisionReason = '';

  if (domainScore < 5.0) {
    passed = false;
    rejectionCategory = 'LowRelevance';
    decisionReason = `Topic fails domain threshold (${domainScore}/10). Lacks sufficient alignment with ${persona.name}'s focus on ${persona.targetDomain}.`;
  } else if (noveltyScore < 5.0) {
    passed = false;
    rejectionCategory = 'DuplicateContent';
    decisionReason = `Topic fails novelty check (${noveltyScore}/10). High similarity (${(maxSimilarity * 100).toFixed(0)}%) detected against previously published content in agent memory.`;
  } else if (depthScore < 4.0) {
    passed = false;
    rejectionCategory = 'ShallowDepth';
    decisionReason = `Topic lacks sufficient technical depth (${depthScore}/10). Deemed too high-level or conversational for ${persona.name}'s analytical voice.`;
  } else if (overallScore < 6.5) {
    passed = false;
    rejectionCategory = 'LowScore';
    decisionReason = `Overall editorial score (${overallScore}/10) did not meet the publication threshold of 6.5/10.`;
  } else {
    passed = true;
    decisionReason = `Approved for publication! High domain relevance (${domainScore}/10), strong novelty (${noveltyScore}/10), and technical depth (${depthScore}/10).`;
  }

  return {
    topicId: candidate.id,
    domainRelevanceScore: domainScore,
    noveltyScore: noveltyScore,
    technicalDepthScore: depthScore,
    overallScore: overallScore,
    passed: passed,
    decisionReason: decisionReason,
    evaluatedAt: new Date().toISOString(),
    rejectionCategory: rejectionCategory
  };
}
