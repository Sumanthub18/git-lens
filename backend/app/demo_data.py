"""
GitGuard Demo Scenarios & Sample Data

Pre-packaged realistic buildathon submission scenarios to demonstrate
similarity scoring, evidence generation, risk badges, and downloadable reports.
"""

from typing import List, Dict, Any
from app.models import (
    AnalysisReport,
    AnalysisOverview,
    RepoMatchResult,
    RepositorySummary,
    ScoreBreakdown,
    DemoScenario,
)

DEMO_SCENARIOS: List[DemoScenario] = [
    DemoScenario(
        id="scenario_medichain",
        title="MediChain: Decentralized Patient Health Records on Ethereum",
        description=(
            "A decentralized healthcare record management system built using Ethereum smart contracts, "
            "Solidity, IPFS, and React. MediChain allows patients to grant and revoke access to their medical "
            "history to hospitals and doctors using cryptographic access control, ERC-721 patient NFTs, and "
            "zero-knowledge identity verification."
        ),
        github_username="alex-developer-web3",
        category="Web3 & Healthcare",
        report=AnalysisReport(
            scan_id="scan_demo_medichain_01",
            timestamp="2026-11-30T10:15:00Z",
            github_username="alex-developer-web3",
            user_profile={
                "username": "alex-developer-web3",
                "name": "Alex Vance",
                "avatar_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
                "bio": "Full-stack smart contract engineer | Ethereum & React",
                "public_repos_count": 18,
                "html_url": "https://github.com/alex-developer-web3",
                "company": "Decentralized Labs",
                "location": "San Francisco, CA",
            },
            submitted_project={
                "title": "MediChain: Decentralized Patient Health Records on Ethereum",
                "description": (
                    "A decentralized healthcare record management system built using Ethereum smart contracts, "
                    "Solidity, IPFS, and React. MediChain allows patients to grant and revoke access to their medical "
                    "history to hospitals and doctors using cryptographic access control, ERC-721 patient NFTs, and "
                    "zero-knowledge identity verification."
                )
            },
            overview=AnalysisOverview(
                total_repos_scanned=18,
                potential_matches_count=3,
                highest_similarity_score=86.4,
                average_similarity_score=28.5,
                risk_summary="High Risk: Participant has a pre-existing repository with near-identical smart contracts and frontend architecture created 14 months ago.",
                primary_languages_found=["Solidity", "TypeScript", "JavaScript", "Python"],
                rate_limit_status={"limit": 5000, "remaining": 4982, "reset": 1733000000},
            ),
            is_demo=True,
            ranked_matches=[
                RepoMatchResult(
                    repository=RepositorySummary(
                        name="eth-health-vault",
                        full_name="alex-developer-web3/eth-health-vault",
                        html_url="https://github.com/alex-developer-web3/eth-health-vault",
                        description="Decentralized medical records vault using Solidity smart contracts and IPFS storage for patient privacy.",
                        created_at="2025-09-12T14:20:00Z",
                        updated_at="2026-05-18T09:12:00Z",
                        pushed_at="2026-05-18T09:12:00Z",
                        stars_count=42,
                        forks_count=9,
                        primary_language="Solidity",
                        languages={"Solidity": 48200, "TypeScript": 32100, "JavaScript": 11000},
                        has_readme=True,
                        readme_preview=(
                            "# EthHealthVault\n\nDecentralized patient medical record management on Ethereum with IPFS.\n"
                            "### Features\n- Patient access control and doctor permissions\n- IPFS encrypted storage\n"
                            "- Smart contracts deployed with Hardhat\n- React frontend with Wagmi/Ethers\n"
                        ),
                        topics=["ethereum", "solidity", "healthcare", "ipfs", "web3", "hardhat"],
                        is_fork=False,
                        file_count=28,
                        sample_files=[
                            "contracts/HealthRecordRegistry.sol",
                            "contracts/AccessControl.sol",
                            "frontend/src/components/PatientDashboard.tsx",
                            "frontend/src/hooks/useIPFS.ts",
                            "hardhat.config.ts"
                        ]
                    ),
                    overall_score=86.4,
                    risk_level="CRITICAL",
                    breakdown=ScoreBreakdown(
                        semantic_similarity=0.88,
                        tech_overlap=0.92,
                        feature_overlap=0.85,
                        code_structure_similarity=0.78,
                        matched_keywords=["decentralized", "health", "records", "ethereum", "solidity", "ipfs", "react", "patient", "access", "doctor", "storage"],
                        matched_technologies=["solidity", "ethereum", "web3", "ipfs", "react", "hardhat", "ethers"],
                        matched_features=["authentication", "authorization", "storage", "decentralized", "dashboard"],
                        missing_data_notes=[],
                    ),
                    evidence_summary="Extremely high semantic similarity (88%) and technology alignment (92%). The repository 'eth-health-vault' contains the identical functional domain (decentralized medical records with patient-doctor permissions on Ethereum and IPFS).",
                    flag_reasons=[
                        "Near-identical core architecture and feature set to an earlier existing project.",
                        "Repository name 'eth-health-vault' directly targets the submitted problem statement.",
                        "Overlapping technology stack: solidity, ethereum, web3, ipfs, react, hardhat.",
                        "Pre-existing repository created 14.5 months before submission date.",
                    ],
                    timeline_flag=True,
                    timeline_explanation="Repository created on 2025-09-12 (~14.5 months before the buildathon). Strong indicator of pre-existing development requiring organizer verification.",
                ),
                RepoMatchResult(
                    repository=RepositorySummary(
                        name="solidity-rbac-template",
                        full_name="alex-developer-web3/solidity-rbac-template",
                        html_url="https://github.com/alex-developer-web3/solidity-rbac-template",
                        description="Role-based access control template for EVM smart contracts.",
                        created_at="2025-11-04T10:00:00Z",
                        updated_at="2026-01-20T11:00:00Z",
                        pushed_at="2026-01-20T11:00:00Z",
                        stars_count=15,
                        forks_count=3,
                        primary_language="Solidity",
                        languages={"Solidity": 18000},
                        has_readme=True,
                        readme_preview="# Solidity RBAC\nReusable roles library for EVM contracts.",
                        topics=["solidity", "rbac", "security"],
                        is_fork=False,
                        file_count=8,
                        sample_files=["contracts/RoleManager.sol", "test/RoleManager.test.ts"]
                    ),
                    overall_score=44.2,
                    risk_level="MODERATE",
                    breakdown=ScoreBreakdown(
                        semantic_similarity=0.42,
                        tech_overlap=0.60,
                        feature_overlap=0.45,
                        code_structure_similarity=0.30,
                        matched_keywords=["solidity", "access", "control", "contracts"],
                        matched_technologies=["solidity", "ethereum"],
                        matched_features=["authorization", "rbac"],
                        missing_data_notes=[],
                    ),
                    evidence_summary="Moderate match (44.2%). Shares utility smart contracts for role-based permissions, but is a generic library rather than an end-to-end medical application.",
                    flag_reasons=[
                        "Shares utility smart contracts and authorization patterns.",
                        "Overlapping technology: solidity, ethereum.",
                    ],
                    timeline_flag=False,
                    timeline_explanation=None,
                ),
                RepoMatchResult(
                    repository=RepositorySummary(
                        name="react-ipfs-uploader",
                        full_name="alex-developer-web3/react-ipfs-uploader",
                        html_url="https://github.com/alex-developer-web3/react-ipfs-uploader",
                        description="Lightweight React hook and component for Pinata IPFS file uploads.",
                        created_at="2026-02-15T08:30:00Z",
                        updated_at="2026-04-10T16:00:00Z",
                        pushed_at="2026-04-10T16:00:00Z",
                        stars_count=8,
                        forks_count=1,
                        primary_language="TypeScript",
                        languages={"TypeScript": 14000, "CSS": 2000},
                        has_readme=True,
                        readme_preview="# React IPFS Uploader\nSimple Pinata client for React.",
                        topics=["react", "ipfs", "pinata"],
                        is_fork=False,
                        file_count=12,
                        sample_files=["src/useIPFS.ts", "src/Uploader.tsx"]
                    ),
                    overall_score=36.8,
                    risk_level="MODERATE",
                    breakdown=ScoreBreakdown(
                        semantic_similarity=0.32,
                        tech_overlap=0.55,
                        feature_overlap=0.35,
                        code_structure_similarity=0.25,
                        matched_keywords=["react", "ipfs", "uploader"],
                        matched_technologies=["react", "ipfs"],
                        matched_features=["file-upload", "storage"],
                        missing_data_notes=[],
                    ),
                    evidence_summary="Moderate match (36.8%). Contains reusable IPFS file-handling logic used in the decentralized storage flow.",
                    flag_reasons=["Component library overlap: React and IPFS."],
                    timeline_flag=False,
                    timeline_explanation=None,
                )
            ]
        )
    ),
    DemoScenario(
        id="scenario_ecotrack",
        title="EcoTrack: AI-Powered Supply Chain Carbon Emission Calculator",
        description=(
            "An enterprise sustainability SaaS platform using Python, FastAPI, React, and Scikit-learn "
            "to calculate Scope 1, 2, and 3 emissions from freight logistics and warehouse operations. "
            "Features automated emissions reporting, ESG compliance audits, and route optimization suggestions."
        ),
        github_username="sarah-data-ai",
        category="AI & CleanTech",
        report=AnalysisReport(
            scan_id="scan_demo_ecotrack_02",
            timestamp="2026-11-30T11:00:00Z",
            github_username="sarah-data-ai",
            user_profile={
                "username": "sarah-data-ai",
                "name": "Sarah Chen",
                "avatar_url": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
                "bio": "Data Scientist | ClimateTech & Machine Learning",
                "public_repos_count": 12,
                "html_url": "https://github.com/sarah-data-ai",
                "company": "GreenTech Innovations",
                "location": "Boston, MA",
            },
            submitted_project={
                "title": "EcoTrack: AI-Powered Supply Chain Carbon Emission Calculator",
                "description": (
                    "An enterprise sustainability SaaS platform using Python, FastAPI, React, and Scikit-learn "
                    "to calculate Scope 1, 2, and 3 emissions from freight logistics and warehouse operations. "
                    "Features automated emissions reporting, ESG compliance audits, and route optimization suggestions."
                )
            },
            overview=AnalysisOverview(
                total_repos_scanned=12,
                potential_matches_count=2,
                highest_similarity_score=52.8,
                average_similarity_score=21.4,
                risk_summary="Moderate Risk: Participant has an earlier prototype CLI tool for carbon computation, but the submitted project extends this with full SaaS architecture and ESG compliance.",
                primary_languages_found=["Python", "Jupyter Notebook", "TypeScript"],
                rate_limit_status={"limit": 5000, "remaining": 4975, "reset": 1733000000},
            ),
            is_demo=True,
            ranked_matches=[
                RepoMatchResult(
                    repository=RepositorySummary(
                        name="carbon-footprint-cli",
                        full_name="sarah-data-ai/carbon-footprint-cli",
                        html_url="https://github.com/sarah-data-ai/carbon-footprint-cli",
                        description="Python command line utility to compute vehicle freight carbon emission factors from DEFRA tables.",
                        created_at="2026-01-10T12:00:00Z",
                        updated_at="2026-03-05T14:30:00Z",
                        pushed_at="2026-03-05T14:30:00Z",
                        stars_count=19,
                        forks_count=4,
                        primary_language="Python",
                        languages={"Python": 26000},
                        has_readme=True,
                        readme_preview="# Carbon Footprint CLI\nCommand-line tool for computing emissions.",
                        topics=["python", "carbon", "emissions", "climate", "sustainability"],
                        is_fork=False,
                        file_count=9,
                        sample_files=["calc/emissions.py", "calc/factors.py", "cli.py"]
                    ),
                    overall_score=52.8,
                    risk_level="MODERATE",
                    breakdown=ScoreBreakdown(
                        semantic_similarity=0.58,
                        tech_overlap=0.48,
                        feature_overlap=0.52,
                        code_structure_similarity=0.50,
                        matched_keywords=["carbon", "emission", "calculator", "freight", "python", "sustainability"],
                        matched_technologies=["python", "scikit-learn"],
                        matched_features=["analytics", "reporting"],
                        missing_data_notes=[],
                    ),
                    evidence_summary="Moderate match (52.8%). The calculation algorithms and carbon factors in 'carbon-footprint-cli' overlap with the proposed EcoTrack engine, though EcoTrack introduces a FastAPI/React SaaS layer.",
                    flag_reasons=[
                        "Overlapping domain algorithms: freight carbon emissions.",
                        "Shared language and calculation dependencies.",
                        "Warrants human review to verify whether core code was significantly rewritten or reused."
                    ],
                    timeline_flag=False,
                    timeline_explanation=None,
                )
            ]
        )
    ),
    DemoScenario(
        id="scenario_novel",
        title="BioSynthetica: Generative Protein Folding via Graph Neural Networks",
        description=(
            "A novel research pipeline using PyTorch Geometric and ESM-2 language models to predict "
            "synthetic enzyme stability. Designed specifically for the SynBio Buildathon 2026, featuring "
            "PDB visualization with Mol* and binding affinity prediction."
        ),
        github_username="david-computational-bio",
        category="Biotech & Deep Learning",
        report=AnalysisReport(
            scan_id="scan_demo_novel_03",
            timestamp="2026-11-30T11:45:00Z",
            github_username="david-computational-bio",
            user_profile={
                "username": "david-computational-bio",
                "name": "Dr. David Miller",
                "avatar_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
                "bio": "Biophysics PhD student | Machine Learning for Structural Biology",
                "public_repos_count": 8,
                "html_url": "https://github.com/david-computational-bio",
                "location": "Cambridge, UK",
            },
            submitted_project={
                "title": "BioSynthetica: Generative Protein Folding via Graph Neural Networks",
                "description": (
                    "A novel research pipeline using PyTorch Geometric and ESM-2 language models to predict "
                    "synthetic enzyme stability. Designed specifically for the SynBio Buildathon 2026, featuring "
                    "PDB visualization with Mol* and binding affinity prediction."
                )
            },
            overview=AnalysisOverview(
                total_repos_scanned=8,
                potential_matches_count=0,
                highest_similarity_score=14.2,
                average_similarity_score=9.1,
                risk_summary="Low Risk / Original Submission: No prior repositories found matching synthetic enzyme generation or GNN protein folding architectures.",
                primary_languages_found=["Python", "C++", "R"],
                rate_limit_status={"limit": 5000, "remaining": 4970, "reset": 1733000000},
            ),
            is_demo=True,
            ranked_matches=[
                RepoMatchResult(
                    repository=RepositorySummary(
                        name="genomic-variant-parser",
                        full_name="david-computational-bio/genomic-variant-parser",
                        html_url="https://github.com/david-computational-bio/genomic-variant-parser",
                        description="Fast VCF variant file parsing utility in Python.",
                        created_at="2025-08-10T09:00:00Z",
                        updated_at="2025-11-01T10:00:00Z",
                        pushed_at="2025-11-01T10:00:00Z",
                        stars_count=5,
                        forks_count=0,
                        primary_language="Python",
                        languages={"Python": 15000},
                        has_readme=True,
                        readme_preview="# Genomic Variant Parser\nVCF parser library.",
                        topics=["genomics", "bioinformatics"],
                        is_fork=False,
                        file_count=6,
                        sample_files=["parser.py"]
                    ),
                    overall_score=14.2,
                    risk_level="LOW",
                    breakdown=ScoreBreakdown(
                        semantic_similarity=0.12,
                        tech_overlap=0.18,
                        feature_overlap=0.10,
                        code_structure_similarity=0.15,
                        matched_keywords=["python"],
                        matched_technologies=["python"],
                        matched_features=[],
                        missing_data_notes=[],
                    ),
                    evidence_summary="Low similarity (14.2%). General bioinformatics domain overlap only; no structural protein modeling code found.",
                    flag_reasons=["Low overall similarity across all inspected dimensions."],
                    timeline_flag=False,
                    timeline_explanation=None,
                )
            ]
        )
    ),
]
