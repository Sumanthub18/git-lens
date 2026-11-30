"""
GitGuard Report Generator

Exports analysis reports in multiple organizer-friendly formats:
- Markdown (.md)
- Printable HTML (.html)
- Raw JSON (.json)
"""

from typing import Dict, Any
from app.models import AnalysisReport


def generate_markdown_report(report: AnalysisReport) -> str:
    """Generates a professional Markdown audit report."""
    submitted = report.submitted_project
    ov = report.overview

    md = []
    md.append(f"# GitGuard Analysis Report: {submitted.get('title', 'Buildathon Project')}")
    md.append(f"**Scan ID:** `{report.scan_id}` | **Date:** {report.timestamp} | **Mode:** {'Demo' if report.is_demo else 'Live GitHub Scan'}")
    md.append(f"**Participant GitHub Username:** [{report.github_username}](https://github.com/{report.github_username})")
    md.append("")
    md.append("---")
    md.append("")
    md.append("## 1. Executive Summary")
    md.append(f"- **Total Repositories Scanned:** {ov.total_repos_scanned}")
    md.append(f"- **Potential Pre-existing Matches Found:** {ov.potential_matches_count}")
    md.append(f"- **Highest Similarity Score:** **{ov.highest_similarity_score}%**")
    md.append(f"- **Average Similarity Score:** {ov.average_similarity_score}%")
    md.append(f"- **Risk Assessment:** {ov.risk_summary}")
    md.append(f"- **Primary Languages in Portfolio:** {', '.join(ov.primary_languages_found) if ov.primary_languages_found else 'N/A'}")
    md.append("")
    md.append("### Submitted Project Reference")
    md.append(f"> **Title:** {submitted.get('title')}\n>")
    md.append(f"> **Description:** {submitted.get('description')}")
    md.append("")
    md.append("---")
    md.append("")
    md.append("## 2. Ranked Potential Matches")
    md.append("")

    if not report.ranked_matches:
        md.append("No repositories in the participant's account exhibited significant similarity to the submitted idea.")
    else:
        for i, match in enumerate(report.ranked_matches, 1):
            repo = match.repository
            b = match.breakdown
            md.append(f"### {i}. [{repo.name}]({repo.html_url}) — Match Score: {match.overall_score}% ({match.risk_level} RISK)")
            md.append(f"- **Repository URL:** {repo.html_url}")
            md.append(f"- **Created At:** {repo.created_at[:10]} | **Last Pushed:** {repo.pushed_at[:10] if repo.pushed_at else 'N/A'}")
            md.append(f"- **Stars:** ⭐ {repo.stars_count} | **Forks:** 🍴 {repo.forks_count} | **Primary Language:** {repo.primary_language}")
            md.append(f"- **Description:** {repo.description or 'No description provided.'}")
            md.append("")
            md.append("#### Dimension Breakdown")
            md.append(f"| Dimension | Score | Weight | Weighted Value |")
            md.append(f"| :--- | :---: | :---: | :---: |")
            md.append(f"| Semantic Text Alignment | {int(b.semantic_similarity * 100)}% | 35% | {round(b.semantic_similarity * 35, 1)}% |")
            md.append(f"| Technology Stack Overlap | {int(b.tech_overlap * 100)}% | 25% | {round(b.tech_overlap * 25, 1)}% |")
            md.append(f"| Feature & Functional Overlap | {int(b.feature_overlap * 100)}% | 25% | {round(b.feature_overlap * 25, 1)}% |")
            md.append(f"| Code & File Tree Architecture | {int(b.code_structure_similarity * 100)}% | 15% | {round(b.code_structure_similarity * 15, 1)}% |")
            md.append(f"| **Combined Overall Match** | **{match.overall_score}%** | **100%** | **{match.overall_score}%** |")
            md.append("")
            if b.matched_technologies:
                md.append(f"**Matched Technologies:** `{', '.join(b.matched_technologies)}`")
            if b.matched_features:
                md.append(f"**Matched Capabilities:** `{', '.join(b.matched_features)}`")
            if b.matched_keywords:
                md.append(f"**Key Matching Terms:** {', '.join(b.matched_keywords[:10])}")
            md.append("")
            md.append("#### Evidence & Reasons for Flagging")
            for reason in match.flag_reasons:
                md.append(f"- ⚠️ {reason}")
            if match.timeline_explanation:
                md.append(f"- 🕒 **Timeline Alert:** {match.timeline_explanation}")
            md.append("")
            md.append(f"> **Evidence Summary:** {match.evidence_summary}")
            md.append("")
            md.append("---")
            md.append("")

    md.append("## 3. Reviewer Disclaimer")
    md.append(f"*{report.disclaimer}*")
    return "\n".join(md)
