'use client';

import React, { useState } from 'react';
import { Play, Pause, Zap, Terminal, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

interface ApiTesterProps {
  isAutoRunning: boolean;
  onTriggerTick: () => Promise<any>;
  onToggleAutoRun: (status: boolean) => Promise<void>;
  onRefresh: () => void;
}

export const ApiTester: React.FC<ApiTesterProps> = ({
  isAutoRunning,
  onTriggerTick,
  onToggleAutoRun,
  onRefresh
}) => {
  const [isTicking, setIsTicking] = useState(false);
  const [logs, setLogs] = useState<{ time: string; text: string; type: 'info' | 'success' | 'error' }[]>([
    {
      time: new Date().toLocaleTimeString(),
      text: 'API Controller Initialized. Ready for autonomous triggers.',
      type: 'info'
    }
  ]);

  const addLog = (text: string, type: 'info' | 'success' | 'error' = 'info') => {
    setLogs((prev) => [
      { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), text, type },
      ...prev.slice(0, 15)
    ]);
  };

  const handleForceTick = async () => {
    setIsTicking(true);
    addLog('Executing POST /api/agent/tick...', 'info');
    try {
      const res = await onTriggerTick();
      if (res?.publishedPost) {
        addLog(`Published: "${res.publishedPost.title}"`, 'success');
      } else {
        addLog(res?.message || 'Tick completed. No passing candidates in this round.', 'info');
      }
      onRefresh();
    } catch (err: any) {
      addLog(`Tick Error: ${err?.message || 'Request failed'}`, 'error');
    } finally {
      setIsTicking(false);
    }
  };

  const handleToggleAuto = async () => {
    const nextState = !isAutoRunning;
    addLog(`Sending POST /api/agent/status (isAutoRunning: ${nextState})...`, 'info');
    await onToggleAutoRun(nextState);
    addLog(`Auto publishing status set to ${nextState ? 'ACTIVE' : 'PAUSED'}`, 'success');
  };

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-4 shadow-lg backdrop-blur-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">API Execution & Control</h3>
            <p className="text-[10px] text-slate-400">Manual agent triggers & endpoint console</p>
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="space-y-2">
        <button
          onClick={handleForceTick}
          disabled={isTicking}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-900/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isTicking ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" /> Evaluating Live Topics...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 fill-current" /> Force Agent Tick (POST /api/agent/tick)
            </>
          )}
        </button>

        <button
          onClick={handleToggleAuto}
          className={`w-full py-2 px-4 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-2 ${
            isAutoRunning
              ? 'bg-amber-950/30 hover:bg-amber-900/40 text-amber-400 border-amber-500/30'
              : 'bg-emerald-950/30 hover:bg-emerald-900/40 text-emerald-400 border-emerald-500/30'
          }`}
        >
          {isAutoRunning ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" /> Pause Autonomous Ticker
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" /> Resume Autonomous Ticker
            </>
          )}
        </button>
      </div>

      {/* Live Endpoint Console */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span className="flex items-center gap-1"><Terminal className="w-3 h-3 text-cyan-400" /> API Telemetry</span>
          <span>5 Endpoints Active</span>
        </div>

        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[10px] max-h-48 overflow-y-auto space-y-1.5">
          {logs.map((log, idx) => (
            <div key={idx} className="flex items-start gap-2 leading-relaxed">
              <span className="text-slate-600 shrink-0">[{log.time}]</span>
              <span
                className={
                  log.type === 'success'
                    ? 'text-emerald-400'
                    : log.type === 'error'
                    ? 'text-rose-400'
                    : 'text-cyan-300'
                }
              >
                {log.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
