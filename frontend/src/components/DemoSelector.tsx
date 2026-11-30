import React from 'react';
import { DemoScenario } from '../types';
import { X, Sparkles, ArrowRight, ShieldAlert, AlertTriangle, CheckCircle } from 'lucide-react';

interface DemoSelectorProps {
  scenarios: DemoScenario[];
  onSelect: (scenario: DemoScenario) => void;
  onClose: () => void;
}

export const DemoSelector: React.FC<DemoSelectorProps> = ({ scenarios, onSelect, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-[#0b0f19] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Select Buildathon Demo Scenario
              </h3>
              <p className="text-xs text-slate-400">
                Test GitGuard with realistic buildathon submissions and pre-audited GitHub accounts
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scenarios Grid */}
        <div className="p-6 space-y-3">
          {scenarios.map((s) => {
            const score = s.report.overview.highest_similarity_score;
            const isHigh = score >= 70;
            const isMod = score >= 35 && score < 70;

            return (
              <div
                key={s.id}
                onClick={() => {
                  onSelect(s);
                  onClose();
                }}
                className="p-4 rounded-xl glass-panel glass-panel-hover border border-slate-800 cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium">
                      {s.category}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      @{s.github_username}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
                    {s.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {s.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center flex-shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
                      Max Match
                    </span>
                    <span
                      className={`text-base font-extrabold font-mono ${
                        isHigh ? 'text-rose-400' : isMod ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      {score}%
                    </span>
                  </div>

                  <span
                    className={`text-xs px-2.5 py-1 rounded-lg border font-semibold flex items-center gap-1.5 ${
                      isHigh
                        ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                        : isMod
                        ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {isHigh ? (
                      <ShieldAlert className="w-3.5 h-3.5" />
                    ) : isMod ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle className="w-3.5 h-3.5" />
                    )}
                    <span>{isHigh ? 'High Risk' : isMod ? 'Moderate' : 'Original'}</span>
                  </span>

                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
