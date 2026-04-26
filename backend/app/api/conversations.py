"""
Conversations API — manage brand conversations and messages.
All routes require JWT authentication.
"""
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.database import get_supabase
from app.core.dependencies import get_current_brand
from app.models.conversation import ReplyRequest
from app.services import whatsapp as wa_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/conversations", tags=["conversations"])


@router.get("")
async def list_conversations(
    status: str = Query(default="all"),
    current_brand: dict = Depends(get_current_brand),
) -> list:
    """List conversations for the current brand.

    Args:
        status: Filter by status — all, active, resolved, human_takeover.
        current_brand: Injected authenticated brand.

    Returns:
        List of conversation dicts sorted by updated_at descending.
    """
    supabase = get_supabase()
    try:
        query = (
            supabase.table("conversations")
            .select("*")
            .eq("brand_id", current_brand["id"])
            .order("updated_at", desc=True)
        )
        if status != "all":
            query = query.eq("status", status)
        result = query.execute()
        return result.data or []
    except Exception as exc:
        logger.error(f"[Conversations] List error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to fetch conversations.")


@router.get("/{conversation_id}/messages")
async def get_messages(
    conversation_id: str,
    current_brand: dict = Depends(get_current_brand),
) -> list:
    """Return all messages for a conversation.

    Args:
        conversation_id: UUID of the conversation.
        current_brand: Injected authenticated brand.

    Returns:
        List of message dicts ordered by created_at ascending.

    Raises:
        HTTPException 403: If conversation doesn't belong to this brand.
    """
    supabase = get_supabase()
    try:
        # Verify ownership
        conv_result = (
            supabase.table("conversations")
            .select("id, brand_id")
            .eq("id", conversation_id)
            .single()
            .execute()
        )
        conv = conv_result.data
        if not conv or conv["brand_id"] != current_brand["id"]:
            raise HTTPException(status_code=403, detail="Access denied.")

        msgs_result = (
            supabase.table("messages")
            .select("*")
            .eq("conversation_id", conversation_id)
            .order("created_at", desc=False)
            .execute()
        )
        return msgs_result.data or []
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"[Conversations] Get messages error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to fetch messages.")


@router.post("/{conversation_id}/resolve")
async def resolve_conversation(
    conversation_id: str,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Mark a conversation as resolved.

    Args:
        conversation_id: UUID of the conversation.
        current_brand: Injected authenticated brand.

    Returns:
        Updated conversation dict.
    """
    supabase = get_supabase()
    try:
        result = (
            supabase.table("conversations")
            .update({"status": "resolved", "updated_at": datetime.now(timezone.utc).isoformat()})
            .eq("id", conversation_id)
            .eq("brand_id", current_brand["id"])
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Conversation not found.")
        return result.data[0]
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"[Conversations] Resolve error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to resolve conversation.")


@router.post("/{conversation_id}/takeover")
async def takeover_conversation(
    conversation_id: str,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Flag a conversation for human takeover.

    Args:
        conversation_id: UUID of the conversation.
        current_brand: Injected authenticated brand.

    Returns:
        Updated conversation dict.
    """
    supabase = get_supabase()
    try:
        result = (
            supabase.table("conversations")
            .update({"status": "human_takeover", "updated_at": datetime.now(timezone.utc).isoformat()})
            .eq("id", conversation_id)
            .eq("brand_id", current_brand["id"])
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Conversation not found.")
        return result.data[0]
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"[Conversations] Takeover error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to update conversation.")


@router.post("/{conversation_id}/reply")
async def reply_to_conversation(
    conversation_id: str,
    body: ReplyRequest,
    current_brand: dict = Depends(get_current_brand),
) -> dict:
    """Send a human-agent reply to a conversation.

    Args:
        conversation_id: UUID of the conversation.
        body: Reply payload with message text.
        current_brand: Injected authenticated brand.

    Returns:
        The saved message dict.
    """
    supabase = get_supabase()
    try:
        # Verify ownership and get conversation details
        conv_result = (
            supabase.table("conversations")
            .select("*")
            .eq("id", conversation_id)
            .eq("brand_id", current_brand["id"])
            .single()
            .execute()
        )
        conv = conv_result.data
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found.")

        # Save message
        msg_result = (
            supabase.table("messages")
            .insert({
                "conversation_id": conversation_id,
                "brand_id": current_brand["id"],
                "role": "human_agent",
                "content": body.message,
            })
            .execute()
        )
        saved_msg = msg_result.data[0]

        # Update conversation
        supabase.table("conversations").update({
            "last_message": body.message[:200],
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", conversation_id).execute()

        # Send via WhatsApp if channel is whatsapp
        if conv.get("channel") == "whatsapp" and conv.get("customer_phone"):
            wa_token = current_brand.get("whatsapp_token")
            wa_phone_id = current_brand.get("whatsapp_phone_id")
            if wa_token and wa_phone_id:
                await wa_service.send_text_message(
                    conv["customer_phone"], body.message, wa_phone_id, wa_token
                )

        return saved_msg
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"[Conversations] Reply error: {exc}")
        raise HTTPException(status_code=500, detail="Failed to send reply.")
