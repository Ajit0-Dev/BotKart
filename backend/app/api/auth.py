"""
Authentication endpoints — register, login, get current brand
"""
import logging
from uuid import uuid4
from fastapi import APIRouter, HTTPException, status, Depends

from app.core.database import get_supabase
from app.core.security import hash_password, verify_password, create_access_token
from app.core.dependencies import get_current_brand
from app.models.user import LoginRequest, RegisterRequest, TokenResponse
from app.models.brand import BrandResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
async def register(body: RegisterRequest) -> dict:
    """Register a new brand account.

    Args:
        body: Registration payload with name, email, password, and brand_name.

    Returns:
        Dict with access_token and brand data.

    Raises:
        HTTPException 400: If email is already registered.
        HTTPException 500: On database error.
    """
    supabase = get_supabase()
    # Check for existing email
    try:
        existing = (
            supabase.table("brands").select("id").eq("email", body.email).execute()
        )
        if existing.data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered.",
            )
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"[Auth] Error checking email uniqueness: {exc}")
        raise HTTPException(status_code=500, detail="Database error.")

    try:
        hashed = hash_password(body.password)
        brand_id = str(uuid4())
        result = (
            supabase.table("brands")
            .insert({
                "id": brand_id,
                "name": body.brand_name,
                "email": body.email,
                "password_hash": hashed,
                "bot_name": f"{body.brand_name} Support",
            })
            .execute()
        )
        brand = result.data[0]
        token = create_access_token({"sub": brand["id"]})
        
        # Scrub sensitive fields
        brand.pop("password_hash", None)
        brand.pop("whatsapp_token", None)
        brand.pop("shopify_access_token", None)
        
        return {"access_token": token, "token_type": "bearer", "brand": brand}
    except Exception as exc:
        logger.error(f"[Auth] Registration error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to create account.")


@router.post("/login", response_model=dict)
async def login(body: LoginRequest) -> dict:
    """Authenticate a brand and return a JWT access token.

    Args:
        body: Login credentials (email, password).

    Returns:
        Dict with access_token and brand data.

    Raises:
        HTTPException 401: On invalid credentials.
    """
    supabase = get_supabase()
    try:
        result = (
            supabase.table("brands")
            .select("*")
            .eq("email", body.email)
            .single()
            .execute()
        )
        brand = result.data
    except Exception as exc:
        logger.error(f"[Auth] Login DB error: {exc}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not brand or not verify_password(body.password, brand.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token({"sub": brand["id"]})
    # Remove sensitive fields
    brand.pop("password_hash", None)
    brand.pop("whatsapp_token", None)
    brand.pop("shopify_access_token", None)
    return {"access_token": token, "token_type": "bearer", "brand": brand}


@router.get("/me", response_model=dict)
async def get_me(current_brand: dict = Depends(get_current_brand)) -> dict:
    """Return the currently authenticated brand.

    Args:
        current_brand: Injected via JWT dependency.

    Returns:
        Brand dict (without sensitive fields).
    """
    brand = dict(current_brand)
    brand.pop("password_hash", None)
    brand.pop("whatsapp_token", None)
    brand.pop("shopify_access_token", None)
    return brand
