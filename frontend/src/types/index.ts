export interface UserValidateResponse {
  exists: boolean;
  username: string;
  name?: string;
  avatar_url?: string;
  bio?: string;
  public_repos_count: number;
  html_url?: string;
  company?: string;
  location?: string;
  rate_limit_remaining?: number;
  message?: string;
}

export interface AnalyzeRequest {
  github_username: string;
  project_title: string;
  project_description: string;
  github_token?: string;
  max_repos?: number;
  demo_scenario_id?: string;
}

export interface RepositorySummary {
  name: string;
  full_name: string;
  html_url: string;
  description?: string;
  created_at: string;
  updated_at: string;
  pushed_at?: string;
  stars_count: number;
  forks_count: number;
  primary_language?: string;
  languages: Record<string, number>;
  has_readme: boolean;
  readme_preview?: string;
  topics: string[];
  is_fork: boolean;
  file_count: number;
  sample_files: string[];
}

export interface ScoreBreakdown {
  semantic_similarity: number;
  tech_overlap: number;
  feature_overlap: number;
  code_structure_similarity: number;
  matched_keywords: string[];
  matched_technologies: string[];
  matched_features: string[];
  missing_data_notes: string[];
}

export interface RepoMatchResult {
  repository: RepositorySummary;
  overall_score: number;
  risk_level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  breakdown: ScoreBreakdown;
  evidence_summary: string;
  flag_reasons: string[];
  timeline_flag: boolean;
  timeline_explanation?: string;
}

export interface AnalysisOverview {
  total_repos_scanned: number;
  potential_matches_count: number;
  highest_similarity_score: number;
  average_similarity_score: number;
  risk_summary: string;
  primary_languages_found: string[];
  rate_limit_status: {
    limit?: number;
    remaining?: number;
    reset?: number;
  };
}

export interface AnalysisReport {
  scan_id: string;
  timestamp: string;
  github_username: string;
  user_profile?: {
    username: string;
    name?: string;
    avatar_url?: string;
    bio?: string;
    public_repos_count?: number;
    html_url?: string;
    company?: string;
    location?: string;
  };
  submitted_project: {
    title: string;
    description: string;
  };
  overview: AnalysisOverview;
  ranked_matches: RepoMatchResult[];
  is_demo: boolean;
  disclaimer: string;
}

export interface DemoScenario {
  id: string;
  title: string;
  description: string;
  github_username: string;
  category: string;
  report: AnalysisReport;
}

export interface AIJudgeVerdict {
  verdict_level: 'ORIGINAL' | 'MODERATE_REUSE' | 'HIGH_REUSE' | 'CRITICAL_DUPLICATE';
  confidence: number;
  summary: string;
  key_similarities: string[];
  key_differences: string[];
  suggested_interview_questions: string[];
  organizer_recommendation: 'APPROVE' | 'INTERVIEW_REQUIRED' | 'CODE_AUDIT_REQUIRED';
}

export interface AIJudgeRequest {
  submitted_title: string;
  submitted_description: string;
  repo_name: string;
  repo_description?: string;
  readme_preview?: string;
  overall_score: number;
  matched_technologies: string[];
  matched_features: string[];
  timeline_flag: boolean;
  timeline_explanation?: string;
  gemini_api_key?: string;
}

export interface SettingsResponse {
  github_token_configured: boolean;
  gemini_api_key_configured: boolean;
  gemini_model: string;
  rate_limit_remaining: number;
  rate_limit_limit: number;
  use_transformers: boolean;
  weights: Record<string, number>;
}
