'use client';

import React, { useState } from 'react';
import { Post } from '@/lib/agent/types';
import { ExternalLink, Calendar, Shield, Sparkles, ChevronDown, ChevronUp, Tag } from 'lucide-react';

interface FeedProps {
  posts: Post[];
  isLoading: boolean;
  onRefresh: () => void;
}

export const Feed: React.FC<FeedProps> = ({ posts, isLoading, onRefresh }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getSourceBadgeColor = (source: string) => {
    switch (source) {
      case 'HackerNews':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Dev.to':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'ArXiv':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            Autonomous Feed & Publication Archive
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time tech insights generated and vetted by Ada&apos;s Editorial Judgment Engine
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
        >
          <span className={isLoading ? 'animate-spin' : ''}>🔄</span> Refresh Feed
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-3 backdrop-blur-md">
          <div className="w-12 h-12 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-2xl animate-pulse">
            🤖
          </div>
          <h3 className="text-base font-semibold text-slate-200">No Publications Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Click &quot;Force Agent Tick&quot; in the API controller or wait for the automatic autonomous ticker to discover and evaluate live tech topics.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const isExpanded = expandedId === post.id;
            const evalData = post.evaluation;

            return (
              <article
                key={post.id}
                className="group rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-cyan-500/30 transition-all duration-300 overflow-hidden shadow-lg shadow-black/40 backdrop-blur-md"
              >
                {/* Article Header Header */}
                <div className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{post.personaName === 'Ada' ? '🛡️' : '🧠'}</span>
                      <div>
                        <span className="text-xs font-semibold text-cyan-400 block">{post.personaName}</span>
                        <span className="text-[10px] text-slate-400">{post.personaRole}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${getSourceBadgeColor(evalData.topicId.split('-')[0])}`}>
                        Score: {evalData.overallScore}/10
                      </span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(post.publishedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition-colors leading-snug">
                    {post.title}
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                    {post.summary}
                  </p>

                  {/* Evaluation Scores Strip */}
                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-800/60">
                    <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 block">Domain</span>
                      <span className="text-xs font-bold text-cyan-400">{evalData.domainRelevanceScore}/10</span>
                    </div>
                    <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 block">Novelty</span>
                      <span className="text-xs font-bold text-purple-400">{evalData.noveltyScore}/10</span>
                    </div>
                    <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 block">Depth</span>
                      <span className="text-xs font-bold text-emerald-400">{evalData.technicalDepthScore}/10</span>
                    </div>
                    <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 block">Overall</span>
                      <span className="text-xs font-bold text-amber-400">{evalData.overallScore}/10</span>
                    </div>
                  </div>

                  {/* Actions & Rationale Trigger */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => toggleExpand(post.id)}
                      className="text-xs font-medium text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
                    >
                      {isExpanded ? (
                        <>Collapse Article <ChevronUp className="w-3.5 h-3.5" /></>
                      ) : (
                        <>Read Full Article & Rationale <ChevronDown className="w-3.5 h-3.5" /></>
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      {post.sources.map((src, idx) => (
                        <a
                          key={idx}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] text-slate-400 hover:text-cyan-400 flex items-center gap-1 underline transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" /> Source #{idx + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Expanded Article Body */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-3 bg-slate-950/80 border-t border-slate-800 space-y-4 text-xs text-slate-300">
                    <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                        <Shield className="w-3 h-3" /> Editorial Selection Rationale
                      </span>
                      <p className="text-slate-300 leading-relaxed font-mono text-[11px]">
                        {post.rationale}
                      </p>
                    </div>

                    <div className="prose prose-invert prose-xs max-w-none space-y-3 font-sans leading-relaxed">
                      {post.content.split('\n\n').map((paragraph, idx) => {
                        if (paragraph.startsWith('### ')) {
                          return <h4 key={idx} className="text-sm font-bold text-cyan-300 mt-4">{paragraph.replace('### ', '')}</h4>;
                        }
                        if (paragraph.startsWith('#### ')) {
                          return <h5 key={idx} className="text-xs font-semibold text-slate-200 mt-3">{paragraph.replace('#### ', '')}</h5>;
                        }
                        if (paragraph.startsWith('```')) {
                          const codeText = paragraph.replace(/```[a-z]*/g, '').trim();
                          return (
                            <pre key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto text-[11px] font-mono text-emerald-400">
                              <code>{codeText}</code>
                            </pre>
                          );
                        }
                        if (paragraph.startsWith('> ')) {
                          return (
                            <blockquote key={idx} className="p-2.5 border-l-2 border-cyan-400 bg-cyan-950/10 italic text-slate-300 rounded-r-lg">
                              {paragraph.replace('> ', '')}
                            </blockquote>
                          );
                        }
                        return <p key={idx}>{paragraph}</p>;
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
