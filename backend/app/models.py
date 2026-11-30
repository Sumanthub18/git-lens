from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class UserValidateRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=39)


class UserValidateResponse(BaseModel):
    exists: bool
    username: str
    name: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    public_repos_count: int = 0
    html_url: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    rate_limit_remaining: Optional[int] = None
    message: Optional[str] = None


class AnalyzeRequest(BaseModel):
    github_username: str = Field(..., min_length=1, max_length=39)
    project_title: str = Field(..., min_length=3, max_length=200)
    project_description: str = Field(..., min_length=10, max_length=5000)
    github_token: Optional[str] = None
    max_repos: int = Field(50, ge=1, le=100)
    demo_scenario_id: Optional[str] = None


class RepositorySummary(BaseModel):
    name: str
    full_name: str
    html_url: str
    description: Optional[str] = None
    created_at: str
    updated_at: str
    pushed_at: Optional[str] = None
    stars_count: int = 0
    forks_count: int = 0
    primary_language: Optional[str] = None
    languages: Dict[str, int] = Field(default_factory=dict)
    has_readme: bool = False
    readme_preview: Optional[str] = None
    topics: List[str] = Field(default_factory=list)
    is_fork: bool = False
    file_count: int = 0
    sample_files: List[str] = Field(default_factory=list)


class ScoreBreakdown(BaseModel):
    semantic_similarity: float = Field(..., ge=0.0, le=1.0)
    tech_overlap: float = Field(..., ge=0.0, le=1.0)
    feature_overlap: float = Field(..., ge=0.0, le=1.0)
    code_structure_similarity: float = Field(..., ge=0.0, le=1.0)
    matched_keywords: List[str] = Field(default_factory=list)
    matched_technologies: List[str] = Field(default_factory=list)
    matched_features: List[str] = Field(default_factory=list)
    missing_data_notes: List[str] = Field(default_factory=list)


class RepoMatchResult(BaseModel):
    repository: RepositorySummary
    overall_score: float = Field(..., ge=0.0, le=100.0)
    risk_level: str  # 'LOW', 'MODERATE', 'HIGH', 'CRITICAL'
    breakdown: ScoreBreakdown
    evidence_summary: str
    flag_reasons: List[str] = Field(default_factory=list)
    timeline_flag: bool = False
    timeline_explanation: Optional[str] = None


class AnalysisOverview(BaseModel):
    total_repos_scanned: int
    potential_matches_count: int
    highest_similarity_score: float
    average_similarity_score: float
    risk_summary: str
    primary_languages_found: List[str] = Field(default_factory=list)
    rate_limit_status: Dict[str, Any] = Field(default_factory=dict)


class AnalysisReport(BaseModel):
    scan_id: str
    timestamp: str
    github_username: str
    user_profile: Optional[Dict[str, Any]] = None
    submitted_project: Dict[str, str]
    overview: AnalysisOverview
    ranked_matches: List[RepoMatchResult]
    is_demo: bool = False
    disclaimer: str = (
        "GitGuard analysis provides probabilistic similarity indicators based on public code and documentation. "
        "Findings represent potential matches requiring human review by buildathon organizers. "
        "A high similarity score is an alert for inquiry, not definitive proof of impropriety."
    )


class DemoScenario(BaseModel):
    id: str
    title: str
    description: str
    github_username: str
    category: str
    report: AnalysisReport


class AIJudgeRequest(BaseModel):
    submitted_title: str
    submitted_description: str
    repo_name: str
    repo_description: Optional[str] = None
    readme_preview: Optional[str] = None
    overall_score: float
    matched_technologies: List[str] = Field(default_factory=list)
    matched_features: List[str] = Field(default_factory=list)
    timeline_flag: bool = False
    timeline_explanation: Optional[str] = None
    gemini_api_key: Optional[str] = None


class CompareReposRequest(BaseModel):
    repo1_url_or_name: str = Field(..., description="e.g. facebook/react or https://github.com/owner/repo")
    repo2_url_or_name: str = Field(..., description="e.g. vuejs/core or https://github.com/owner/repo")
    github_token: Optional[str] = None


class CompareReposResponse(BaseModel):
    repo1_name: str
    repo2_name: str
    similarity_score: float
    semantic_similarity: float
    tech_overlap: float
    feature_overlap: float
    matched_technologies: List[str]
    matched_features: List[str]
    verdict: str
    summary: str


class SettingsUpdateRequest(BaseModel):
    github_token: Optional[str] = None
    gemini_api_key: Optional[str] = None


class SettingsResponse(BaseModel):
    github_token_configured: bool
    gemini_api_key_configured: bool
    gemini_model: str
    rate_limit_remaining: int
    rate_limit_limit: int
    use_transformers: bool
    weights: Dict[str, float]

