import React from 'react';
import { AnalysisReport } from '../types';
import { ShieldAlert, AlertTriangle, CheckCircle, FolderGit2, Percent, Download, FileText } from 'lucide-react';

interface MetricsOverviewProps {
  report: AnalysisReport;
  onOpenReportModal: () => void;
}

export const MetricsOverview: React.FC<MetricsOverviewProps> = ({ report, onOpenReportModal }) => {
  const { overview } = report;

  const getRiskColor = (score: number) => {
    if (score >= 75) {
      return {
        badgeBg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
        text: 'text-rose-400',
        glow: 'glow-rose',
        label: 'Critical Risk',
        icon: ShieldAlert,
      };
    }
    if (score >= 55) {
      return {
        badgeBg: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
        text: 'text-orange-400',
        glow: 'shadow-orange-500/20',
        label: 'High Match Alert',
        icon: AlertTriangle,
      };
    }
    if (score >= 35) {
      return {
        badgeBg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
        text: 'text-amber-400',
        glow: 'shadow-amber-500/20',
        label: 'Moderate Similarity',
        icon: AlertTriangle,
      };
    }
    return {
      badgeBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      text: 'text-emerald-400',
      glow: 'shadow-emerald-500/20',
      label: 'Low / Original Code',
      icon: CheckCircle,
    };
  };

  const riskInfo = getRiskColor(overview.highest_similarity_score);
  const RiskIcon = riskInfo.icon;

  return (
    <div className="space-y-6">
      {/* Top Banner with Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl glass-panel border border-slate-800 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center">
            {report.user_profile?.avatar_url ? (
              <img
                src={report.user_profile.avatar_url}
                alt={report.github_username}
                className="w-10 h-10 rounded-lg object-cover"
              />
            ) : (
              <FolderGit2 className="w-6 h-6 text-indigo-400" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-base">
                @{report.github_username}
              </h3>
              {report.is_demo && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  DEMO SCENARIO
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 line-clamp-1">
              Submission: <span className="text-slate-200 font-medium">{report.submitted_project.title}</span>
            </p>
          </div>
        </div>

        <button
          onClick={onOpenReportModal}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20 self-stretch sm:self-auto justify-center"
        >
          <Download className="w-4 h-4" />
          <span>Export Analysis Report</span>
        </button>
      </div>

      {/* 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Repositories Scanned */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Repos Scanned
            </span>
            <FolderGit2 className="w-4 h-4 text-slate-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              {overview.total_repos_scanned}
            </span>
            <span className="text-xs text-slate-500">public repositories</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
            <span>Includes commit metadata & READMEs</span>
          </div>
        </div>

        {/* Card 2: Potential Matches */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Potential Matches
            </span>
            <Percent className="w-4 h-4 text-slate-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold font-mono ${overview.potential_matches_count > 0 ? 'text-amber-400' : 'text-slate-100'}`}>
              {overview.potential_matches_count}
            </span>
            <span className="text-xs text-slate-500">repos &gt;35% similarity</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>Ranked by multi-factor score</span>
          </div>
        </div>

        {/* Card 3: Highest Similarity Score */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Top Similarity Index
            </span>
            <RiskIcon className={`w-4 h-4 ${riskInfo.text}`} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold font-mono ${riskInfo.text}`}>
              {overview.highest_similarity_score}%
            </span>
            <span className="text-xs text-slate-500">highest match</span>
          </div>
          {/* Visual Mini Progress Bar */}
          <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full ${
                overview.highest_similarity_score >= 70
                  ? 'bg-rose-500'
                  : overview.highest_similarity_score >= 45
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${overview.highest_similarity_score}%` }}
            />
          </div>
        </div>

        {/* Card 4: Overall Risk Level */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Organizer Review
            </span>
            <RiskIcon className={`w-4 h-4 ${riskInfo.text}`} />
          </div>
          <div className="mt-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold border ${riskInfo.badgeBg}`}>
              <RiskIcon className="w-4 h-4" />
              {riskInfo.label}
            </span>
          </div>
          <p className="mt-3 text-[11px] text-slate-400 line-clamp-1">
            {overview.risk_summary}
          </p>
        </div>
      </div>

      {/* Human Review Disclaimer Banner */}
      <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-400 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-300">Buildathon Fairness Policy:</strong> {report.disclaimer}
        </p>
      </div>
    </div>
  );
};
