"""
Brands API — manage brand settings, credentials, catalogue sync, and FAQs.
All routes require JWT authentication.
"""
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.database import get_supabase
from app.core.dependencies import get_current_brand
from app.services import shopify as shopify_service
from app.services import rag_engine

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/brands", tags=["brands"])


class BrandUpdateRequest(BaseModel):
    """Brand settings update payload."""
    name: str | None = None
    bot_name: str | None = None
    bot_language: str | None = None
    bot_greeting: str | None = None


class WhatsAppRequest(BaseModel):
    """WhatsApp credentials payload."""
    whatsapp_phone_id: str
    whatsapp_token: str


class ShopifyRequest(BaseModel):
    """Shopify credentials payload."""
    shopify_domain: str
    shopify_access_token: str


class FAQRequest(BaseModel):
    """FAQ create/update payload."""
    question: str
    answer: str


@router.get("/me")
async def get_current_brand_info(current_brand: dict = Depends(get_current_brand)) -> dict:
    """Return current brand settings (without secrets).

    Returns:
        Brand dict with sensitive fields removed.
    """
    brand = dict(current_brand)
    brand.pop("password_hash", None)
    brand.pop("whatsapp_token", None)
    brand.pop("shopify_access_token", None)
    return brand


@router.patch("/me")
async def update_brand(
    body: BrandUpdateRequest,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Update brand settings.

    Args:
        body: Partial update with bot config fields.
        current_brand: Injected authenticated brand.

    Returns:
        Updated brand dict.
    """
    supabase = get_supabase()
    updates = body.model_dump(exclude_none=True)
    if not updates:
        return dict(current_brand)
    try:
        result = (
            supabase.table("brands")
            .update(updates)
            .eq("id", current_brand["id"])
            .execute()
        )
        brand = result.data[0]
        brand.pop("password_hash", None)
        brand.pop("whatsapp_token", None)
        brand.pop("shopify_access_token", None)
        return brand
    except Exception as exc:
        logger.error(f"[Brands] Update error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to update brand settings.")


@router.post("/whatsapp")
async def save_whatsapp(
    body: WhatsAppRequest,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Save WhatsApp API credentials.

    Args:
        body: WhatsApp Phone Number ID and access token.
        current_brand: Injected authenticated brand.

    Returns:
        Success message.
    """
    supabase = get_supabase()
    try:
        supabase.table("brands").update({
            "whatsapp_phone_id": body.whatsapp_phone_id,
            "whatsapp_token": body.whatsapp_token,
        }).eq("id", current_brand["id"]).execute()
        return {"success": True, "message": "WhatsApp credentials saved."}
    except Exception as exc:
        logger.error(f"[Brands] WhatsApp save error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to save WhatsApp credentials.")


@router.post("/shopify")
async def save_shopify(
    body: ShopifyRequest,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Save Shopify API credentials.

    Args:
        body: Store domain and admin API access token.
        current_brand: Injected authenticated brand.

    Returns:
        Success message.
    """
    supabase = get_supabase()
    try:
        supabase.table("brands").update({
            "shopify_domain": body.shopify_domain,
            "shopify_access_token": body.shopify_access_token,
        }).eq("id", current_brand["id"]).execute()
        return {"success": True, "message": "Shopify credentials saved."}
    except Exception as exc:
        logger.error(f"[Brands] Shopify save error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to save Shopify credentials.")


@router.post("/sync-catalogue")
async def sync_catalogue(current_brand: dict = Depends(get_current_brand)) -> dict:
    """Trigger product catalogue sync and RAG index rebuild.

    Fetches all products from Shopify and indexes them in ChromaDB.

    Args:
        current_brand: Injected authenticated brand.

    Returns:
        Dict with success, products_indexed, faqs_indexed.
    """
    shopify_domain = current_brand.get("shopify_domain")
    shopify_token = current_brand.get("shopify_access_token")
    if not shopify_domain or not shopify_token:
        raise HTTPException(
            status_code=400,
            detail="Shopify credentials not configured. Save them in Settings first.",
        )

    supabase = get_supabase()
    try:
        # Fetch Shopify products
        products = await shopify_service.sync_catalogue(shopify_domain, shopify_token)

        # Fetch FAQs from DB
        faq_result = (
            supabase.table("faqs")
            .select("question, answer")
            .eq("brand_id", current_brand["id"])
            .execute()
        )
        faqs = faq_result.data or []

        # Build RAG index
        rag_engine.build_index(current_brand["id"], products, faqs)

        # Update sync timestamp
        supabase.table("brands").update({
            "catalogue_synced_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", current_brand["id"]).execute()

        return {
            "success": True,
            "products_indexed": len(products),
            "faqs_indexed": len(faqs),
        }
    except Exception as exc:
        logger.error(f"[Brands] Catalogue sync error: {exc}")
        raise HTTPException(status_code=500, detail=f"Catalogue sync failed: {str(exc)}")


# ============================================================
# FAQ Management
# ============================================================

@router.get("/faqs")
async def list_faqs(current_brand: dict = Depends(get_current_brand)) -> list:
    """List all FAQs for the current brand.

    Returns:
        List of FAQ dicts.
    """
    supabase = get_supabase()
    try:
        result = (
            supabase.table("faqs")
            .select("*")
            .eq("brand_id", current_brand["id"])
            .order("created_at", desc=False)
            .execute()
        )
        return result.data or []
    except Exception as exc:
        logger.error(f"[Brands] List FAQs error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to fetch FAQs.")


@router.post("/faqs")
async def add_faq(
    body: FAQRequest,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Add a new FAQ.

    Args:
        body: Question and answer text.
        current_brand: Injected authenticated brand.

    Returns:
        The created FAQ dict.
    """
    supabase = get_supabase()
    try:
        result = (
            supabase.table("faqs")
            .insert({"brand_id": current_brand["id"], "question": body.question, "answer": body.answer})
            .execute()
        )
        return result.data[0]
    except Exception as exc:
        logger.error(f"[Brands] Add FAQ error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to add FAQ.")


@router.put("/faqs/{faq_id}")
async def update_faq(
    faq_id: str,
    body: FAQRequest,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Update an existing FAQ.

    Args:
        faq_id: UUID of the FAQ to update.
        body: New question and answer.
        current_brand: Injected authenticated brand.

    Returns:
        Updated FAQ dict.
    """
    supabase = get_supabase()
    try:
        result = (
            supabase.table("faqs")
            .update({"question": body.question, "answer": body.answer})
            .eq("id", faq_id)
            .eq("brand_id", current_brand["id"])
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="FAQ not found.")
        return result.data[0]
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"[Brands] Update FAQ error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to update FAQ.")


@router.delete("/faqs/{faq_id}")
async def delete_faq(
    faq_id: str,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Delete a FAQ.

    Args:
        faq_id: UUID of the FAQ to delete.
        current_brand: Injected authenticated brand.

    Returns:
        Success message.
    """
    supabase = get_supabase()
    try:
        supabase.table("faqs").delete().eq("id", faq_id).eq("brand_id", current_brand["id"]).execute()
        return {"success": True, "message": "FAQ deleted."}
    except Exception as exc:
        logger.error(f"[Brands] Delete FAQ error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to delete FAQ.")
