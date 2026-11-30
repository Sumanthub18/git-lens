import React from 'react';
import { ShieldAlert, Cpu, GitFork, FileSearch, ArrowRight, CheckCircle2 } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <div className="relative pt-6 pb-8 overflow-hidden">
      <div className="max-w-4xl mx-auto text-center px-4">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium mb-4">
          <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
          <span>Combat Buildathon Submission Recycled Code</span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Detect Prior Projects in{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            Seconds, Not Hours
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Verify whether buildathon participants already developed their submitted ideas in prior repositories.
          GitGuard combines <strong>Sentence Transformer semantics</strong>, <strong>technology overlap</strong>, 
          and <strong>file-tree architectural matching</strong> into transparent evidence for judges.
        </p>

        {/* Feature Highlights Pills */}
        <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/60">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Automatic Public Repo Pagination
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/60">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
            README & Code Semantics
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/60">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
            Commit Timeline Historical Audit
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/60">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
            Exportable Markdown / PDF Reports
          </span>
        </div>
      </div>
    </div>
  );
};
