import axios from 'axios';
import {
  UserValidateResponse,
  AnalyzeRequest,
  AnalysisReport,
  DemoScenario,
  AIJudgeVerdict,
  AIJudgeRequest,
  SettingsResponse,
} from '../types';

// central API base URL - supports VITE_API_URL environment variable for production (e.g. Vercel deployment)
const envApiUrl = import.meta.env.VITE_API_URL as string | undefined;
const API_BASE = envApiUrl ? `${envApiUrl.replace(/\/+$/, '')}/api` : '/api';

export const api = {
  async validateUser(username: string): Promise<UserValidateResponse> {
    const res = await axios.post<UserValidateResponse>(`${API_BASE}/validate-user`, {
      username: username.trim(),
    });
    return res.data;
  },

  async analyzeProject(data: AnalyzeRequest): Promise<AnalysisReport> {
    const res = await axios.post<AnalysisReport>(`${API_BASE}/analyze`, data);
    return res.data;
  },

  async getDemoScenarios(): Promise<DemoScenario[]> {
    const res = await axios.get<DemoScenario[]>(`${API_BASE}/demo-scenarios`);
    return res.data;
  },

  async getReport(scanId: string): Promise<AnalysisReport> {
    const res = await axios.get<AnalysisReport>(`${API_BASE}/reports/${scanId}`);
    return res.data;
  },

  getDownloadUrl(scanId: string, format: 'markdown' | 'json' = 'markdown'): string {
    return `${API_BASE}/reports/${scanId}/download?format=${format}`;
  },

  async getAIJudgeVerdict(data: AIJudgeRequest): Promise<AIJudgeVerdict> {
    const res = await axios.post<AIJudgeVerdict>(`${API_BASE}/ai/verdict`, data);
    return res.data;
  },

  async getSettings(): Promise<SettingsResponse> {
    const res = await axios.get<SettingsResponse>(`${API_BASE}/settings`);
    return res.data;
  },

  async updateSettings(data: { github_token?: string; gemini_api_key?: string }): Promise<SettingsResponse> {
    const res = await axios.post<SettingsResponse>(`${API_BASE}/settings`, data);
    return res.data;
  },
};
