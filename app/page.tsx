'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { FeedResponse, Persona, Post, RejectedTopicLog } from '@/lib/agent/types';
import { Feed } from '@/components/Feed';
import { BrainVisualizer } from '@/components/BrainVisualizer';
import { EditorialLog } from '@/components/EditorialLog';
import { ApiTester } from '@/components/ApiTester';
import { Shield, Sparkles, Cpu, Radio, Code2 } from 'lucide-react';

export default function Home() {
  const [data, setData] = useState<FeedResponse | null>(null);
  const [rejectedTopics, setRejectedTopics] = useState<RejectedTopicLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFeed = useCallback(async () => {
    try {
      const [feedRes, rejectedRes] = await Promise.all([
        fetch('/api/agent/feed'),
        fetch('/api/agent/rejected')
      ]);

      if (feedRes.ok) {
        const feedJson: FeedResponse = await feedRes.json();
        setData(feedJson);
      }

      if (rejectedRes.ok) {
        const rejectedJson = await rejectedRes.json();
        setRejectedTopics(rejectedJson.rejectedTopics || []);
      }
    } catch (err) {
      console.error('Error fetching agent feed:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed();
    // Auto polling every 12s for real-time dashboard updates
    const timer = setInterval(() => {
      fetchFeed();
    }, 12000);
    return () => clearInterval(timer);
  }, [fetchFeed]);

  const handleTriggerTick = async () => {
    const res = await fetch('/api/agent/tick', { method: 'POST' });
    const json = await res.json();
    await fetchFeed();
    return json;
  };

  const handleToggleAutoRun = async (status: boolean) => {
    await fetch('/api/agent/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAutoRunning: status })
    });
    await fetchFeed();
  };

  const handleResetMemory = async () => {
    if (confirm('Are you sure you want to reset all agent memory and post history?')) {
      await fetch('/api/agent/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetMemory: true })
      });
      await fetchFeed();
    }
  };

  const persona: Persona = data?.persona || {
    id: 'persona-ada-01',
    name: 'Ada',
    role: 'AI Security Researcher',
    avatar: '🛡️',
    bio: 'Specialist in AI safety, LLM threat modeling, and secure agent workflows.',
    voiceStyle: 'Analytical, rigorous, authoritative',
    targetDomain: 'AI Security & Autonomous Systems',
    keywords: ['security', 'vulnerability', 'llm', 'ai', 'agent'],
    autoPublishIntervalMinutes: 15
  };

  const posts: Post[] = data?.posts || [];
  const memoryStats = data?.memory || {
    totalPublished: 0,
    totalRejected: 0,
    lastTickAt: null,
    totalTicks: 0
  };
  const isAutoRunning = data?.isAutoRunning ?? true;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-slate-950 pointer-events-none" />
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6 space-y-6">
        
        {/* Navigation Header */}
        <header className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-xl">
                🛡️
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                  AUTONOMOUS AI CREATOR
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    VIBE CODING HACKATHON
                  </span>
                </h1>
              </div>
              <p className="text-xs text-slate-400">
                Self-directed AI Persona (&quot;Ada&quot;) continuous discovery, editorial judgment & publication engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="text-xs font-mono text-slate-300">
                Live Feed: <strong className="text-cyan-400">{posts.length} Posts</strong>
              </span>
            </div>

            <button
              onClick={handleTriggerTick}
              className="text-xs font-bold px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-500/20"
            >
              <Sparkles className="w-3.5 h-3.5 fill-current" /> Trigger Agent Tick
            </button>
          </div>
        </header>

        {/* 2-Column Responsive Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Sidebar: Brain Visualizer & API Telemetry */}
          <div className="lg:col-span-4 space-y-6">
            <BrainVisualizer
              persona={persona}
              memoryStats={memoryStats}
              isAutoRunning={isAutoRunning}
              onResetMemory={handleResetMemory}
            />

            <ApiTester
              isAutoRunning={isAutoRunning}
              onTriggerTick={handleTriggerTick}
              onToggleAutoRun={handleToggleAutoRun}
              onRefresh={fetchFeed}
            />
          </div>

          {/* Right Main Area: Feed & Editorial Judgment Log */}
          <div className="lg:col-span-8 space-y-6">
            <Feed
              posts={posts}
              isLoading={isLoading}
              onRefresh={fetchFeed}
            />

            <EditorialLog rejectedTopics={rejectedTopics} />
          </div>

        </div>

        {/* Footer */}
        <footer className="pt-6 border-t border-slate-800/80 text-center text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 font-mono">
          <div>
            Built with Next.js App Router, TypeScript, Vanilla TailwindCSS &amp; File DB Persistence
          </div>
          <div>
            Autonomous AI Creator © 2026
          </div>
        </footer>

      </div>
    </div>
  );
}
