"""
GitGuard AI Judge Assistant

Integrates with Google Gemini API to analyze project similarity evidence
and produce actionable executive verdicts and interview questions for buildathon judges.
"""

import os
import json
import logging
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field

from app.config import settings

logger = logging.getLogger("gitguard.ai_judge")


class AIJudgeVerdict(BaseModel):
    verdict_level: str = Field(..., description="ORIGINAL | MODERATE_REUSE | HIGH_REUSE | CRITICAL_DUPLICATE")
    confidence: float = Field(..., ge=0.0, le=1.0)
    summary: str = Field(..., description="Executive summary for the judging committee")
    key_similarities: List[str] = Field(default_factory=list)
    key_differences: List[str] = Field(default_factory=list)
    suggested_interview_questions: List[str] = Field(default_factory=list)
    organizer_recommendation: str = Field(..., description="APPROVE | INTERVIEW_REQUIRED | CODE_AUDIT_REQUIRED")


def _get_fallback_verdict(
    submitted_title: str,
    submitted_desc: str,
    repo_name: str,
    repo_desc: str,
    score: float,
    matched_tech: List[str],
    matched_features: List[str],
    timeline_flag: bool,
) -> AIJudgeVerdict:
    """Intelligent rule-based fallback when Gemini API key is not configured."""
    tech_str = ", ".join(matched_tech) if matched_tech else "standard tooling"
    feat_str = ", ".join(matched_features) if matched_features else "general architecture"

    if score >= 75.0:
        verdict = "CRITICAL_DUPLICATE"
        confidence = 0.90
        summary = (
            f"High probability of recycled codebase. The submitted project '{submitted_title}' mirrors "
            f"pre-existing repository '{repo_name}' across core architecture, feature set, and {tech_str} stack."
        )
        recommendation = "CODE_AUDIT_REQUIRED"
        questions = [
            f"Can you walk the committee through the exact commits made during the hackathon period vs your earlier '{repo_name}' repo?",
            "What specific smart contracts or backend controllers were written net-new for this submission?",
            "Did your team import external repository modules, and if so, was this disclosed in your submission form?",
            "What architectural problems did you solve during this event that weren't already solved in your prior repository?"
        ]
        diffs = ["New marketing presentation / demo slides", "Potential minor UI refactorings"]
        sims = [f"Identical functional scope: {feat_str}", f"Direct technology overlap: {tech_str}", f"Shared repository domain"]

    elif score >= 50.0:
        verdict = "HIGH_REUSE"
        confidence = 0.82
        summary = (
            f"Substantial overlap detected between '{submitted_title}' and '{repo_name}'. "
            f"While the submission may introduce new frontend screens or extensions, core business logic "
            f"appears heavily inherited from prior work."
        )
        recommendation = "INTERVIEW_REQUIRED"
        questions = [
            f"We noticed you previously built '{repo_name}'. How does this buildathon project differ in scope and architecture?",
            "Which specific libraries or components were imported vs coded from scratch over the hackathon weekend?",
            "What was the most challenging technical blocker your team solved during the event?"
        ]
        diffs = ["Extended feature scope", "Different API endpoints or updated dependencies"]
        sims = [f"Common technology stack ({tech_str})", f"Shared functional capabilities ({feat_str})"]

    elif score >= 32.0:
        verdict = "MODERATE_REUSE"
        confidence = 0.75
        summary = (
            f"Moderate thematic and technical similarity between '{submitted_title}' and '{repo_name}'. "
            f"This often represents common boilerplate, standard design patterns, or developer domain familiarity."
        )
        recommendation = "APPROVE"
        questions = [
            f"You have experience with {tech_str} in '{repo_name}'. How did that background help you build your new submission?",
            "Which parts of this buildathon project are you most proud of completing in the time limit?"
        ]
        diffs = ["Distinct problem domain application", "Net-new user flows and integration logic"]
        sims = [f"Shared developer ecosystem: {tech_str}"]

    else:
        verdict = "ORIGINAL"
        confidence = 0.95
        summary = (
            f"The submission '{submitted_title}' appears novel relative to '{repo_name}'. "
            "No substantial code, feature, or structural reuse detected."
        )
        recommendation = "APPROVE"
        questions = [
            "What inspired this project architecture?",
            "What are your next development steps post-buildathon?"
        ]
        diffs = ["Completely novel application and business logic", "Different functional target"]
        sims = ["Minimal generic technology keywords only"]

    return AIJudgeVerdict(
        verdict_level=verdict,
        confidence=confidence,
        summary=summary,
        key_similarities=sims,
        key_differences=diffs,
        suggested_interview_questions=questions,
        organizer_recommendation=recommendation,
    )


async def evaluate_match_with_gemini(
    submitted_title: str,
    submitted_desc: str,
    repo_name: str,
    repo_desc: str,
    readme_preview: Optional[str],
    score: float,
    matched_tech: List[str],
    matched_features: List[str],
    timeline_flag: bool,
    timeline_explanation: Optional[str],
    api_key_override: Optional[str] = None,
) -> AIJudgeVerdict:
    """
    Calls Google Gemini API to generate an authoritative buildathon judge verdict.
    Falls back gracefully to intelligent deterministic engine if API key is not present.
    """
    key = api_key_override or settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")

    if not key:
        logger.info("No GEMINI_API_KEY configured. Returning deterministic AI judge evaluation.")
        return _get_fallback_verdict(
            submitted_title, submitted_desc, repo_name, repo_desc, score,
            matched_tech, matched_features, timeline_flag
        )

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=key)

        prompt = f"""
You are the Chief Technical Judge at a prestigious software buildathon/hackathon.
Analyze the following submission to determine whether the participant built this net-new during the event, or reused/recycled a pre-existing GitHub repository.

SUBMITTED BUILDATHON PROJECT:
- Title: {submitted_title}
- Description: {submitted_desc}

EXISTING GITHUB REPOSITORY IN PARTICIPANT'S ACCOUNT:
- Repo Name: {repo_name}
- Repo Description: {repo_desc}
- README Snippet: {readme_preview[:2000] if readme_preview else "None"}
- Matched Technologies: {', '.join(matched_tech)}
- Matched Features: {', '.join(matched_features)}
- Algorithmic Similarity Index: {score}%
- Timeline Alert: {timeline_explanation or "None"}

Provide an evidence-based executive judgment in pure JSON matching this exact schema:
{{
  "verdict_level": "ORIGINAL" | "MODERATE_REUSE" | "HIGH_REUSE" | "CRITICAL_DUPLICATE",
  "confidence": 0.85,
  "summary": "2-3 sentences summarizing the degree of overlap and technical evidence for organizers.",
  "key_similarities": ["bullet 1", "bullet 2"],
  "key_differences": ["bullet 1", "bullet 2"],
  "suggested_interview_questions": [
    "Question 1 testing whether participant wrote the code during the event",
    "Question 2 focusing on architectural differences",
    "Question 3 targeting commit timeline"
  ],
  "organizer_recommendation": "APPROVE" | "INTERVIEW_REQUIRED" | "CODE_AUDIT_REQUIRED"
}}
"""

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.2,
                response_mime_type="application/json",
            )
        )

        resp_text = response.text.strip()
        data = json.loads(resp_text)
        return AIJudgeVerdict(**data)

    except Exception as e:
        logger.error(f"Error calling Gemini AI judge: {e}")
        return _get_fallback_verdict(
            submitted_title, submitted_desc, repo_name, repo_desc, score,
            matched_tech, matched_features, timeline_flag
        )
