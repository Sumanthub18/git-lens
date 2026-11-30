"""
Unit tests for GitGuard similarity engine and models.
"""

import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.models import RepositorySummary
from app.similarity_engine import engine, compute_semantic_similarity, compute_tf_idf_similarity


def test_similarity_high_overlap():
    ref_title = "MediChain: Patient Medical Records on Ethereum"
    ref_desc = "Decentralized patient medical record storage using Solidity, IPFS, and Ethereum smart contracts with doctor permissions."

    repo = RepositorySummary(
        name="eth-health-records",
        full_name="testuser/eth-health-records",
        html_url="https://github.com/testuser/eth-health-records",
        description="Patient health records decentralized storage with Solidity and IPFS.",
        created_at="2025-06-01T12:00:00Z",
        updated_at="2026-01-01T12:00:00Z",
        pushed_at="2026-01-01T12:00:00Z",
        stars_count=10,
        forks_count=2,
        primary_language="Solidity",
        languages={"Solidity": 25000, "TypeScript": 15000},
        has_readme=True,
        readme_preview="# Eth Health Records\nPatient medical records on Ethereum using Solidity and IPFS.",
        topics=["ethereum", "solidity", "healthcare", "ipfs"],
        is_fork=False,
        file_count=5,
        sample_files=["contracts/HealthRecords.sol", "test/HealthRecords.test.ts"]
    )

    res = engine.analyze_repository(ref_title, ref_desc, repo)
    print(f"High Overlap Score: {res.overall_score}% | Risk: {res.risk_level}")
    assert res.overall_score >= 60.0
    assert res.risk_level in ("HIGH", "CRITICAL")
    assert "solidity" in res.breakdown.matched_technologies
    assert len(res.flag_reasons) > 0


def test_similarity_low_overlap():
    ref_title = "MediChain: Patient Medical Records on Ethereum"
    ref_desc = "Decentralized patient medical record storage using Solidity, IPFS, and Ethereum smart contracts with doctor permissions."

    repo = RepositorySummary(
        name="weather-forecast-app",
        full_name="testuser/weather-forecast-app",
        html_url="https://github.com/testuser/weather-forecast-app",
        description="Simple weather application using OpenWeatherMap API and Vue.js.",
        created_at="2026-01-01T12:00:00Z",
        updated_at="2026-02-01T12:00:00Z",
        pushed_at="2026-02-01T12:00:00Z",
        stars_count=2,
        forks_count=0,
        primary_language="JavaScript",
        languages={"JavaScript": 12000, "HTML": 3000},
        has_readme=True,
        readme_preview="# Weather App\nDisplays current temperatures.",
        topics=["weather", "vue"],
        is_fork=False,
        file_count=3,
        sample_files=["src/App.vue"]
    )

    res = engine.analyze_repository(ref_title, ref_desc, repo)
    print(f"Low Overlap Score: {res.overall_score}% | Risk: {res.risk_level}")
    assert res.overall_score < 30.0
    assert res.risk_level == "LOW"


if __name__ == "__main__":
    test_similarity_high_overlap()
    test_similarity_low_overlap()
    print(" All similarity engine tests passed!")
