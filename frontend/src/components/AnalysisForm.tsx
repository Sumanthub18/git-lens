import React, { useState } from 'react';
import { Search, Github, Key, CheckCircle, AlertCircle, Loader2, Sparkles, FileText, User } from 'lucide-react';
import { UserValidateResponse } from '../types';
import { api } from '../services/api';

interface AnalysisFormProps {
  onAnalyze: (username: string, title: string, description: string, token?: string) => void;
  isScanning: boolean;
  onSelectDemoScenario: (scenarioId: string) => void;
}

export const AnalysisForm: React.FC<AnalysisFormProps> = ({
  onAnalyze,
  isScanning,
  onSelectDemoScenario,
}) => {
  const [username, setUsername] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(false);

  // Profile validation state
  const [isValidatingUser, setIsValidatingUser] = useState(false);
  const [userProfile, setUserProfile] = useState<UserValidateResponse | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleValidateUser = async (userToValidate: string) => {
    const trimmed = userToValidate.trim();
    if (!trimmed) {
      setUserProfile(null);
      setValidationError(null);
      return;
    }

    setIsValidatingUser(true);
    setValidationError(null);
    try {
      const res = await api.validateUser(trimmed);
      if (res.exists) {
        setUserProfile(res);
        setValidationError(null);
      } else {
        setUserProfile(null);
        setValidationError(res.message || `GitHub user '${trimmed}' does not exist.`);
      }
    } catch (err: any) {
      setUserProfile(null);
      setValidationError(err.response?.data?.detail || 'Network error verifying GitHub account.');
    } finally {
      setIsValidatingUser(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !title.trim() || !description.trim()) {
      return;
    }
    onAnalyze(username.trim(), title.trim(), description.trim(), githubToken.trim() || undefined);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden border border-slate-800">
      {/* Decorative gradient corner glow */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <form onSubmit={handleSubmit} className="space-y-6 relative">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800/80 gap-3">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-indigo-400" />
              Buildathon Submission Inspection
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter the participant's GitHub username and the submission details to audit for prior code.
            </p>
          </div>

          {/* Quick Demo Shortcuts */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400 font-medium">Quick Scenarios:</span>
            <button
              type="button"
              onClick={() => onSelectDemoScenario('scenario_medichain')}
              disabled={isScanning}
              className="text-xs px-2.5 py-1 rounded-md bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
            >
              MediChain (High)
            </button>
            <button
              type="button"
              onClick={() => onSelectDemoScenario('scenario_ecotrack')}
              disabled={isScanning}
              className="text-xs px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
            >
              EcoTrack (Moderate)
            </button>
            <button
              type="button"
              onClick={() => onSelectDemoScenario('scenario_novel')}
              disabled={isScanning}
              className="text-xs px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
            >
              BioSynthetica (Original)
            </button>
          </div>
        </div>

        {/* 1. GitHub Username Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            1. Participant GitHub Username <span className="text-rose-400">*</span>
          </label>
          <div className="relative flex rounded-xl shadow-sm">
            <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-slate-700 bg-slate-900/80 text-slate-400 text-sm font-mono">
              <Github className="w-4 h-4 mr-2 text-slate-300" />
              github.com/
            </span>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onBlur={() => handleValidateUser(username)}
              placeholder="e.g. torvalds, gaearon, or participant-handle"
              className="flex-1 min-w-0 block w-full px-4 py-3 rounded-none rounded-r-xl bg-slate-950/70 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-mono transition-all"
            />
            <button
              type="button"
              onClick={() => handleValidateUser(username)}
              disabled={!username.trim() || isValidatingUser}
              className="absolute right-2 top-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors disabled:opacity-40"
            >
              {isValidatingUser ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              ) : (
                'Verify'
              )}
            </button>
          </div>

          {/* Validation Feedback Snippet */}
          {userProfile && (
            <div className="mt-3 p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20 flex items-center justify-between text-xs animate-fadeIn">
              <div className="flex items-center gap-3">
                {userProfile.avatar_url && (
                  <img
                    src={userProfile.avatar_url}
                    alt={userProfile.username}
                    className="w-8 h-8 rounded-full border border-indigo-400/40"
                  />
                )}
                <div>
                  <span className="font-semibold text-white">{userProfile.name || userProfile.username}</span>
                  {userProfile.bio && (
                    <p className="text-slate-400 line-clamp-1 text-[11px]">{userProfile.bio}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 font-mono">
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {userProfile.public_repos_count} Public Repos
                </span>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
          )}

          {validationError && (
            <div className="mt-2.5 p-2.5 rounded-lg bg-rose-950/40 border border-rose-600/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* 2. Submitted Project Title */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            2. Submitted Project Title <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. MediChain: Decentralized Medical Records Vault on Ethereum"
              className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all"
            />
          </div>
        </div>

        {/* 3. Submitted Project Description & Features */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              3. Project Description, Architecture & Target Features <span className="text-rose-400">*</span>
            </label>
            <span className="text-[11px] text-slate-500 font-mono">
              {description.length} chars (aim for 100+ for accurate semantic matching)
            </span>
          </div>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Paste the participant's buildathon proposal, abstract, tech stack, and key functionality (e.g. 'A decentralized healthcare app using Solidity smart contracts, React frontend, IPFS storage, and zero-knowledge proofs for patient record privacy...')"
            className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm leading-relaxed transition-all resize-y"
          />
        </div>

        {/* Optional GitHub Token Accordion */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowTokenInput(!showTokenInput)}
            className="text-xs text-slate-400 hover:text-indigo-300 flex items-center gap-1.5 transition-colors font-medium"
          >
            <Key className="w-3.5 h-3.5 text-indigo-400" />
            <span>{showTokenInput ? 'Hide' : 'Add'} Optional GitHub API Token (Increases rate limit to 5,000/hr)</span>
          </button>

          {showTokenInput && (
            <div className="mt-2.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 animate-fadeIn">
              <input
                type="password"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx (Optional)"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white placeholder-slate-600 focus:ring-1 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-500">
                Your token is never stored and is sent only in the backend memory for querying the GitHub REST API. Unauthenticated requests are limited by GitHub to 60/hr.
              </p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isScanning || !username.trim() || !title.trim() || !description.trim()}
            className="w-full py-3.5 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition-all duration-200 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm group"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-white" />
                <span>Scanning Repositories & Computing Similarities...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                <span>Analyze Repositories for Prior Projects</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
