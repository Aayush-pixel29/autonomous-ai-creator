'use client';

import React, { useState } from 'react';
import { RejectedTopicLog } from '@/lib/agent/types';
import { ShieldAlert, Info, Tag, ExternalLink } from 'lucide-react';

interface EditorialLogProps {
  rejectedTopics: RejectedTopicLog[];
}

export const EditorialLog: React.FC<EditorialLogProps> = ({ rejectedTopics }) => {
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  const filteredTopics = rejectedTopics.filter((item) => {
    if (filterCategory === 'ALL') return true;
    return item.evaluation.rejectionCategory === filterCategory;
  });

  const getCategoryBadge = (cat?: string) => {
    switch (cat) {
      case 'LowRelevance':
        return <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[9px] font-mono">Low Relevance</span>;
      case 'DuplicateContent':
        return <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30 text-[9px] font-mono">Duplicate Check</span>;
      case 'ShallowDepth':
        return <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[9px] font-mono">Shallow Depth</span>;
      default:
        return <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[9px] font-mono">Low Score</span>;
    }
  };

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-4 shadow-lg backdrop-blur-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">Editorial Judgment Log</h3>
            <p className="text-[10px] text-slate-400">Vetted topics rejected by criteria</p>
          </div>
        </div>

        <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
          {rejectedTopics.length} Logged
        </span>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 text-[10px]">
        {['ALL', 'LowRelevance', 'DuplicateContent', 'ShallowDepth', 'LowScore'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              filterCategory === cat
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* List */}
      {filteredTopics.length === 0 ? (
        <div className="p-6 text-center bg-slate-950/40 rounded-xl border border-slate-800/60 text-slate-500 text-xs">
          No rejected candidates recorded in this category yet.
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {filteredTopics.map((item, idx) => {
            const candidate = item.candidate;
            const evalData = item.evaluation;

            return (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-rose-500/30 transition-all space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-slate-200 leading-snug line-clamp-1">
                    {candidate.title}
                  </span>
                  {getCategoryBadge(evalData.rejectionCategory)}
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed font-mono bg-slate-900/60 p-2 rounded border border-slate-800/80">
                  <span className="text-rose-400 font-bold">Reason:</span> {evalData.decisionReason}
                </p>

                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                  <div className="flex items-center gap-3">
                    <span>Source: <strong className="text-slate-400">{candidate.source}</strong></span>
                    <span>Score: <strong className="text-amber-400">{evalData.overallScore}/10</strong></span>
                  </div>
                  <a
                    href={candidate.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:underline flex items-center gap-0.5"
                  >
                    View Link <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
