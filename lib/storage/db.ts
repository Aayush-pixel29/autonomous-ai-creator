import fs from 'fs';
import path from 'path';
import { DBData, Persona, Post, RejectedTopicLog } from '../agent/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export const DEFAULT_PERSONA: Persona = {
  id: 'persona-ada-01',
  name: 'Ada',
  role: 'AI Security & Autonomous Systems Researcher',
  avatar: '🛡️',
  bio: 'Specialist in AI safety, LLM threat modeling, agentic sandboxing, zero-day prompt vulnerabilities, and secure autonomous workflows.',
  voiceStyle: 'Analytical, rigorous, code-supported, authoritative, and threat-focused.',
  targetDomain: 'AI Security, Vulnerability Analysis, Agent Governance & LLM Architecture',
  keywords: [
    'security',
    'vulnerability',
    'llm',
    'ai',
    'agent',
    'jailbreak',
    'injection',
    'red team',
    'sandbox',
    'evals',
    'threat',
    'exploit',
    'model',
    'transformer',
    'zero-day',
    'privacy'
  ],
  autoPublishIntervalMinutes: 15
};

const INITIAL_DB: DBData = {
  persona: DEFAULT_PERSONA,
  posts: [],
  memory: {
    publishedTopicTitles: [],
    publishedHashes: [],
    rejectedTopics: [],
    lastTickAt: null,
    totalTicks: 0
  },
  isAutoRunning: true
};

function ensureDataDirExists() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getDB(): DBData {
  ensureDataDirExists();
  if (!fs.existsSync(DB_FILE)) {
    saveDB(INITIAL_DB);
    return INITIAL_DB;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const data = JSON.parse(raw) as DBData;
    // Ensure all structure properties exist
    return {
      persona: { ...DEFAULT_PERSONA, ...(data.persona || {}) },
      posts: data.posts || [],
      memory: {
        publishedTopicTitles: data.memory?.publishedTopicTitles || [],
        publishedHashes: data.memory?.publishedHashes || [],
        rejectedTopics: data.memory?.rejectedTopics || [],
        lastTickAt: data.memory?.lastTickAt || null,
        totalTicks: data.memory?.totalTicks || 0
      },
      isAutoRunning: typeof data.isAutoRunning === 'boolean' ? data.isAutoRunning : true
    };
  } catch (error) {
    console.error('Error reading db.json, returning fallback:', error);
    return INITIAL_DB;
  }
}

export function saveDB(data: DBData): void {
  ensureDataDirExists();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function updatePersona(newPersona: Partial<Persona>): DBData {
  const db = getDB();
  db.persona = {
    ...db.persona,
    ...newPersona
  };
  saveDB(db);
  return db;
}

export function addPost(post: Post): DBData {
  const db = getDB();
  db.posts.unshift(post); // newest first
  db.memory.publishedTopicTitles.push(post.title.toLowerCase());
  db.memory.publishedHashes.push(post.topicId);
  saveDB(db);
  return db;
}

export function addRejectedTopic(rejectedLog: RejectedTopicLog): DBData {
  const db = getDB();
  // Keep last 50 rejected topics to prevent memory bloat
  db.memory.rejectedTopics.unshift(rejectedLog);
  if (db.memory.rejectedTopics.length > 50) {
    db.memory.rejectedTopics = db.memory.rejectedTopics.slice(0, 50);
  }
  saveDB(db);
  return db;
}

export function updateTickStats(tickTime: string): DBData {
  const db = getDB();
  db.memory.lastTickAt = tickTime;
  db.memory.totalTicks += 1;
  saveDB(db);
  return db;
}

export function setAutoRunning(status: boolean): DBData {
  const db = getDB();
  db.isAutoRunning = status;
  saveDB(db);
  return db;
}

export function resetDBMemory(): DBData {
  const db = getDB();
  db.posts = [];
  db.memory = {
    publishedTopicTitles: [],
    publishedHashes: [],
    rejectedTopics: [],
    lastTickAt: null,
    totalTicks: 0
  };
  saveDB(db);
  return db;
}
