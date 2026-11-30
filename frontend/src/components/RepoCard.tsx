import React from 'react';
import { RepoMatchResult } from '../types';
import { ExternalLink, Star, GitFork, Calendar, Code, AlertTriangle, ArrowRight, Clock, FileCode, CheckCircle2 } from 'lucide-react';

interface RepoCardProps {
  match: RepoMatchResult;
  rank: number;
  onOpenDetails: (match: RepoMatchResult) => void;
}

export const RepoCard: React.FC<RepoCardProps> = ({ match, rank, onOpenDetails }) => {
  const { repository: repo, breakdown, overall_score, risk_level, flag_reasons } = match;

  const getScoreBadge = (score: number) => {
    if (score >= 75) {
      return {
        badge: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
        bar: 'bg-rose-500',
        ring: 'ring-rose-500/30',
      };
    }
    if (score >= 55) {
      return {
        badge: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
        bar: 'bg-orange-500',
        ring: 'ring-orange-500/30',
      };
    }
    if (score >= 35) {
      return {
        badge: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
        bar: 'bg-amber-500',
        ring: 'ring-amber-500/30',
      };
    }
    return {
      badge: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      bar: 'bg-emerald-500',
      ring: 'ring-emerald-500/30',
    };
  };

  const colors = getScoreBadge(overall_score);

  return (
    <div className="glass-panel glass-panel-hover rounded-2xl p-6 border border-slate-800 relative transition-all duration-300">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        {/* Left Info Column */}
        <div className="space-y-3 flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              #{rank}
            </span>
            <a
              href={repo.html_url}
              target="_blank"
              rel="noreferrer"
              className="text-base sm:text-lg font-bold text-white hover:text-indigo-400 transition-colors flex items-center gap-1.5 font-mono group truncate"
            >
              <span>{repo.name}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 flex-shrink-0" />
            </a>

            {repo.primary_language && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700 font-medium">
                {repo.primary_language}
              </span>
            )}

            {repo.is_fork && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                FORK
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">
            {repo.description || (
              <span className="italic text-slate-500">No repository description provided.</span>
            )}
          </p>

          {/* Metadata Badges */}
          <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap font-mono">
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-400" />
              {repo.stars_count}
            </span>
            <span className="flex items-center gap-1">
              <GitFork className="w-3.5 h-3.5 text-slate-400" />
              {repo.forks_count}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Created {repo.created_at ? repo.created_at.slice(0, 10) : 'N/A'}
            </span>
            {repo.has_readme && (
              <span className="flex items-center gap-1 text-emerald-400">
                <FileCode className="w-3.5 h-3.5" />
                README Analyzed
              </span>
            )}
          </div>

          {/* Timeline Alert if applicable */}
          {match.timeline_flag && match.timeline_explanation && (
            <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-600/30 text-amber-300 text-xs flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>{match.timeline_explanation}</span>
            </div>
          )}

          {/* Matched Tech & Feature Chips */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {breakdown.matched_technologies.map((tech) => (
              <span
                key={tech}
                className="text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-mono"
              >
                +{tech}
              </span>
            ))}
            {breakdown.matched_features.map((feat) => (
              <span
                key={feat}
                className="text-[11px] px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-mono"
              >
                feat:{feat}
              </span>
            ))}
          </div>
        </div>

        {/* Right Score & Actions Column */}
        <div className="lg:w-80 flex-shrink-0 bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-4">
          {/* Header Score Pill */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider">
                Similarity Score
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold text-white font-mono">
                  {overall_score}%
                </span>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${colors.badge}`}>
                  {risk_level}
                </span>
              </div>
            </div>

            <button
              onClick={() => onOpenDetails(match)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <span>Compare</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4 Dimension Mini Bars */}
          <div className="space-y-2 text-xs">
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Semantic Text (35%)</span>
                <span className="font-mono text-slate-200">
                  {Math.round(breakdown.semantic_similarity * 100)}%
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-indigo-500 h-1.5 rounded-full"
                  style={{ width: `${breakdown.semantic_similarity * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Tech Stack (25%)</span>
                <span className="font-mono text-slate-200">
                  {Math.round(breakdown.tech_overlap * 100)}%
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-cyan-500 h-1.5 rounded-full"
                  style={{ width: `${breakdown.tech_overlap * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Feature Set (25%)</span>
                <span className="font-mono text-slate-200">
                  {Math.round(breakdown.feature_overlap * 100)}%
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-1.5 rounded-full"
                  style={{ width: `${breakdown.feature_overlap * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Code Architecture (15%)</span>
                <span className="font-mono text-slate-200">
                  {Math.round(breakdown.code_structure_similarity * 100)}%
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-amber-500 h-1.5 rounded-full"
                  style={{ width: `${breakdown.code_structure_similarity * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Flag Count */}
          <div className="pt-1 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>{flag_reasons.length} evidence indicators</span>
            <span className="text-indigo-400 cursor-pointer hover:underline" onClick={() => onOpenDetails(match)}>
              View Evidence Details
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
