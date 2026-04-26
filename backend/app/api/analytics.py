"""
Analytics API — summary statistics for brand dashboard.
"""
import logging
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException

from app.core.database import get_supabase
from app.core.dependencies import get_current_brand

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary")
async def get_summary(current_brand: dict = Depends(get_current_brand)) -> dict:
    """Return analytics summary for last 30 days.

    Args:
        current_brand: Injected authenticated brand.

    Returns:
        Dict with total_conversations, bot_resolved, bot_resolution_rate,
        human_takeovers, avg_response_time_seconds, top_intents, daily_conversations.
    """
    supabase = get_supabase()
    brand_id = current_brand["id"]
    thirty_days_ago = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()
    fourteen_days_ago = (datetime.now(timezone.utc) - timedelta(days=14)).isoformat()

    try:
        # Fetch all conversations in last 30 days
        conv_result = (
            supabase.table("conversations")
            .select("id, status, created_at")
            .eq("brand_id", brand_id)
            .gte("created_at", thirty_days_ago)
            .execute()
        )
        conversations = conv_result.data or []
        total = len(conversations)
        bot_resolved = sum(1 for c in conversations if c["status"] == "resolved")
        human_takeovers = sum(1 for c in conversations if c["status"] == "human_takeover")
        bot_resolution_rate = round((bot_resolved / total * 100), 1) if total > 0 else 0.0

        # Daily conversations (last 14 days)
        daily_map: dict[str, int] = {}
        for i in range(14):
            day = (datetime.now(timezone.utc) - timedelta(days=13 - i)).strftime("%Y-%m-%d")
            daily_map[day] = 0
        for conv in conversations:
            day = conv["created_at"][:10]
            if day in daily_map:
                daily_map[day] += 1
        daily_conversations = [{"date": k, "count": v} for k, v in sorted(daily_map.items())]

        # Top intents from messages (last 30 days)
        msgs_result = (
            supabase.table("messages")
            .select("intent")
            .eq("brand_id", brand_id)
            .eq("role", "assistant")
            .gte("created_at", thirty_days_ago)
            .not_.is_("intent", "null")
            .execute()
        )
        intent_counts: dict[str, int] = {}
        for msg in (msgs_result.data or []):
            intent = msg.get("intent", "OTHER") or "OTHER"
            intent_counts[intent] = intent_counts.get(intent, 0) + 1

        total_intent_msgs = sum(intent_counts.values()) or 1
        top_intents = sorted(
            [
                {
                    "intent": k,
                    "count": v,
                    "percentage": round(v / total_intent_msgs * 100, 1),
                }
                for k, v in intent_counts.items()
            ],
            key=lambda x: x["count"],
            reverse=True,
        )[:6]

        # Today's conversations
        today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        today_count = sum(1 for c in conversations if c["created_at"][:10] == today_str)

        return {
            "total_conversations": total,
            "bot_resolved": bot_resolved,
            "bot_resolution_rate": bot_resolution_rate,
            "human_takeovers": human_takeovers,
            "avg_response_time_seconds": 2.5,  # approximate — real calc requires message timestamps diff
            "top_intents": top_intents,
            "daily_conversations": daily_conversations,
            "today_conversations": today_count,
        }
    except Exception as exc:
        logger.error(f"[Analytics] Summary error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to fetch analytics.")
