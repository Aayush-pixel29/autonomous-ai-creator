export interface Persona {
  id: string;
  name: string;
  role: string;
  avatar: string;
  bio: string;
  voiceStyle: string;
  targetDomain: string;
  keywords: string[];
  autoPublishIntervalMinutes: number;
}

export interface CandidateTopic {
  id: string;
  title: string;
  source: 'HackerNews' | 'Dev.to' | 'ArXiv' | 'TechTrends';
  url: string;
  summary: string;
  discoveredAt: string;
  rawPointsOrScore?: number;
  tags: string[];
}

export interface EditorialEvaluation {
  topicId: string;
  domainRelevanceScore: number; // 0 - 10
  noveltyScore: number; // 0 - 10
  technicalDepthScore: number; // 0 - 10
  overallScore: number; // 0 - 10
  passed: boolean;
  decisionReason: string;
  evaluatedAt: string;
  rejectionCategory?: 'LowRelevance' | 'DuplicateContent' | 'ShallowDepth' | 'LowScore';
}

export interface Post {
  id: string;
  topicId: string;
  title: string;
  summary: string;
  content: string; // Full markdown content with technical insights
  rationale: string; // Explaining editorial selection
  sources: { title: string; url: string }[];
  personaId: string;
  personaName: string;
  personaRole: string;
  publishedAt: string;
  evaluation: EditorialEvaluation;
}

export interface RejectedTopicLog {
  candidate: CandidateTopic;
  evaluation: EditorialEvaluation;
}

export interface AgentMemory {
  publishedTopicTitles: string[];
  publishedHashes: string[];
  rejectedTopics: RejectedTopicLog[];
  lastTickAt: string | null;
  totalTicks: number;
}

export interface DBData {
  persona: Persona;
  posts: Post[];
  memory: AgentMemory;
  isAutoRunning: boolean;
}

export interface FeedResponse {
  success: boolean;
  persona: Persona;
  posts: Post[];
  memory: {
    totalPublished: number;
    totalRejected: number;
    lastTickAt: string | null;
    totalTicks: number;
  };
  isAutoRunning: boolean;
}

export interface InitRequest {
  persona?: Partial<Persona>;
  resetMemory?: boolean;
}

export interface InitResponse {
  success: boolean;
  message: string;
  persona: Persona;
  isAutoRunning: boolean;
}

export interface TickResponse {
  success: boolean;
  publishedPost?: Post;
  rejectedCandidates: RejectedTopicLog[];
  message: string;
  timestamp: string;
}
