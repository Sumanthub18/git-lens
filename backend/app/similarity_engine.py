"""
GitGuard Similarity Engine

Multi-dimensional similarity analysis:
1. Semantic Text Similarity (Sentence-Transformers / TF-IDF Vector Space Model)
2. Technology & Keyword Overlap (Languages, Frameworks, Libraries, Tooling)
3. Feature & Functional Overlap (Key capabilities and concepts)
4. Source-Code & File Tree Structural Similarity
5. Timeline & Commit Analysis
"""

import re
import math
from typing import List, Dict, Any, Tuple, Set, Optional
from datetime import datetime

from app.config import settings
from app.models import (
    RepositorySummary,
    ScoreBreakdown,
    RepoMatchResult,
)

# Optional SentenceTransformer loader
_TRANSFORMER_MODEL = None
_TRANSFORMER_ATTEMPTED = False


def _get_transformer():
    global _TRANSFORMER_MODEL, _TRANSFORMER_ATTEMPTED
    if _TRANSFORMER_ATTEMPTED:
        return _TRANSFORMER_MODEL

    _TRANSFORMER_ATTEMPTED = True
    if settings.USE_TRANSFORMERS:
        try:
            from sentence_transformers import SentenceTransformer
            _TRANSFORMER_MODEL = SentenceTransformer(settings.TRANSFORMER_MODEL)
            print(f" Loaded SentenceTransformer model '{settings.TRANSFORMER_MODEL}'")
        except Exception as e:
            print(f"ℹ️ SentenceTransformer not loaded ({e}). Using Scikit-Learn TF-IDF Semantic Engine.")
            _TRANSFORMER_MODEL = None

    return _TRANSFORMER_MODEL


# Comprehensive Technology & Framework Taxonomy
TECH_TAXONOMY = {
    # Blockchain / Web3
    "solidity", "ethereum", "web3", "smart-contract", "hardhat", "foundry", "ethers", "wagmi",
    "polygon", "avalanche", "solana", "rust", "anchor", "ipfs", "metamask", "erc20", "erc721",
    # AI / Machine Learning
    "pytorch", "tensorflow", "keras", "scikit-learn", "huggingface", "transformers", "langchain",
    "llamaindex", "openai", "gemini", "anthropic", "vector-db", "pinecone", "chromadb", "rag",
    "nlp", "computer-vision", "opencv", "whisper", "yolo", "llm",
    # Backend Frameworks
    "fastapi", "flask", "django", "express", "nestjs", "spring-boot", "gin", "fiber", "actix",
    "asp.net", "rails", "laravel", "graphql", "grpc", "rest-api", "websockets",
    # Frontend Frameworks & Styling
    "react", "nextjs", "vue", "nuxt", "svelte", "angular", "tailwind", "styled-components",
    "redux", "zustand", "framer-motion", "shadcn", "material-ui", "chakra", "vite", "webpack",
    # Databases & Queues
    "postgresql", "mongodb", "mysql", "sqlite", "redis", "supabase", "firebase", "prisma",
    "drizzle", "cassandra", "dynamodb", "rabbitmq", "kafka", "celery",
    # DevOps & Mobile
    "docker", "kubernetes", "aws", "gcp", "azure", "ci-cd", "react-native", "flutter", "expo"
}

# Common functional capabilities to detect
FEATURE_KEYWORDS = [
    "authentication", "authorization", "oauth", "jwt", "login", "signup", "rbac",
    "dashboard", "analytics", "visualization", "charts", "metrics", "reporting",
    "payment", "checkout", "stripe", "billing", "subscription",
    "real-time", "chat", "messaging", "notifications", "presence",
    "search", "filtering", "sorting", "recommendation", "matching",
    "file-upload", "image-processing", "storage", "s3",
    "ocr", "speech-to-text", "text-to-speech", "voice-assistant",
    "crawler", "scraper", "automation", "scheduler", "cron",
    "marketplace", "escrow", "booking", "reservation",
    "decentralized", "tokenization", "staking", "governance", "dao"
]


def extract_keywords(text: str) -> Set[str]:
    """Tokenize and extract clean keywords and tech identifiers."""
    if not text:
        return set()
    cleaned = re.sub(r"[^a-zA-Z0-9\-\_\#\+]", " ", text.lower())
    tokens = {t.strip() for t in cleaned.split() if len(t.strip()) > 2}
    return tokens


def extract_matched_tech(text: str) -> List[str]:
    """Find tech stack items present in text."""
    tokens = extract_keywords(text)
    matched = sorted(list(tokens.intersection(TECH_TAXONOMY)))
    return matched


def extract_matched_features(text: str) -> List[str]:
    """Find functional features mentioned in text."""
    text_lower = text.lower()
    matched = [f for f in FEATURE_KEYWORDS if f in text_lower or f.replace("-", " ") in text_lower]
    return sorted(matched)


def compute_tf_idf_similarity(text1: str, text2: str) -> float:
    """
    Sublinear TF-IDF Cosine Similarity with word and character n-grams.
    Highly effective for code, titles, and technical descriptions.
    """
    if not text1 or not text2:
        return 0.0

    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.metrics.pairwise import cosine_similarity

        vectorizer = TfidfVectorizer(
            ngram_range=(1, 3),
            sublinear_tf=True,
            analyzer="word",
            stop_words="english",
            min_df=1,
        )
        tfidf = vectorizer.fit_transform([text1, text2])
        score = float(cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0])
        return max(0.0, min(1.0, score))
    except Exception:
        # Jaccard word token fallback
        k1 = extract_keywords(text1)
        k2 = extract_keywords(text2)
        if not k1 or not k2:
            return 0.0
        return len(k1.intersection(k2)) / len(k1.union(k2))


def compute_semantic_similarity(ref_text: str, target_text: str) -> float:
    """
    Semantic similarity using Sentence-Transformers if loaded,
    blended with TF-IDF vector space model.
    """
    if not ref_text or not target_text:
        return 0.0

    transformer = _get_transformer()
    if transformer is not None:
        try:
            import numpy as np
            emb1 = transformer.encode(ref_text, convert_to_numpy=True)
            emb2 = transformer.encode(target_text, convert_to_numpy=True)
            norm1 = np.linalg.norm(emb1)
            norm2 = np.linalg.norm(emb2)
            if norm1 > 0 and norm2 > 0:
                dense_score = float(np.dot(emb1, emb2) / (norm1 * norm2))
                dense_score = max(0.0, min(1.0, dense_score))
                # Blend 70% dense embeddings + 30% lexical TF-IDF for accuracy on specialized terms
                tfidf_score = compute_tf_idf_similarity(ref_text, target_text)
                return round(0.7 * dense_score + 0.3 * tfidf_score, 4)
        except Exception as e:
            print(f"Dense embedding error ({e}); falling back to TF-IDF.")

    return round(compute_tf_idf_similarity(ref_text, target_text), 4)


def compute_jaccard_similarity(set1: Set[str], set2: Set[str]) -> float:
    """Standard Jaccard coefficient."""
    if not set1 or not set2:
        return 0.0
    intersection = len(set1.intersection(set2))
    union = len(set1.union(set2))
    return round(intersection / union, 4) if union > 0 else 0.0


def compute_structure_similarity(submitted_tech: Set[str], repo_files: List[str]) -> float:
    """
    Analyzes repository file paths to estimate architectural & structural match.
    """
    if not repo_files:
        return 0.0

    # Extract file extensions and directory names
    repo_dirs = set()
    repo_exts = set()
    for f in repo_files:
        parts = f.lower().split("/")
        if len(parts) > 1:
            repo_dirs.update(parts[:-1])
        if "." in parts[-1]:
            repo_exts.add("." + parts[-1].split(".")[-1])

    score = 0.0
    # Common architecture patterns
    key_patterns = {
        "react": {"components", "src", "hooks", "pages", "app", ".tsx", ".jsx"},
        "solidity": {"contracts", "test", "scripts", ".sol"},
        "python": {"app", "tests", "models", "services", ".py"},
        "fastapi": {"app", "routers", "schemas", "main.py"},
    }

    matches = 0
    total_checks = 0
    for tech, patterns in key_patterns.items():
        if tech in submitted_tech:
            total_checks += len(patterns)
            matches += len(patterns.intersection(repo_dirs.union(repo_exts)))

    if total_checks > 0:
        score = matches / total_checks

    return round(min(1.0, score + 0.2 if matches > 0 else 0.0), 4)


class SimilarityEngine:
    """
    Orchestrates multi-method similarity scoring and evidence generation.
    """

    def analyze_repository(
        self,
        submitted_title: str,
        submitted_description: str,
        repo: RepositorySummary,
    ) -> RepoMatchResult:
        submitted_full_text = f"{submitted_title}\n{submitted_description}"
        repo_text = f"{repo.name} {repo.description or ''} {' '.join(repo.topics)}\n{repo.readme_preview or ''}"

        # 1. Semantic Similarity
        # Weight title match heavily + description
        title_sim = compute_tf_idf_similarity(submitted_title, repo.name.replace("-", " ").replace("_", " "))
        desc_sim = compute_semantic_similarity(submitted_description, repo_text)
        semantic_score = min(1.0, 0.4 * title_sim + 0.6 * desc_sim)

        # 2. Technology Overlap
        submitted_tech = set(extract_matched_tech(submitted_full_text))
        repo_tech_from_text = set(extract_matched_tech(repo_text))
        repo_tech_from_langs = {lang.lower() for lang in repo.languages.keys()}
        repo_tech_total = repo_tech_from_text.union(repo_tech_from_langs)
        if repo.primary_language and repo.primary_language != "Unknown":
            repo_tech_total.add(repo.primary_language.lower())

        matched_tech = sorted(list(submitted_tech.intersection(repo_tech_total)))
        tech_overlap_score = compute_jaccard_similarity(submitted_tech, repo_tech_total)
        # Boost if multiple core technologies coincide
        if len(matched_tech) >= 3:
            tech_overlap_score = min(1.0, tech_overlap_score + 0.25)
        elif len(matched_tech) >= 1:
            tech_overlap_score = min(1.0, tech_overlap_score + 0.1)

        # 3. Feature Overlap
        submitted_features = set(extract_matched_features(submitted_full_text))
        repo_features = set(extract_matched_features(repo_text))
        matched_features = sorted(list(submitted_features.intersection(repo_features)))
        feature_score = compute_jaccard_similarity(submitted_features, repo_features)
        if len(matched_features) >= 3:
            feature_score = min(1.0, feature_score + 0.3)
        elif len(matched_features) >= 1:
            feature_score = min(1.0, feature_score + 0.15)

        # 4. Code & Structural Similarity
        structure_score = compute_structure_similarity(submitted_tech, repo.sample_files)

        # Matched keywords
        submitted_words = extract_keywords(submitted_full_text)
        repo_words = extract_keywords(repo_text)
        matched_keywords = sorted(list(submitted_words.intersection(repo_words)))[:15]

        # Missing data handling
        missing_notes = []
        if not repo.has_readme:
            missing_notes.append("README file not available; evaluated using metadata, topics, and code signatures.")
        if not repo.languages:
            missing_notes.append("Language breakdown was not returned by GitHub API.")
        if not repo.sample_files:
            missing_notes.append("File tree unavailable (empty repository or binary assets only).")

        # 5. Configurable Weight Calculation
        w_sem = settings.WEIGHT_SEMANTIC
        w_tech = settings.WEIGHT_TECH_OVERLAP
        w_feat = settings.WEIGHT_FEATURE_OVERLAP
        w_code = settings.WEIGHT_CODE_STRUCTURE

        # Adjust weights if certain dimensions are missing data
        effective_w_code = w_code if repo.sample_files else 0.0
        effective_w_sem = w_sem + (w_code - effective_w_code) if not repo.sample_files else w_sem

        combined_raw = (
            effective_w_sem * semantic_score
            + w_tech * tech_overlap_score
            + w_feat * feature_score
            + effective_w_code * structure_score
        )
        overall_score = round(min(100.0, max(0.0, combined_raw * 100)), 1)

        # 6. Timeline check
        timeline_flag = False
        timeline_explanation = None
        if repo.created_at:
            try:
                repo_date = datetime.fromisoformat(repo.created_at.replace("Z", "+00:00"))
                # If repository existed before 2026
                now = datetime.utcnow()
                days_old = (now - repo_date.replace(tzinfo=None)).days
                if days_old > 60:
                    timeline_flag = True
                    months_old = round(days_old / 30, 1)
                    timeline_explanation = (
                        f"Repository created ~{months_old} months ago ({repo.created_at[:10]}). "
                        f"If the buildathon requires net-new projects created during the event, "
                        f"inspect commit history for recent development."
                    )
            except Exception:
                pass

        # 7. Risk Level & Flagging
        if overall_score >= 75.0:
            risk_level = "CRITICAL"
        elif overall_score >= 55.0:
            risk_level = "HIGH"
        elif overall_score >= 32.0:
            risk_level = "MODERATE"
        else:
            risk_level = "LOW"

        # Evidence Generation
        flag_reasons = []
        if semantic_score >= 0.5:
            flag_reasons.append(f"High semantic text alignment ({int(semantic_score * 100)}%) with project description.")
        if len(matched_tech) >= 2:
            flag_reasons.append(f"Overlapping technology stack: {', '.join(matched_tech)}.")
        if len(matched_features) >= 2:
            flag_reasons.append(f"Shared functional capabilities: {', '.join(matched_features)}.")
        if title_sim >= 0.6:
            flag_reasons.append(f"Repository name '{repo.name}' closely echoes the submitted title.")
        if timeline_flag and overall_score >= 35.0:
            flag_reasons.append(f"Pre-existing repository ({repo.created_at[:10]}) with high relevance.")

        if not flag_reasons:
            flag_reasons.append("Low overall similarity across all inspected dimensions.")

        evidence_summary = (
            f"GitGuard computed an overall match index of {overall_score}%. "
            f"Semantic similarity is {int(semantic_score * 100)}%, technology overlap is {int(tech_overlap_score * 100)}%, "
            f"and feature overlap is {int(feature_score * 100)}%. "
            + (" " + timeline_explanation if timeline_explanation and overall_score >= 40.0 else "")
        )

        breakdown = ScoreBreakdown(
            semantic_similarity=round(semantic_score, 4),
            tech_overlap=round(tech_overlap_score, 4),
            feature_overlap=round(feature_score, 4),
            code_structure_similarity=round(structure_score, 4),
            matched_keywords=matched_keywords,
            matched_technologies=matched_tech,
            matched_features=matched_features,
            missing_data_notes=missing_notes,
        )

        return RepoMatchResult(
            repository=repo,
            overall_score=overall_score,
            risk_level=risk_level,
            breakdown=breakdown,
            evidence_summary=evidence_summary,
            flag_reasons=flag_reasons,
            timeline_flag=timeline_flag,
            timeline_explanation=timeline_explanation,
        )


engine = SimilarityEngine()
