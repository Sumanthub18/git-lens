"""
GitGuard FastAPI Application

AI-Powered GitHub Project Similarity Checker for Buildathon Organizers.
"""

import sys
from pathlib import Path

# Ensure backend directory is in sys.path regardless of working directory
_backend_dir = str(Path(__file__).resolve().parent.parent)
if _backend_dir not in sys.path:
    sys.path.insert(0, _backend_dir)

import uuid
from datetime import datetime
from typing import Dict, Any, List, Optional

from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse, JSONResponse

from app.config import settings
from app.models import (
    UserValidateRequest,
    UserValidateResponse,
    AnalyzeRequest,
    AnalysisReport,
    AnalysisOverview,
    RepositorySummary,
    DemoScenario,
    AIJudgeRequest,
    CompareReposRequest,
    CompareReposResponse,
    SettingsUpdateRequest,
    SettingsResponse,
)
from app.github_client import GitHubClient
from app.similarity_engine import engine
from app.demo_data import DEMO_SCENARIOS
from app.report_generator import generate_markdown_report
from app.ai_judge import evaluate_match_with_gemini, AIJudgeVerdict

app = FastAPI(
    title="GitGuard API",
    version="1.0.0",
    description="AI-powered GitHub project similarity checker for hackathons and buildathons.",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Enable CORS for frontend Vite development server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for generated analysis reports
REPORTS_CACHE: Dict[str, AnalysisReport] = {}

# Populate reports cache with demo scenarios
for s in DEMO_SCENARIOS:
    REPORTS_CACHE[s.report.scan_id] = s.report


@app.get("/", tags=["System"])
async def root():
    """Root entrypoint for service readiness."""
    return {
        "service": "GitGuard API",
        "status": "online",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health", tags=["System"])
async def health_check():
    """Service health and engine configuration status."""
    return {
        "status": "healthy",
        "service": "GitGuard API",
        "version": "1.0.0",
        "github_token_configured": bool(settings.GITHUB_TOKEN),
        "transformer_model": settings.TRANSFORMER_MODEL,
        "use_transformers": settings.USE_TRANSFORMERS,
        "weights": {
            "semantic": settings.WEIGHT_SEMANTIC,
            "tech_overlap": settings.WEIGHT_TECH_OVERLAP,
            "feature_overlap": settings.WEIGHT_FEATURE_OVERLAP,
            "code_structure": settings.WEIGHT_CODE_STRUCTURE,
        },
        "timestamp": datetime.utcnow().isoformat() + "Z",
    }


@app.post("/api/validate-user", response_model=UserValidateResponse, tags=["GitHub"])
async def validate_github_user(req: UserValidateRequest):
    """
    Validate whether a GitHub username exists and return account metrics.
    """
    client = GitHubClient()
    exists, profile, err = await client.validate_user(req.username.strip())

    if not exists:
        return UserValidateResponse(
            exists=False,
            username=req.username,
            message=err or f"User '{req.username}' not found.",
            rate_limit_remaining=client.last_rate_limit.get("remaining"),
        )

    return UserValidateResponse(
        exists=True,
        username=profile["username"],
        name=profile.get("name"),
        avatar_url=profile.get("avatar_url"),
        bio=profile.get("bio"),
        public_repos_count=profile.get("public_repos_count", 0),
        html_url=profile.get("html_url"),
        company=profile.get("company"),
        location=profile.get("location"),
        rate_limit_remaining=client.last_rate_limit.get("remaining"),
    )


@app.get("/api/demo-scenarios", response_model=List[DemoScenario], tags=["Demo Mode"])
async def get_demo_scenarios():
    """Retrieve pre-configured realistic buildathon submission scenarios."""
    return DEMO_SCENARIOS


@app.get("/api/demo-scenarios/{scenario_id}", response_model=DemoScenario, tags=["Demo Mode"])
async def get_single_demo_scenario(scenario_id: str):
    """Retrieve a single demo scenario by its identifier."""
    for s in DEMO_SCENARIOS:
        if s.id == scenario_id:
            return s
    raise HTTPException(status_code=404, detail="Demo scenario not found.")


@app.post("/api/analyze", response_model=AnalysisReport, tags=["Similarity Analysis"])
async def analyze_project(req: AnalyzeRequest):
    """
    Execute multi-dimensional project similarity inspection on public repositories.
    """
    # 1. Handle Demo Scenario Shortcut
    if req.demo_scenario_id:
        for s in DEMO_SCENARIOS:
            if s.id == req.demo_scenario_id:
                return s.report

    # 2. Live GitHub Inspection
    client = GitHubClient(token=req.github_token)

    # Validate user first
    exists, profile, err = await client.validate_user(req.github_username.strip())
    if not exists:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=err or f"GitHub account '{req.github_username}' could not be verified."
        )

    # Fetch public repositories
    raw_repos = await client.fetch_user_repositories(
        req.github_username.strip(), max_repos=req.max_repos
    )

    if not raw_repos:
        # User has zero public repositories
        scan_id = f"scan_{uuid.uuid4().hex[:12]}"
        empty_report = AnalysisReport(
            scan_id=scan_id,
            timestamp=datetime.utcnow().isoformat() + "Z",
            github_username=req.github_username,
            user_profile=profile,
            submitted_project={
                "title": req.project_title,
                "description": req.project_description,
            },
            overview=AnalysisOverview(
                total_repos_scanned=0,
                potential_matches_count=0,
                highest_similarity_score=0.0,
                average_similarity_score=0.0,
                risk_summary="Zero public repositories found on this GitHub account.",
                primary_languages_found=[],
                rate_limit_status=client.last_rate_limit,
            ),
            ranked_matches=[],
            is_demo=False,
        )
        REPORTS_CACHE[scan_id] = empty_report
        return empty_report

    # Enrich repos with README, language breakdown, and sample file tree
    enriched_results = []
    languages_seen = set()

    # To be fast and stay well within rate limits, analyze top repos
    for raw in raw_repos:
        owner = req.github_username
        repo_name = raw["name"]

        # Fetch README and languages
        readme_content = await client.fetch_repo_readme(owner, repo_name)
        languages_dict = await client.fetch_repo_languages(owner, repo_name)
        languages_seen.update(languages_dict.keys())
        sample_files = await client.fetch_repo_tree_sample(owner, repo_name, raw.get("default_branch", "main"))

        repo_summary = RepositorySummary(
            name=raw["name"],
            full_name=raw["full_name"],
            html_url=raw["html_url"],
            description=raw.get("description"),
            created_at=raw.get("created_at", ""),
            updated_at=raw.get("updated_at", ""),
            pushed_at=raw.get("pushed_at"),
            stars_count=raw.get("stars_count", 0),
            forks_count=raw.get("forks_count", 0),
            primary_language=raw.get("primary_language"),
            languages=languages_dict,
            has_readme=bool(readme_content),
            readme_preview=readme_content[:1500] if readme_content else None,
            topics=raw.get("topics", []),
            is_fork=raw.get("is_fork", False),
            file_count=len(sample_files),
            sample_files=sample_files,
        )

        match_res = engine.analyze_repository(
            submitted_title=req.project_title,
            submitted_description=req.project_description,
            repo=repo_summary,
        )
        enriched_results.append(match_res)

    # Sort results by overall score descending (highest matches first)
    enriched_results.sort(key=lambda x: x.overall_score, reverse=True)

    potential_matches = [m for m in enriched_results if m.overall_score >= 35.0]
    highest_score = enriched_results[0].overall_score if enriched_results else 0.0
    avg_score = round(
        sum(m.overall_score for m in enriched_results) / len(enriched_results), 1
    ) if enriched_results else 0.0

    if highest_score >= 75.0:
        risk_summary = f"Critical Risk Alert: Found repository '{enriched_results[0].repository.name}' with {highest_score}% similarity index."
    elif highest_score >= 55.0:
        risk_summary = f"High Match: Repository '{enriched_results[0].repository.name}' exhibits significant architectural overlap ({highest_score}%)."
    elif highest_score >= 35.0:
        risk_summary = f"Moderate Match: {len(potential_matches)} repositories share common tech stack or domain concepts."
    else:
        risk_summary = "Low Risk: No strongly matching existing repositories detected in the participant's public portfolio."

    scan_id = f"scan_{uuid.uuid4().hex[:12]}"
    report = AnalysisReport(
        scan_id=scan_id,
        timestamp=datetime.utcnow().isoformat() + "Z",
        github_username=req.github_username,
        user_profile=profile,
        submitted_project={
            "title": req.project_title,
            "description": req.project_description,
        },
        overview=AnalysisOverview(
            total_repos_scanned=len(raw_repos),
            potential_matches_count=len(potential_matches),
            highest_similarity_score=highest_score,
            average_similarity_score=avg_score,
            risk_summary=risk_summary,
            primary_languages_found=sorted(list(languages_seen))[:8],
            rate_limit_status=client.last_rate_limit,
        ),
        ranked_matches=enriched_results,
        is_demo=False,
    )

    REPORTS_CACHE[scan_id] = report
    return report


@app.get("/api/reports/{scan_id}", response_model=AnalysisReport, tags=["Reports"])
async def get_report_by_id(scan_id: str):
    """Retrieve an existing analysis report by scan ID."""
    report = REPORTS_CACHE.get(scan_id)
    if not report:
        raise HTTPException(status_code=404, detail="Analysis report not found.")
    return report


@app.get("/api/reports/{scan_id}/download", tags=["Reports"])
async def download_report(scan_id: str, format: str = Query("markdown", pattern="^(markdown|md|json)$")):
    """
    Download analysis report as formatted Markdown (.md) or JSON (.json).
    """
    report = REPORTS_CACHE.get(scan_id)
    if not report:
        raise HTTPException(status_code=404, detail="Analysis report not found.")

    if format in ("markdown", "md"):
        md_text = generate_markdown_report(report)
        return PlainTextResponse(
            content=md_text,
            media_type="text/markdown",
            headers={
                "Content-Disposition": f"attachment; filename=GitGuard_{report.github_username}_{scan_id}.md"
            }
        )

    return JSONResponse(
        content=report.model_dump(),
        headers={
            "Content-Disposition": f"attachment; filename=GitGuard_{report.github_username}_{scan_id}.json"
        }
    )


# -----------------------------------------------------------------------------
# New APIs: AI Judge Verdict, Compare Repos, Settings
# -----------------------------------------------------------------------------
@app.post("/api/ai/verdict", response_model=AIJudgeVerdict, tags=["AI Judge"])
async def get_ai_judge_verdict(req: AIJudgeRequest):
    """
    Generate an executive buildathon judge verdict and tailored interview questions
    using Google Gemini AI (with intelligent fallback if API key is not present).
    """
    verdict = await evaluate_match_with_gemini(
        submitted_title=req.submitted_title,
        submitted_desc=req.submitted_description,
        repo_name=req.repo_name,
        repo_desc=req.repo_description or "",
        readme_preview=req.readme_preview,
        score=req.overall_score,
        matched_tech=req.matched_technologies,
        matched_features=req.matched_features,
        timeline_flag=req.timeline_flag,
        timeline_explanation=req.timeline_explanation,
        api_key_override=req.gemini_api_key,
    )
    return verdict


def _parse_repo_target(target: str) -> tuple[str, str]:
    """Parse 'owner/repo' from url or string."""
    cleaned = target.strip().rstrip("/")
    if "github.com/" in cleaned:
        cleaned = cleaned.split("github.com/")[-1]
    parts = cleaned.split("/")
    if len(parts) >= 2:
        return parts[0], parts[1]
    raise ValueError(f"Invalid repository format '{target}'. Use 'owner/repo' or GitHub URL.")


@app.post("/api/compare-repos", response_model=CompareReposResponse, tags=["Repository Comparison"])
async def compare_two_repositories(req: CompareReposRequest):
    """
    Directly compare any two GitHub repositories side-by-side using multi-dimensional analysis.
    """
    try:
        owner1, repo1 = _parse_repo_target(req.repo1_url_or_name)
        owner2, repo2 = _parse_repo_target(req.repo2_url_or_name)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    client = GitHubClient(token=req.github_token)

    # Fetch READMEs and metadata for both
    readme1 = await client.fetch_repo_readme(owner1, repo1)
    langs1 = await client.fetch_repo_languages(owner1, repo1)
    files1 = await client.fetch_repo_tree_sample(owner1, repo1)

    readme2 = await client.fetch_repo_readme(owner2, repo2)
    langs2 = await client.fetch_repo_languages(owner2, repo2)
    files2 = await client.fetch_repo_tree_sample(owner2, repo2)

    # Build summary for repo2
    repo2_summary = RepositorySummary(
        name=f"{owner2}/{repo2}",
        full_name=f"{owner2}/{repo2}",
        html_url=f"https://github.com/{owner2}/{repo2}",
        description="",
        created_at=datetime.utcnow().isoformat() + "Z",
        updated_at=datetime.utcnow().isoformat() + "Z",
        stars_count=0,
        forks_count=0,
        primary_language=list(langs2.keys())[0] if langs2 else None,
        languages=langs2,
        has_readme=bool(readme2),
        readme_preview=readme2[:2000] if readme2 else None,
        topics=[],
        is_fork=False,
        file_count=len(files2),
        sample_files=files2,
    )

    # Compare repo1 against repo2
    title1 = f"{owner1}/{repo1}"
    desc1 = readme1 or f"Repository {owner1}/{repo1} using {', '.join(langs1.keys())}"
    res = engine.analyze_repository(title1, desc1, repo2_summary)

    return CompareReposResponse(
        repo1_name=f"{owner1}/{repo1}",
        repo2_name=f"{owner2}/{repo2}",
        similarity_score=res.overall_score,
        semantic_similarity=res.breakdown.semantic_similarity,
        tech_overlap=res.breakdown.tech_overlap,
        feature_overlap=res.breakdown.feature_overlap,
        matched_technologies=res.breakdown.matched_technologies,
        matched_features=res.breakdown.matched_features,
        verdict=res.risk_level,
        summary=res.evidence_summary,
    )


@app.get("/api/settings", response_model=SettingsResponse, tags=["Settings"])
async def get_settings():
    """Retrieve API status, rate limit status, and configured keys."""
    client = GitHubClient()
    return SettingsResponse(
        github_token_configured=bool(settings.GITHUB_TOKEN),
        gemini_api_key_configured=bool(settings.GEMINI_API_KEY),
        gemini_model=settings.GEMINI_MODEL,
        rate_limit_remaining=client.last_rate_limit.get("remaining", 60),
        rate_limit_limit=client.last_rate_limit.get("limit", 60),
        use_transformers=settings.USE_TRANSFORMERS,
        weights={
            "semantic": settings.WEIGHT_SEMANTIC,
            "tech_overlap": settings.WEIGHT_TECH_OVERLAP,
            "feature_overlap": settings.WEIGHT_FEATURE_OVERLAP,
            "code_structure": settings.WEIGHT_CODE_STRUCTURE,
        },
    )


@app.post("/api/settings", response_model=SettingsResponse, tags=["Settings"])
async def update_settings(req: SettingsUpdateRequest):
    """Update runtime API keys for GitHub and Google Gemini."""
    if req.github_token is not None:
        settings.GITHUB_TOKEN = req.github_token.strip()
    if req.gemini_api_key is not None:
        settings.GEMINI_API_KEY = req.gemini_api_key.strip()

    client = GitHubClient()
    return SettingsResponse(
        github_token_configured=bool(settings.GITHUB_TOKEN),
        gemini_api_key_configured=bool(settings.GEMINI_API_KEY),
        gemini_model=settings.GEMINI_MODEL,
        rate_limit_remaining=client.last_rate_limit.get("remaining", 5000 if settings.GITHUB_TOKEN else 60),
        rate_limit_limit=client.last_rate_limit.get("limit", 5000 if settings.GITHUB_TOKEN else 60),
        use_transformers=settings.USE_TRANSFORMERS,
        weights={
            "semantic": settings.WEIGHT_SEMANTIC,
            "tech_overlap": settings.WEIGHT_TECH_OVERLAP,
            "feature_overlap": settings.WEIGHT_FEATURE_OVERLAP,
            "code_structure": settings.WEIGHT_CODE_STRUCTURE,
        },
    )

