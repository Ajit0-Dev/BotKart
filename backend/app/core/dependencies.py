"""
FastAPI dependency injection — authentication and authorization
"""
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError

from app.core.database import get_supabase
from app.core.security import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def get_current_brand(token: str = Depends(oauth2_scheme)) -> dict:
    """Decode JWT and return the authenticated brand dict.

    Args:
        token: Bearer token from the Authorization header.

    Returns:
        The brand row as a dict from Supabase.

    Raises:
        HTTPException 401: If the token is invalid or the brand is not found.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = decode_access_token(token)
        brand_id: str = payload.get("sub")
        if brand_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    try:
        supabase = get_supabase()
        result = (
            supabase.table("brands")
            .select("*")
            .eq("id", brand_id)
            .single()
            .execute()
        )
        brand = result.data
        if not brand:
            raise credentials_exception
    except Exception as exc:
        print(f"[AUTH] Error fetching brand {brand_id}: {exc}")
        raise credentials_exception

    return brand
