"""
SmartResume AI — Configuration Classes
"""
import os
from datetime import timedelta


class BaseConfig:
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_ACCESS_TOKEN_EXPIRES        = timedelta(days=7)
    MAX_CONTENT_LENGTH              = 5 * 1024 * 1024  # 5 MB
    CORS_ORIGINS                    = os.getenv("CORS_ORIGINS", "*")


class DevelopmentConfig(BaseConfig):
    DEBUG                   = True
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", "sqlite:///smartresume_dev.db")
    JWT_SECRET_KEY          = os.getenv("JWT_SECRET_KEY", "dev-secret-change-in-production")
    SQLALCHEMY_ECHO         = False  # Set True to log SQL queries


class ProductionConfig(BaseConfig):
    DEBUG                   = False
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", "sqlite:///smartresume.db")
    JWT_SECRET_KEY          = os.getenv("JWT_SECRET_KEY")          # Must be set
    SESSION_COOKIE_SECURE   = True
    SESSION_COOKIE_HTTPONLY = True


class TestingConfig(BaseConfig):
    TESTING                 = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    JWT_SECRET_KEY          = "test-secret-key"
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=5)


config_by_name: dict = {
    "development": DevelopmentConfig,
    "production":  ProductionConfig,
    "testing":     TestingConfig,
    "default":     DevelopmentConfig,
}
