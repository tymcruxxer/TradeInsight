import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "TradeInsight"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./tradeinsight.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ENCRYPTION_KEY: str = os.getenv("ENCRYPTION_KEY", "T_u8S3t0G1yZ_pP7vQ4wX5rY9cE2fA6bH0jK3mN5vW8=") # Default valid fernet key for dev

    class Config:
        env_file = ".env"

settings = Settings()
