import React, { useEffect, useState } from 'react';
import { Loader2, GitBranch, Cpu, FileSearch, ShieldCheck } from 'lucide-react';

const SCAN_STAGES = [
  { label: 'Connecting to GitHub REST API...', icon: GitBranch },
  { label: 'Fetching public repositories with pagination...', icon: FileSearch },
  { label: 'Extracting README documentation, topics & language trees...', icon: FileSearch },
  { label: 'Computing Sentence-Transformer semantic text embeddings...', icon: Cpu },
  { label: 'Evaluating technology overlap and commit chronology...', icon: ShieldCheck },
  { label: 'Generating cross-dimensional similarity report...', icon: Loader2 },
];

export const ScanProgress: React.FC = () => {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStage((prev) => (prev < SCAN_STAGES.length - 1 ? prev + 1 : prev));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-panel rounded-2xl p-8 border border-indigo-500/30 shadow-2xl relative overflow-hidden">
      {/* Background glowing sweep */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-cyan-500/10 to-indigo-500/5 animate-shimmer" />

      <div className="relative z-10 max-w-lg mx-auto text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center relative">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-400 rounded-full animate-ping" />
        </div>

        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">
            Analyzing Participant Repositories
          </h3>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Comparing submission semantics and file trees against public code history
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
          <div
            className="bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 h-2 rounded-full transition-all duration-500"
            style={{ width: `${((currentStage + 1) / SCAN_STAGES.length) * 100}%` }}
          />
        </div>

        {/* Stage List */}
        <div className="space-y-2 text-left pt-2">
          {SCAN_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isDone = idx < currentStage;
            const isCurrent = idx === currentStage;
            return (
              <div
                key={idx}
                className={`flex items-center gap-3 text-xs transition-opacity duration-300 ${
                  isCurrent
                    ? 'text-indigo-300 font-medium opacity-100'
                    : isDone
                    ? 'text-slate-400 opacity-70'
                    : 'text-slate-600 opacity-40'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] ${
                    isCurrent
                      ? 'bg-indigo-500/20 border border-indigo-400/40 text-indigo-400'
                      : isDone
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {isDone ? '✓' : idx + 1}
                </div>
                <span>{stage.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
