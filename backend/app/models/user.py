"""
Pydantic models for User / Auth entities
"""
from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    """Login credentials."""
    email: EmailStr
    password: str


class RegisterRequest(BaseModel):
    """Registration payload."""
    name: str
    email: EmailStr
    password: str
    brand_name: str


class TokenResponse(BaseModel):
    """JWT token response."""
    access_token: str
    token_type: str = "bearer"
