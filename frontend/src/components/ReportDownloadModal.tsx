import React, { useState } from 'react';
import { AnalysisReport } from '../types';
import { api } from '../services/api';
import { X, Download, FileText, Code2, Check, Copy, Printer } from 'lucide-react';

interface ReportDownloadModalProps {
  report: AnalysisReport;
  onClose: () => void;
}

export const ReportDownloadModal: React.FC<ReportDownloadModalProps> = ({ report, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadMarkdown = () => {
    window.open(api.getDownloadUrl(report.scan_id, 'markdown'), '_blank');
  };

  const handleDownloadJson = () => {
    window.open(api.getDownloadUrl(report.scan_id, 'json'), '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#0b0f19] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Download className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Export Analysis Audit Report
              </h3>
              <p className="text-xs text-slate-400">
                Download or share verification findings for the buildathon judging panel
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

        {/* Export Options */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Markdown */}
            <div
              onClick={handleDownloadMarkdown}
              className="p-4 rounded-xl glass-panel glass-panel-hover border border-slate-800 cursor-pointer text-center group"
            >
              <div className="w-10 h-10 mx-auto rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <FileText className="w-5 h-5 text-indigo-400" />
              </div>
              <h4 className="text-xs font-bold text-white mb-1">Markdown Report</h4>
              <p className="text-[11px] text-slate-400">Formatted for GitHub, Notion, or Slack</p>
              <span className="inline-block mt-3 text-[11px] font-semibold text-indigo-400 group-hover:underline">
                Download .md ↓
              </span>
            </div>

            {/* JSON */}
            <div
              onClick={handleDownloadJson}
              className="p-4 rounded-xl glass-panel glass-panel-hover border border-slate-800 cursor-pointer text-center group"
            >
              <div className="w-10 h-10 mx-auto rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Code2 className="w-5 h-5 text-cyan-400" />
              </div>
              <h4 className="text-xs font-bold text-white mb-1">Raw JSON Data</h4>
              <p className="text-[11px] text-slate-400">Complete raw score vectors and metadata</p>
              <span className="inline-block mt-3 text-[11px] font-semibold text-cyan-400 group-hover:underline">
                Download .json ↓
              </span>
            </div>

            {/* Print */}
            <div
              onClick={handlePrint}
              className="p-4 rounded-xl glass-panel glass-panel-hover border border-slate-800 cursor-pointer text-center group"
            >
              <div className="w-10 h-10 mx-auto rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Printer className="w-5 h-5 text-emerald-400" />
              </div>
              <h4 className="text-xs font-bold text-white mb-1">Print / PDF</h4>
              <p className="text-[11px] text-slate-400">Save to PDF via browser print dialogue</p>
              <span className="inline-block mt-3 text-[11px] font-semibold text-emerald-400 group-hover:underline">
                Print Report 🖨️
              </span>
            </div>
          </div>

          {/* Report Summary Card */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-400">
              <span>Scan ID: <strong className="text-slate-200 font-mono">{report.scan_id}</strong></span>
              <span>Participant: <strong className="text-indigo-400 font-mono">@{report.github_username}</strong></span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Date: {report.timestamp}</span>
              <span>Scanned Repos: <strong className="text-slate-200 font-mono">{report.overview.total_repos_scanned}</strong></span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
