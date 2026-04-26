"""
BotKart Application Configuration
"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # App
    APP_NAME: str = "BotKart"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    SECRET_KEY: str = "change-this-to-a-strong-secret-key-minimum-32-chars"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080  # 7 days
    FRONTEND_URL: str = "http://localhost:5173"
    FERNET_KEY: str = "PcV_f-NqO_u8T1v8v8v8v8v8v8v8v8v8v8v8v8v8v8="  # Change in production!

    # Groq
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama3-70b-8192"

    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""
    DATABASE_URL: str = ""

    # WhatsApp
    WHATSAPP_TOKEN: str = ""
    WHATSAPP_VERIFY_TOKEN: str = "botkart_webhook_verify_2024"
    WHATSAPP_PHONE_ID: str = ""
    WHATSAPP_API_URL: str = "https://graph.facebook.com/v18.0"

    # Redis
    REDIS_URL: str = "redis://localhost:6379"

    # Shopify
    SHOPIFY_API_VERSION: str = "2024-01"

    # Razorpay
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    RAZORPAY_PLAN_STARTER: str = ""   # plan_xxxx from Razorpay dashboard
    RAZORPAY_PLAN_GROWTH: str = ""    # plan_xxxx from Razorpay dashboard
    RAZORPAY_WEBHOOK_SECRET: str = ""


settings = Settings()
