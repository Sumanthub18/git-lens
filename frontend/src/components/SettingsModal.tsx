import React, { useState, useEffect } from 'react';
import { SettingsResponse } from '../types';
import { api } from '../services/api';
import { X, Key, Github, Sparkles, Check, Sliders, Shield, AlertCircle, Loader2 } from 'lucide-react';

interface SettingsModalProps {
  onClose: () => void;
  onSettingsUpdated?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, onSettingsUpdated }) => {
  const [settings, setSettings] = useState<SettingsResponse | null>(null);
  const [githubToken, setGithubToken] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    api.getSettings()
      .then((data) => {
        setSettings(data);
        setIsLoading(false);
      })
      .catch((err) => {
        setErrorMsg('Failed to load current settings.');
        setIsLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setSaveSuccess(false);

    try {
      const updated = await api.updateSettings({
        github_token: githubToken.trim() || undefined,
        gemini_api_key: geminiApiKey.trim() || undefined,
      });
      setSettings(updated);
      setSaveSuccess(true);
      if (onSettingsUpdated) onSettingsUpdated();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#0b0f19] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Key className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                API Keys & System Configuration
              </h3>
              <p className="text-xs text-slate-400">
                Configure your GitHub and Google Gemini AI API credentials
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

        {/* Content */}
        {isLoading ? (
          <div className="p-12 text-center">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-400">Loading current configuration...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-6">
            {/* Status Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Github className="w-5 h-5 text-slate-300" />
                  <div>
                    <span className="text-xs font-semibold text-white block">GitHub API Status</span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {settings?.rate_limit_remaining} / {settings?.rate_limit_limit} req/hr left
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    settings?.github_token_configured
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  }`}
                >
                  {settings?.github_token_configured ? 'Token Active' : 'Unauthenticated'}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-cyan-400" />
                  <div>
                    <span className="text-xs font-semibold text-white block">Google Gemini AI</span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {settings?.gemini_model || 'gemini-2.5-flash'}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    settings?.gemini_api_key_configured
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                  }`}
                >
                  {settings?.gemini_api_key_configured ? 'API Key Configured' : 'Local Fallback'}
                </span>
              </div>
            </div>

            {/* GitHub Token Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-2">
                <Github className="w-4 h-4 text-slate-300" />
                GitHub Personal Access Token (PAT)
              </label>
              <input
                type="password"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder={settings?.github_token_configured ? '•••••••••••••••••••••••••••••••• (Configured)' : 'ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-500 mt-1.5">
                Generate a token with public repository read permissions at <a href="https://github.com/settings/tokens" target="_blank" rel="noreferrer" className="text-indigo-400 underline">GitHub Token Settings</a>. Increases your rate limit from 60 to 5,000 requests/hour.
              </p>
            </div>

            {/* Google Gemini API Key Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Google Gemini API Key
              </label>
              <input
                type="password"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder={settings?.gemini_api_key_configured ? '•••••••••••••••••••••••••••••••• (Configured)' : 'AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500"
              />
              <p className="text-[11px] text-slate-500 mt-1.5">
                Powers the AI Judge Assistant to produce executive verdicts and custom interview questions for judging panels. Free keys can be created at <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-cyan-400 underline">Google AI Studio</a>.
              </p>
            </div>

            {/* Similarity Engine Weights Display */}
            <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                Configured Engine Dimension Weights (Total: 100%)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono text-slate-300 pt-1">
                <div className="p-2 rounded bg-slate-950/60 border border-slate-800 text-center">
                  <span className="text-slate-500 block text-[10px]">Semantic Text</span>
                  <strong className="text-indigo-400">35%</strong>
                </div>
                <div className="p-2 rounded bg-slate-950/60 border border-slate-800 text-center">
                  <span className="text-slate-500 block text-[10px]">Tech Overlap</span>
                  <strong className="text-cyan-400">25%</strong>
                </div>
                <div className="p-2 rounded bg-slate-950/60 border border-slate-800 text-center">
                  <span className="text-slate-500 block text-[10px]">Features</span>
                  <strong className="text-emerald-400">25%</strong>
                </div>
                <div className="p-2 rounded bg-slate-950/60 border border-slate-800 text-center">
                  <span className="text-slate-500 block text-[10px]">Code/Tree</span>
                  <strong className="text-amber-400">15%</strong>
                </div>
              </div>
            </div>

            {/* Error & Success Messages */}
            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-600/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {saveSuccess && (
              <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-600/30 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>API configuration saved successfully!</span>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-md flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>Save API Configuration</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
