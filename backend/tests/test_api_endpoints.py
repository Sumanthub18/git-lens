"""
Comprehensive API integration tests using FastAPI TestClient.
"""

import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert "weights" in data
    print(" [PASS] GET /health")


def test_get_demo_scenarios():
    res = client.get("/api/demo-scenarios")
    assert res.status_code == 200
    scenarios = res.json()
    assert len(scenarios) == 3
    assert scenarios[0]["id"] == "scenario_medichain"
    print(" [PASS] GET /api/demo-scenarios (3 scenarios found)")


def test_get_single_demo_scenario():
    res = client.get("/api/demo-scenarios/scenario_medichain")
    assert res.status_code == 200
    data = res.json()
    assert data["id"] == "scenario_medichain"
    assert data["report"]["overview"]["highest_similarity_score"] > 80
    print(" [PASS] GET /api/demo-scenarios/scenario_medichain")


def test_analyze_demo_scenario():
    payload = {
        "github_username": "alex-developer-web3",
        "project_title": "MediChain: Patient Medical Records on Ethereum",
        "project_description": "Decentralized patient medical record storage using Solidity, IPFS, and Ethereum smart contracts with doctor permissions.",
        "demo_scenario_id": "scenario_medichain"
    }
    res = client.post("/api/analyze", json=payload)
    assert res.status_code == 200
    report = res.json()
    assert report["scan_id"] == "scan_demo_medichain_01"
    assert len(report["ranked_matches"]) == 3
    assert report["ranked_matches"][0]["repository"]["name"] == "eth-health-vault"
    assert report["ranked_matches"][0]["risk_level"] == "CRITICAL"
    print(" [PASS] POST /api/analyze (demo mode shortcut)")


def test_get_report_and_download():
    # Fetch report by scan_id
    res = client.get("/api/reports/scan_demo_medichain_01")
    assert res.status_code == 200
    report = res.json()
    assert report["scan_id"] == "scan_demo_medichain_01"
    print(" [PASS] GET /api/reports/{scan_id}")

    # Download markdown
    res_md = client.get("/api/reports/scan_demo_medichain_01/download?format=markdown")
    assert res_md.status_code == 200
    assert "text/markdown" in res_md.headers.get("content-type", "")
    assert "# GitGuard Analysis Report" in res_md.text
    print(" [PASS] GET /api/reports/{scan_id}/download?format=markdown")

    # Download JSON
    res_json = client.get("/api/reports/scan_demo_medichain_01/download?format=json")
    assert res_json.status_code == 200
    assert "application/json" in res_json.headers.get("content-type", "")
    assert res_json.json()["scan_id"] == "scan_demo_medichain_01"
    print(" [PASS] GET /api/reports/{scan_id}/download?format=json")


def test_validate_user_not_found():
    res = client.post("/api/validate-user", json={"username": "gitguard-test-404x"})
    assert res.status_code == 200
    data = res.json()
    assert data["exists"] is False
    print(" [PASS] POST /api/validate-user (non-existent user handling)")


def test_ai_judge_verdict():
    payload = {
        "submitted_title": "MediChain: Patient Health Records on Ethereum",
        "submitted_description": "Decentralized patient medical records with Solidity smart contracts and IPFS.",
        "repo_name": "eth-health-vault",
        "repo_description": "Medical records vault on Ethereum using Solidity and IPFS.",
        "readme_preview": "# Eth Health Vault\nDecentralized patient medical record storage on Ethereum.",
        "overall_score": 86.4,
        "matched_technologies": ["solidity", "ethereum", "ipfs"],
        "matched_features": ["authentication", "storage", "decentralized"],
        "timeline_flag": True,
        "timeline_explanation": "Repository created 14.5 months before submission date."
    }
    res = client.post("/api/ai/verdict", json=payload)
    assert res.status_code == 200
    verdict = res.json()
    assert verdict["verdict_level"] in ("CRITICAL_DUPLICATE", "HIGH_REUSE")
    assert len(verdict["suggested_interview_questions"]) >= 2
    assert "organizer_recommendation" in verdict
    print(f" [PASS] POST /api/ai/verdict ({verdict['verdict_level']} - {len(verdict['suggested_interview_questions'])} questions generated)")


def test_settings_api():
    # GET settings
    res = client.get("/api/settings")
    assert res.status_code == 200
    data = res.json()
    assert "rate_limit_remaining" in data
    assert "weights" in data
    print(" [PASS] GET /api/settings")

    # POST update settings
    res_up = client.post("/api/settings", json={"github_token": "test_token_123"})
    assert res_up.status_code == 200
    assert res_up.json()["github_token_configured"] is True
    print(" [PASS] POST /api/settings")


if __name__ == "__main__":
    print("=" * 60)
    print("🚀 Running GitGuard Backend API Integration Tests")
    print("=" * 60)
    test_health()
    test_get_demo_scenarios()
    test_get_single_demo_scenario()
    test_analyze_demo_scenario()
    test_get_report_and_download()
    test_validate_user_not_found()
    test_ai_judge_verdict()
    test_settings_api()
    print("=" * 60)
    print(" All API Integration Tests Passed (100%)!")
    print("=" * 60)
