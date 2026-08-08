import { getDB, resetDBMemory } from '../storage/db';
import { AgentMemory, RejectedTopicLog } from './types';

export function getAgentMemory(): AgentMemory {
  const db = getDB();
  return db.memory;
}

export function isTopicAlreadyPublished(topicId: string, title: string): boolean {
  const memory = getAgentMemory();
  if (memory.publishedHashes.includes(topicId)) {
    return true;
  }
  const cleanTitle = title.toLowerCase().trim();
  return memory.publishedTopicTitles.some(t => t.toLowerCase().trim() === cleanTitle);
}

export function getRejectedLogs(): RejectedTopicLog[] {
  const memory = getAgentMemory();
  return memory.rejectedTopics || [];
}

export function clearMemory(): AgentMemory {
  const updatedDb = resetDBMemory();
  return updatedDb.memory;
}
