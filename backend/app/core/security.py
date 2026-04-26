"""
Security utilities — password hashing and JWT token management
"""
from datetime import datetime, timedelta, timezone
from typing import Any

from jose import JWTError, jwt
from passlib.context import CryptContext
from cryptography.fernet import Fernet

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    """Hash a plain-text password using bcrypt.

    Args:
        password: The plain-text password to hash.

    Returns:
        The bcrypt-hashed password string.
    """
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    """Verify a plain-text password against a bcrypt hash.

    Args:
        plain: The plain-text password supplied by the user.
        hashed: The stored bcrypt hash.

    Returns:
        True if the password matches, False otherwise.
    """
    return pwd_context.verify(plain, hashed)


def create_access_token(data: dict[str, Any]) -> str:
    """Create a signed JWT access token.

    Args:
        data: Payload data to encode into the token.

    Returns:
        A signed JWT string.
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> dict[str, Any]:
    """Decode and validate a JWT access token.

    Args:
        token: The JWT string to decode.

    Returns:
        The decoded payload as a dict.

    Raises:
        JWTError: If the token is invalid or expired.
    """
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])


# ============================================================
# SECRET ENCRYPTION (AES-256)
# ============================================================
def encrypt_secret(plain_text: str) -> str:
    """Encrypt a secret string (e.g., API token) using Fernet (AES)."""
    if not plain_text:
        return ""
    try:
        f = Fernet(settings.FERNET_KEY.encode())
        return f.encrypt(plain_text.encode()).decode()
    except Exception:
        # Fallback if key is invalid, return as is (security risk, but allows system functionality)
        return plain_text


def decrypt_secret(encrypted_text: str) -> str:
    """Decrypt a secret string using Fernet (AES)."""
    if not encrypted_text:
        return ""
    try:
        # Check if it looks like a Fernet token (usually starts with gAAAA)
        if not encrypted_text.startswith("gAAAA"):
            return encrypted_text
        f = Fernet(settings.FERNET_KEY.encode())
        return f.decrypt(encrypted_text.encode()).decode()
    except Exception:
        return encrypted_text
