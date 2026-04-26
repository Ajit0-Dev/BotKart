"""
Billing service — Razorpay subscription management and plan enforcement.
Handles plan creation, subscription lifecycle, and conversation quota checks.
"""
import hashlib
import hmac
import logging
from typing import Optional

import razorpay

from app.core.config import settings

logger = logging.getLogger(__name__)

# ============================================================
# Plan Definitions
# ============================================================

PLANS = {
    "free": {
        "name": "Free",
        "price_inr": 0,
        "conversation_limit": 500,    # per month
        "agent_seats": 1,
        "broadcasts": False,
        "flow_builder": False,
        "revenue_analytics": False,
        "razorpay_plan_id": None,
    },
    "starter": {
        "name": "Starter",
        "price_inr": 1999,
        "conversation_limit": 3000,
        "agent_seats": 3,
        "broadcasts": True,
        "flow_builder": False,
        "revenue_analytics": False,
        "razorpay_plan_id": settings.RAZORPAY_PLAN_STARTER,
    },
    "growth": {
        "name": "Growth",
        "price_inr": 4999,
        "conversation_limit": None,   # unlimited
        "agent_seats": 10,
        "broadcasts": True,
        "flow_builder": True,
        "revenue_analytics": True,
        "razorpay_plan_id": settings.RAZORPAY_PLAN_GROWTH,
    },
}


def get_plan(plan_name: str) -> dict:
    """Return plan config dict. Defaults to 'free' if unknown."""
    return PLANS.get(plan_name, PLANS["free"])


def get_all_plans() -> dict:
    """Return all available plans (without sensitive razorpay_plan_id)."""
    result = {}
    for key, plan in PLANS.items():
        result[key] = {k: v for k, v in plan.items() if k != "razorpay_plan_id"}
    return result


# ============================================================
# Quota Enforcement
# ============================================================

def check_conversation_quota(brand: dict, current_month_count: int) -> bool:
    """Check if a brand is within their monthly conversation quota.

    Args:
        brand: Brand dict from database (must have 'plan' field).
        current_month_count: Number of AI conversations this month.

    Returns:
        True if the brand can handle more conversations, False if quota exceeded.
    """
    plan_name = brand.get("plan", "free")
    plan = get_plan(plan_name)
    limit = plan["conversation_limit"]
    if limit is None:
        return True  # unlimited
    return current_month_count < limit


def get_quota_status(brand: dict, current_month_count: int) -> dict:
    """Return quota usage info for a brand.

    Args:
        brand: Brand dict.
        current_month_count: Current month conversation count.

    Returns:
        Dict with plan, limit, used, remaining, and percentage fields.
    """
    plan_name = brand.get("plan", "free")
    plan = get_plan(plan_name)
    limit = plan["conversation_limit"]
    remaining = None if limit is None else max(0, limit - current_month_count)
    percentage = None if limit is None else round((current_month_count / limit) * 100, 1)
    return {
        "plan": plan_name,
        "plan_name": plan["name"],
        "limit": limit,
        "used": current_month_count,
        "remaining": remaining,
        "percentage": percentage,
        "unlimited": limit is None,
    }


def can_use_feature(brand: dict, feature: str) -> bool:
    """Check if a brand's plan allows a specific feature.

    Args:
        brand: Brand dict with 'plan' field.
        feature: Feature key e.g. 'broadcasts', 'flow_builder', 'revenue_analytics'.

    Returns:
        True if the plan includes the feature.
    """
    plan_name = brand.get("plan", "free")
    plan = get_plan(plan_name)
    return bool(plan.get(feature, False))


# ============================================================
# Razorpay Integration
# ============================================================

def _get_razorpay_client() -> Optional[razorpay.Client]:
    """Return Razorpay client or None if not configured."""
    if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
        logger.warning("[Billing] Razorpay keys not configured")
        return None
    return razorpay.Client(
        auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
    )


def create_subscription(brand_id: str, plan: str) -> dict:
    """Create a Razorpay subscription for a brand.

    Args:
        brand_id: Brand UUID (stored as notes in Razorpay).
        plan: Plan name — 'starter' or 'growth'.

    Returns:
        Dict with subscription_id and short_url for payment.

    Raises:
        ValueError: If plan is invalid or has no Razorpay plan ID.
        Exception: On Razorpay API error.
    """
    plan_config = get_plan(plan)
    plan_id = plan_config.get("razorpay_plan_id")
    if not plan_id:
        raise ValueError(f"No Razorpay plan ID configured for plan '{plan}'")

    client = _get_razorpay_client()
    if not client:
        raise Exception("Razorpay not configured — set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET")

    subscription = client.subscription.create({
        "plan_id": plan_id,
        "total_count": 12,  # 12 monthly cycles
        "quantity": 1,
        "notes": {"brand_id": brand_id, "plan": plan},
    })
    return {
        "subscription_id": subscription["id"],
        "status": subscription["status"],
        "short_url": subscription.get("short_url", ""),
    }


def cancel_subscription(subscription_id: str) -> bool:
    """Cancel an active Razorpay subscription.

    Args:
        subscription_id: Razorpay subscription ID.

    Returns:
        True on success, False on failure.
    """
    client = _get_razorpay_client()
    if not client:
        return False
    try:
        client.subscription.cancel(subscription_id, {"cancel_at_cycle_end": 1})
        return True
    except Exception as exc:
        logger.error(f"[Billing] Cancel subscription error: {exc}")
        return False


def verify_webhook_signature(payload: bytes, signature: str) -> bool:
    """Verify a Razorpay webhook request signature.

    Args:
        payload: Raw request body bytes.
        signature: X-Razorpay-Signature header value.

    Returns:
        True if the signature is valid.
    """
    if not settings.RAZORPAY_WEBHOOK_SECRET:
        return True  # skip verification in dev
    expected = hmac.new(
        settings.RAZORPAY_WEBHOOK_SECRET.encode(),
        payload,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
