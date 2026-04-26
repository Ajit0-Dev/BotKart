"""
Billing API — subscription management, plan info, and Razorpay webhooks.
"""
import logging
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from app.core.database import get_supabase
from app.core.dependencies import get_current_brand
from app.services import billing as billing_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/billing", tags=["billing"])


# ============================================================
# Models
# ============================================================

class SubscribeRequest(BaseModel):
    """Request body for creating a subscription."""
    plan: str  # 'starter' or 'growth'


# ============================================================
# Routes
# ============================================================

@router.get("/plans")
async def list_plans() -> dict:
    """Return all available plans and their features.

    Returns:
        Dict of plan configs keyed by plan name.
    """
    return billing_service.get_all_plans()


@router.get("/status")
async def get_billing_status(current_brand: dict = Depends(get_current_brand)) -> dict:
    """Return the current brand's billing status, plan, and quota usage.

    Args:
        current_brand: Injected authenticated brand.

    Returns:
        Dict with plan, quota status, subscription info, and feature access.
    """
    supabase = get_supabase()
    brand_id = current_brand["id"]
    plan_name = current_brand.get("plan", "free")

    # Count this month's AI conversations
    month_start = datetime.now(timezone.utc).replace(
        day=1, hour=0, minute=0, second=0, microsecond=0
    ).isoformat()
    try:
        conv_result = (
            supabase.table("conversations")
            .select("id", count="exact")
            .eq("brand_id", brand_id)
            .gte("created_at", month_start)
            .execute()
        )
        month_count = conv_result.count or 0
    except Exception:
        month_count = 0

    quota = billing_service.get_quota_status(current_brand, month_count)
    plan_config = billing_service.get_plan(plan_name)

    return {
        "plan": plan_name,
        "plan_name": plan_config["name"],
        "price_inr": plan_config["price_inr"],
        "quota": quota,
        "features": {
            "broadcasts": plan_config["broadcasts"],
            "flow_builder": plan_config["flow_builder"],
            "revenue_analytics": plan_config["revenue_analytics"],
            "agent_seats": plan_config["agent_seats"],
        },
        "subscription_id": current_brand.get("razorpay_subscription_id"),
        "subscription_status": current_brand.get("subscription_status", "active" if plan_name == "free" else "unknown"),
        "next_billing_date": current_brand.get("next_billing_date"),
    }


@router.post("/subscribe")
async def create_subscription(
    body: SubscribeRequest,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Create a Razorpay subscription for upgrading plan.

    Args:
        body: Target plan name ('starter' or 'growth').
        current_brand: Injected authenticated brand.

    Returns:
        Dict with subscription_id and payment short_url.
    """
    if body.plan not in ("starter", "growth"):
        raise HTTPException(status_code=400, detail="Invalid plan. Choose 'starter' or 'growth'.")

    try:
        result = billing_service.create_subscription(current_brand["id"], body.plan)
        # Save subscription ID to brand record
        supabase = get_supabase()
        supabase.table("brands").update({
            "razorpay_subscription_id": result["subscription_id"],
            "subscription_status": "created",
            "plan_requested": body.plan,
        }).eq("id", current_brand["id"]).execute()

        return {
            "subscription_id": result["subscription_id"],
            "payment_url": result["short_url"],
            "plan": body.plan,
            "message": "Complete payment at the URL to activate your plan.",
        }
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        logger.error(f"[Billing] Subscribe error: {exc}")
        raise HTTPException(
            status_code=500,
            detail="Failed to create subscription. Please try again.",
        )


@router.post("/cancel")
async def cancel_subscription(current_brand: dict = Depends(get_current_brand)) -> dict:
    """Cancel the current brand's subscription at end of billing cycle.

    Args:
        current_brand: Injected authenticated brand.

    Returns:
        Success message.
    """
    sub_id = current_brand.get("razorpay_subscription_id")
    if not sub_id:
        raise HTTPException(status_code=400, detail="No active subscription found.")

    success = billing_service.cancel_subscription(sub_id)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to cancel subscription.")

    supabase = get_supabase()
    supabase.table("brands").update({
        "subscription_status": "cancelling",
    }).eq("id", current_brand["id"]).execute()

    return {"success": True, "message": "Subscription will cancel at the end of billing cycle."}


@router.post("/webhook/razorpay")
async def razorpay_webhook(request: Request) -> dict:
    """Handle Razorpay webhook events to activate/deactivate plans.

    Verifies HMAC signature, then processes subscription events.
    Always returns 200 so Razorpay doesn't retry endlessly.
    """
    payload = await request.body()
    signature = request.headers.get("X-Razorpay-Signature", "")

    if not billing_service.verify_webhook_signature(payload, signature):
        logger.warning("[Billing] Invalid Razorpay webhook signature")
        return {"status": "ignored"}

    try:
        import json
        data = json.loads(payload)
        event = data.get("event", "")
        entity = data.get("payload", {}).get("subscription", {}).get("entity", {})
        sub_id = entity.get("id", "")
        notes = entity.get("notes", {})
        brand_id = notes.get("brand_id")
        plan = notes.get("plan", "free")

        supabase = get_supabase()

        if event == "subscription.activated":
            supabase.table("brands").update({
                "plan": plan,
                "subscription_status": "active",
                "razorpay_subscription_id": sub_id,
            }).eq("id", brand_id).execute()
            logger.info(f"[Billing] Brand {brand_id} activated plan '{plan}'")

        elif event in ("subscription.cancelled", "subscription.expired", "subscription.completed"):
            supabase.table("brands").update({
                "plan": "free",
                "subscription_status": "cancelled",
            }).eq("id", brand_id).execute()
            logger.info(f"[Billing] Brand {brand_id} downgraded to free (event: {event})")

        elif event == "subscription.charged":
            # Renew — keep current plan active
            supabase.table("brands").update({
                "subscription_status": "active",
            }).eq("id", brand_id).execute()
            logger.info(f"[Billing] Brand {brand_id} subscription renewed")

    except Exception as exc:
        logger.error(f"[Billing] Webhook processing error: {exc}", exc_info=True)

    return {"status": "ok"}
