"""
Pydantic models for Brand entity
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr


class BrandBase(BaseModel):
    """Base brand properties."""
    name: str
    email: EmailStr


class BrandCreate(BrandBase):
    """Properties required when registering a new brand."""
    password: str


class BrandUpdate(BaseModel):
    """Properties that can be updated by brand owner."""
    name: Optional[str] = None
    bot_name: Optional[str] = None
    bot_language: Optional[str] = None
    bot_greeting: Optional[str] = None
    bot_voice_tone: Optional[float] = 0.5
    sentiment_threshold: Optional[float] = 0.3


class WhatsAppCredentials(BaseModel):
    """WhatsApp API credentials."""
    whatsapp_phone_id: str
    whatsapp_token: str


class ShopifyCredentials(BaseModel):
    """Shopify API credentials."""
    shopify_domain: str
    shopify_access_token: str


class BrandResponse(BaseModel):
    """Brand data returned to clients — excludes sensitive fields."""
    id: str
    name: str
    email: str
    bot_name: str
    bot_language: str
    bot_greeting: str
    plan: str
    is_active: bool
    bot_voice_tone: float = 0.5
    sentiment_threshold: float = 0.3
    whatsapp_phone_id: Optional[str] = None
    shopify_domain: Optional[str] = None
    catalogue_synced_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}
