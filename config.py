"""
API HUB Configuration
Handles environment variables and system settings securely.
"""

import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "API HUB"
    TAGLINE: str = "One Hub. Every API. Live Data."
    VERSION: str = "1.0.0"
    
    NASA_API_KEY: str = os.getenv("NASA_API_KEY", "DEMO_KEY")
    GITHUB_TOKEN: str = os.getenv("GITHUB_TOKEN", "")
    NEWS_API_KEY: str = os.getenv("NEWS_API_KEY", "")
    CURRENCY_API_KEY: str = os.getenv("CURRENCY_API_KEY", "")
    
    PORT: int = int(os.getenv("PORT", "8000"))
    ALLOWED_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "https://ais-dev-rgvofsvmsua5condzsiwki-174758451431.asia-southeast1.run.app",
        "https://ais-pre-rgvofsvmsua5condzsiwki-174758451431.asia-southeast1.run.app",
        "*"
    ]

settings = Settings()
