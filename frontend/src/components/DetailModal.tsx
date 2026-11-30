import React, { useState } from 'react';
import { RepoMatchResult, AnalysisReport, AIJudgeVerdict } from '../types';
import { api } from '../services/api';
import {
  X,
  ExternalLink,
  GitBranch,
  FileText,
  Check,
  Copy,
  Code2,
  Sparkles,
  Loader2,
  HelpCircle,
  ShieldCheck,
  AlertOctagon,
  Scale
} from 'lucide-react';

interface DetailModalProps {
  match: RepoMatchResult;
  report: AnalysisReport;
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({ match, report, onClose }) => {
  const { repository: repo, breakdown, overall_score, risk_level, flag_reasons, evidence_summary } = match;
  const submitted = report.submitted_project;
  const [copied, setCopied] = useState(false);

  // AI Judge State
  const [aiVerdict, setAiVerdict] = useState<AIJudgeVerdict | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleCopySummary = () => {
    const text = `GitGuard Review: ${repo.name} (${overall_score}% - ${risk_level})\nEvidence: ${evidence_summary}\nURL: ${repo.html_url}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRequestAIJudge = async () => {
    setIsLoadingAI(true);
    setAiError(null);
    try {
      const verdict = await api.getAIJudgeVerdict({
        submitted_title: submitted.title,
        submitted_description: submitted.description,
        repo_name: repo.name,
        repo_description: repo.description,
        readme_preview: repo.readme_preview,
        overall_score: overall_score,
        matched_technologies: breakdown.matched_technologies,
        matched_features: breakdown.matched_features,
        timeline_flag: match.timeline_flag,
        timeline_explanation: match.timeline_explanation,
      });
      setAiVerdict(verdict);
    } catch (err: any) {
      setAiError(err.response?.data?.detail || 'Failed to generate AI judge verdict.');
    } finally {
      setIsLoadingAI(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative w-full max-w-5xl bg-[#0b0f19] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Code2 className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Side-by-Side Project Comparison
              </h3>
              <p className="text-xs text-slate-400">
                Submitted Buildathon Idea vs. Existing Repository Evidence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySummary}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Evidence'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Top Score Banner */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
                Overall Similarity Match Index
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-white font-mono">
                  {overall_score}%
                </span>
                <span
                  className={`text-xs uppercase font-bold px-2.5 py-0.5 rounded-full border ${
                    overall_score >= 75
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      : overall_score >= 50
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  }`}
                >
                  {risk_level} RISK LEVEL
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-400 max-w-md leading-relaxed sm:text-right">
              {evidence_summary}
            </div>
          </div>

          {/* AI JUDGE ASSISTANT CARD */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-900/50 to-cyan-950/30 border border-indigo-500/30 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center">
                  <Scale className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    AI Buildathon Judge Verdict
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      Powered by Gemini
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Get an objective executive summary & pointed interview questions for judging sessions
                  </p>
                </div>
              </div>

              {!aiVerdict && (
                <button
                  type="button"
                  onClick={handleRequestAIJudge}
                  disabled={isLoadingAI}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20 flex items-center gap-2 self-start sm:self-auto disabled:opacity-50"
                >
                  {isLoadingAI ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Synthesizing Verdict...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Generate AI Judge Verdict</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {aiError && (
              <p className="text-xs text-rose-400 bg-rose-950/30 p-2.5 rounded-lg border border-rose-500/30">
                {aiError}
              </p>
            )}

            {/* Render AI Judge Verdict */}
            {aiVerdict && (
              <div className="space-y-4 pt-2 border-t border-indigo-500/20 animate-fadeIn text-xs">
                {/* Recommendation Banner */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-medium">Verdict:</span>
                    <strong className="text-white font-mono">{aiVerdict.verdict_level}</strong>
                    <span className="text-slate-500 text-[11px]">
                      ({Math.round(aiVerdict.confidence * 100)}% confidence)
                    </span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-lg font-bold uppercase tracking-wider text-[11px] border ${
                      aiVerdict.organizer_recommendation === 'APPROVE'
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        : aiVerdict.organizer_recommendation === 'INTERVIEW_REQUIRED'
                        ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                    }`}
                  >
                    Action: {aiVerdict.organizer_recommendation.replace(/_/g, ' ')}
                  </span>
                </div>

                <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800">
                  {aiVerdict.summary}
                </p>

                {/* Suggested Interview Questions */}
                {aiVerdict.suggested_interview_questions.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <span className="font-bold text-indigo-300 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
                      Suggested Interview Questions for Judges
                    </span>
                    <ol className="list-decimal list-inside space-y-1.5 text-slate-300 leading-relaxed pl-1">
                      {aiVerdict.suggested_interview_questions.map((q, idx) => (
                        <li key={idx} className="text-xs">
                          <span className="text-slate-200">{q}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Side-by-Side Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* LEFT: Submitted Buildathon Project */}
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  Submitted Idea
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  Buildathon Entry
                </span>
              </div>

              <div>
                <h4 className="text-base font-bold text-white mb-2">
                  {submitted.title}
                </h4>
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 leading-relaxed max-h-48 overflow-y-auto">
                  {submitted.description}
                </div>
              </div>

              {/* Matched Keywords Found in Submission */}
              <div>
                <span className="text-[11px] uppercase font-semibold text-slate-400 block mb-2">
                  Key Identified Concepts
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {breakdown.matched_keywords.map((kw) => (
                    <span
                      key={kw}
                      className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: Pre-existing GitHub Repository */}
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <GitBranch className="w-4 h-4" />
                  Existing GitHub Repository
                </span>
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1 font-mono"
                >
                  <span>github.com/{repo.full_name}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h4 className="text-base font-bold text-white font-mono">
                    {repo.name}
                  </h4>
                  {repo.primary_language && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {repo.primary_language}
                    </span>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 leading-relaxed max-h-48 overflow-y-auto font-mono">
                  {repo.readme_preview ? (
                    <pre className="whitespace-pre-wrap font-sans text-xs text-slate-300">
                      {repo.readme_preview}
                    </pre>
                  ) : repo.description ? (
                    <p>{repo.description}</p>
                  ) : (
                    <span className="italic text-slate-500">No README or description available.</span>
                  )}
                </div>
              </div>

              {/* Sample Files Tree */}
              {repo.sample_files && repo.sample_files.length > 0 && (
                <div>
                  <span className="text-[11px] uppercase font-semibold text-slate-400 block mb-2">
                    Sample File Tree ({repo.sample_files.length} paths)
                  </span>
                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] font-mono text-slate-400 max-h-28 overflow-y-auto space-y-1">
                    {repo.sample_files.slice(0, 10).map((file, i) => (
                      <div key={i} className="flex items-center gap-2 truncate">
                        <span className="text-indigo-400">📄</span>
                        <span className="truncate">{file}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4-Dimensional Evidence Table */}
          <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/30">
            <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/60 font-semibold text-xs text-slate-300 uppercase tracking-wider">
              Scoring Dimension Breakdown & Contributing Evidence
            </div>
            <div className="divide-y divide-slate-800/80 text-xs">
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <span className="font-semibold text-white">1. Semantic Similarity (Weight: 35%)</span>
                  <p className="text-slate-400 text-[11px]">
                    Evaluates natural language alignment between submitted idea and README/description text.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-2 rounded-full"
                      style={{ width: `${breakdown.semantic_similarity * 100}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-white w-12 text-right">
                    {Math.round(breakdown.semantic_similarity * 100)}%
                  </span>
                </div>
              </div>

              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <span className="font-semibold text-white">2. Technology Stack Overlap (Weight: 25%)</span>
                  <p className="text-slate-400 text-[11px]">
                    Matched: {breakdown.matched_technologies.join(', ') || 'No direct tech overlap'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-cyan-500 h-2 rounded-full"
                      style={{ width: `${breakdown.tech_overlap * 100}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-white w-12 text-right">
                    {Math.round(breakdown.tech_overlap * 100)}%
                  </span>
                </div>
              </div>

              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <span className="font-semibold text-white">3. Feature & Capability Overlap (Weight: 25%)</span>
                  <p className="text-slate-400 text-[11px]">
                    Shared capabilities: {breakdown.matched_features.join(', ') || 'No direct feature overlap'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2 rounded-full"
                      style={{ width: `${breakdown.feature_overlap * 100}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-white w-12 text-right">
                    {Math.round(breakdown.feature_overlap * 100)}%
                  </span>
                </div>
              </div>

              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <span className="font-semibold text-white">4. Code & File Tree Architecture (Weight: 15%)</span>
                  <p className="text-slate-400 text-[11px]">
                    Structural alignment of directory patterns, extensions, and framework conventions.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-amber-500 h-2 rounded-full"
                      style={{ width: `${breakdown.code_structure_similarity * 100}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-white w-12 text-right">
                    {Math.round(breakdown.code_structure_similarity * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Missing Data Disclaimers if any */}
          {breakdown.missing_data_notes && breakdown.missing_data_notes.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 space-y-1">
              <span className="font-semibold text-slate-300 block">Missing Data Handling:</span>
              {breakdown.missing_data_notes.map((note, i) => (
                <p key={i} className="text-[11px]">• {note}</p>
              ))}
            </div>
          )}

          {/* Flag Reasons List */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">
              Flagged Inconsistencies & Reviewer Checkpoints:
            </span>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {flag_reasons.map((reason, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-400 mt-0.5">⚠️</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/70 flex justify-between items-center flex-shrink-0">
          <span className="text-xs text-slate-400 font-mono">
            Scan ID: {report.scan_id}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
