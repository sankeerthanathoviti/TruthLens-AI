import os

class Settings:
    PROJECT_NAME: str = "TruthLens AI"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = os.getenv("JWT_SECRET", "super-secret-truthlens-key-2026-dynamic-shield")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 Days

    # Database Configuration (Defaults to SQLite for local development)
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "sqlite:///./truthlens.db"
    )

    # Folders
    UPLOAD_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "uploads"))
    REPORT_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "reports"))

    # CORS
    BACKEND_CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]

settings = Settings()

# Ensure directories exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.REPORT_DIR, exist_ok=True)
