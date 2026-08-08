'use client';

import React, { useState } from 'react';
import { Persona } from '@/lib/agent/types';
import { Brain, Cpu, Database, Activity, RefreshCw, X, Shield, CheckCircle2 } from 'lucide-react';

interface BrainVisualizerProps {
  persona: Persona;
  memoryStats: {
    totalPublished: number;
    totalRejected: number;
    lastTickAt: string | null;
    totalTicks: number;
  };
  isAutoRunning: boolean;
  onResetMemory: () => void;
}

export const BrainVisualizer: React.FC<BrainVisualizerProps> = ({
  persona,
  memoryStats,
  isAutoRunning,
  onResetMemory
}) => {
  const [showMemoryModal, setShowMemoryModal] = useState(false);

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-5 shadow-lg backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Brain className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              Agent Brain & Memory State
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">ID: {persona.id}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800">
          <span className={`w-2 h-2 rounded-full ${isAutoRunning ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
          <span className="text-[10px] font-semibold font-mono text-slate-300">
            {isAutoRunning ? 'TICKER ACTIVE' : 'PAUSED'}
          </span>
        </div>
      </div>

      {/* Persona Badge */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{persona.avatar}</span>
            <div>
              <div className="text-xs font-bold text-slate-100">{persona.name}</div>
              <div className="text-[10px] text-cyan-400 font-medium">{persona.role}</div>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
            Interval: {persona.autoPublishIntervalMinutes}m
          </span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed italic">
          &quot;{persona.bio}&quot;
        </p>

        <div className="flex flex-wrap gap-1 pt-1">
          {persona.keywords.slice(0, 6).map((kw, i) => (
            <span key={i} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-950/40 text-cyan-300 border border-cyan-500/20">
              #{kw}
            </span>
          ))}
        </div>
      </div>

      {/* Memory Metrics Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-semibold tracking-wider">Published</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-lg font-extrabold text-emerald-400 font-mono">
            {memoryStats.totalPublished} <span className="text-xs font-normal text-slate-500">posts</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-semibold tracking-wider">Rejected</span>
            <Shield className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-lg font-extrabold text-rose-400 font-mono">
            {memoryStats.totalRejected} <span className="text-xs font-normal text-slate-500">topics</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-semibold tracking-wider">Total Ticks</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-lg font-extrabold text-cyan-400 font-mono">
            {memoryStats.totalTicks}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-semibold tracking-wider">Last Pulse</span>
            <Cpu className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-[11px] font-semibold text-slate-300 font-mono truncate">
            {memoryStats.lastTickAt
              ? new Date(memoryStats.lastTickAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
              : 'Never'}
          </div>
        </div>
      </div>

      {/* Memory Control Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => setShowMemoryModal(true)}
          className="flex-1 text-xs font-semibold py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/20 transition-all flex items-center justify-center gap-1.5"
        >
          <Database className="w-3.5 h-3.5" /> Inspect Memory
        </button>

        <button
          onClick={onResetMemory}
          className="text-xs font-semibold py-2 px-3 rounded-xl bg-rose-950/30 hover:bg-rose-900/40 text-rose-400 border border-rose-500/30 transition-all flex items-center justify-center gap-1"
          title="Reset Agent Memory & Posts"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Memory Modal */}
      {showMemoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" /> Agent Memory Inspection
              </h4>
              <button
                onClick={() => setShowMemoryModal(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-slate-950 rounded-xl font-mono text-[11px] space-y-1.5 border border-slate-800">
                <div><span className="text-cyan-400">Target Domain:</span> {persona.targetDomain}</div>
                <div><span className="text-purple-400">Voice Style:</span> {persona.voiceStyle}</div>
                <div><span className="text-emerald-400">Published Titles Count:</span> {memoryStats.totalPublished}</div>
                <div><span className="text-rose-400">Rejected Topics Logged:</span> {memoryStats.totalRejected}</div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Memory Deduplication Rules
                </span>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-400">
                  <li>Calculates Jaccard Word Similarity on candidate titles.</li>
                  <li>Rejects topics with &gt; 60% similarity to existing memory.</li>
                  <li>Performs domain scoring threshold check (&gt; 5.0/10 required).</li>
                  <li>Filters non-technical or shallow news articles.</li>
                </ul>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowMemoryModal(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
