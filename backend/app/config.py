import os
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)


class Settings:
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    # GitHub API Configuration
    GITHUB_TOKEN: str = os.getenv("GITHUB_TOKEN", "").strip()
    GITHUB_API_BASE: str = "https://api.github.com"

    # Google Gemini AI API Configuration
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    # Engine Weights (Sum = 1.0)
    WEIGHT_SEMANTIC: float = float(os.getenv("WEIGHT_SEMANTIC", "0.35"))
    WEIGHT_TECH_OVERLAP: float = float(os.getenv("WEIGHT_TECH_OVERLAP", "0.25"))
    WEIGHT_FEATURE_OVERLAP: float = float(os.getenv("WEIGHT_FEATURE_OVERLAP", "0.25"))
    WEIGHT_CODE_STRUCTURE: float = float(os.getenv("WEIGHT_CODE_STRUCTURE", "0.15"))

    # Transformer Settings
    USE_TRANSFORMERS: bool = os.getenv("USE_TRANSFORMERS", "true").lower() in ("true", "1", "yes")
    TRANSFORMER_MODEL: str = os.getenv("TRANSFORMER_MODEL", "all-MiniLM-L6-v2")


settings = Settings()
