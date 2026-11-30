import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AnalysisForm } from './components/AnalysisForm';
import { ScanProgress } from './components/ScanProgress';
import { MetricsOverview } from './components/MetricsOverview';
import { RepoCard } from './components/RepoCard';
import { DetailModal } from './components/DetailModal';
import { ReportDownloadModal } from './components/ReportDownloadModal';
import { DemoSelector } from './components/DemoSelector';
import { SettingsModal } from './components/SettingsModal';

import { AnalysisReport, RepoMatchResult, DemoScenario } from './types';
import { api } from './services/api';
import { ShieldCheck, AlertCircle, Layers, SlidersHorizontal, Sparkles, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [activeReport, setActiveReport] = useState<AnalysisReport | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  // Modals state
  const [selectedMatch, setSelectedMatch] = useState<RepoMatchResult | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showDemoSelector, setShowDemoSelector] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [demoScenarios, setDemoScenarios] = useState<DemoScenario[]>([]);

  // Filtering state
  const [filterMode, setFilterMode] = useState<'all' | 'flagged'>('flagged');

  const resultsRef = useRef<HTMLDivElement>(null);

  // Fetch demo scenarios on mount
  useEffect(() => {
    api.getDemoScenarios()
      .then((scenarios) => setDemoScenarios(scenarios))
      .catch((err) => console.warn('Could not preload demo scenarios:', err));
  }, []);

  const handleAnalyze = async (
    username: string,
    title: string,
    description: string,
    token?: string
  ) => {
    setIsScanning(true);
    setScanError(null);
    try {
      const report = await api.analyzeProject({
        github_username: username,
        project_title: title,
        project_description: description,
        github_token: token,
      });
      setActiveReport(report);
      // If there are flagged matches, default to flagged view, else all
      if (report.overview.potential_matches_count > 0) {
        setFilterMode('flagged');
      } else {
        setFilterMode('all');
      }

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      console.error('Scan error:', err);
      const detail = err.response?.data?.detail || err.message || 'Error scanning GitHub repositories.';
      setScanError(detail);
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectDemoScenario = (scenario: DemoScenario) => {
    setActiveReport(scenario.report);
    setScanError(null);
    if (scenario.report.overview.potential_matches_count > 0) {
      setFilterMode('flagged');
    } else {
      setFilterMode('all');
    }
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleReset = () => {
    setActiveReport(null);
    setScanError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayedMatches = activeReport
    ? filterMode === 'flagged'
      ? activeReport.ranked_matches.filter((m) => m.overall_score >= 32.0)
      : activeReport.ranked_matches
    : [];

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 radial-bg flex flex-col">
      {/* Navigation */}
      <Navbar
        onSelectDemo={() => setShowDemoSelector(true)}
        onOpenSettings={() => setShowSettingsModal(true)}
        onReset={handleReset}
        isScanning={isScanning}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Hero Banner */}
        <Hero />

        {/* Input & Configuration Form */}
        <AnalysisForm
          onAnalyze={handleAnalyze}
          isScanning={isScanning}
          onSelectDemoScenario={(id) => {
            const found = demoScenarios.find((s) => s.id === id);
            if (found) handleSelectDemoScenario(found);
          }}
        />

        {/* Error Alert */}
        {scanError && (
          <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-sm flex items-start justify-between gap-3 animate-fadeIn">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block">Scan Could Not Be Completed</strong>
                <p className="text-xs text-rose-300/80 mt-0.5">{scanError}</p>
              </div>
            </div>
            <button
              onClick={() => setShowDemoSelector(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 whitespace-nowrap transition-colors"
            >
              Try Demo Scenarios
            </button>
          </div>
        )}

        {/* Active Scanning Animation */}
        {isScanning && <ScanProgress />}

        {/* Results Section */}
        {activeReport && !isScanning && (
          <div ref={resultsRef} className="space-y-8 animate-fadeIn pt-4">
            {/* KPI Metrics Overview */}
            <MetricsOverview
              report={activeReport}
              onOpenReportModal={() => setShowReportModal(true)}
            />

            {/* Results Filter Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-400" />
                  Scanned Public Repositories Ranked by Similarity
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Showing {displayedMatches.length} of {activeReport.ranked_matches.length} total repositories
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium">
                <button
                  onClick={() => setFilterMode('flagged')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    filterMode === 'flagged'
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Flagged Potential Matches ({activeReport.ranked_matches.filter((m) => m.overall_score >= 32.0).length})
                </button>
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    filterMode === 'all'
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All Repositories ({activeReport.ranked_matches.length})
                </button>
              </div>
            </div>

            {/* List of Repositories */}
            {displayedMatches.length === 0 ? (
              <div className="text-center py-12 glass-panel rounded-2xl border border-slate-800">
                <ShieldCheck className="w-12 h-12 text-emerald-400 mx-auto mb-3 opacity-80" />
                <h4 className="text-base font-bold text-white">No Flagged Matches in this Category</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  None of the participant's repositories scored above the 32% match threshold. Click 'All Repositories' to inspect their full portfolio.
                </p>
                <button
                  onClick={() => setFilterMode('all')}
                  className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 transition-colors"
                >
                  View All Repositories ({activeReport.ranked_matches.length})
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {displayedMatches.map((match, idx) => (
                  <RepoCard
                    key={match.repository.name}
                    match={match}
                    rank={idx + 1}
                    onOpenDetails={(m) => setSelectedMatch(m)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Side-by-Side Detail Comparison Modal */}
      {selectedMatch && activeReport && (
        <DetailModal
          match={selectedMatch}
          report={activeReport}
          onClose={() => setSelectedMatch(null)}
        />
      )}

      {/* Export Report Modal */}
      {showReportModal && activeReport && (
        <ReportDownloadModal
          report={activeReport}
          onClose={() => setShowReportModal(false)}
        />
      )}

      {/* Demo Scenarios Modal */}
      {showDemoSelector && (
        <DemoSelector
          scenarios={demoScenarios}
          onSelect={handleSelectDemoScenario}
          onClose={() => setShowDemoSelector(false)}
        />
      )}

      {/* Settings & API Keys Modal */}
      {showSettingsModal && (
        <SettingsModal
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-800/80 bg-[#090d16]/60 py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300 font-mono">GitGuard</span>
            <span>— AI-Powered GitHub Project Similarity Checker for Buildathons</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Sentence Transformers</span>
            <span>•</span>
            <span>GitHub REST API</span>
            <span>•</span>
            <span>FastAPI & React</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
