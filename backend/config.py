from pydantic_settings import BaseSettings
from functools import lru_cache
import os


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./rag.db"
    SECRET_KEY: str = "change-me-to-a-random-secret-key-in-production"
    GROQ_API_KEY: str = ""
    UPLOAD_DIR: str = "uploads"
    FAISS_DIR: str = "faiss_index"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
