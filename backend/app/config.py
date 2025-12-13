from pydantic import BaseSettings
from datetime import timedelta

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://postgres:postgres@db:5432/soccer"
    SECRET_KEY: str = "CHANGE_ME_TO_A_STRONG_SECRET"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60*24*7
    ALGORITHM: str = "HS256"
    BACKUP_DIR: str = "/backups"
    BACKUP_RETENTION_DAYS: int = 14
    ASSESSMENT_INPUT_TYPE: str = "buttons"
    WARNING_DAYS_YELLOW: int = 30
    WARNING_DAYS_RED: int = 60
    ALLOW_SELF_REGISTRATION: bool = True
    MIN_SELF_REGISTRATION_AGE: int = 16

    class Config:
        env_file = ".env"

settings = Settings()