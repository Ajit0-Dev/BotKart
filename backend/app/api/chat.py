"""
Web chat endpoint — used by the embeddable web widget.
Public endpoint, no JWT required.
"""
import logging
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.core.database import get_supabase
from app.services import ai_engine, session_manager, rag_engine

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/chat", tags=["chat"])


class ChatRequest(BaseModel):
    """Request body for web chat."""
    message: str
    session_id: str | None = None
    brand_id: str
    context: dict = {}


@router.post("")
async def web_chat(body: ChatRequest) -> dict:
    """Handle a web widget chat message.

    Args:
        body: Chat message payload with brand_id and optional session_id.

    Returns:
        Dict with intent, response, requires_human, and session_id.

    Raises:
        HTTPException 404: If the brand_id is not found.
        HTTPException 500: On processing error.
    """
    supabase = get_supabase()

    # Fetch brand
    try:
        brand_result = (
            supabase.table("brands")
            .select("*")
            .eq("id", body.brand_id)
            .single()
            .execute()
        )
        brand = brand_result.data
        if not brand:
            raise HTTPException(status_code=404, detail="Brand not found.")
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"[Chat] Brand lookup failed: {exc}")
        raise HTTPException(status_code=500, detail="Failed to fetch brand.")

    # Session management
    session_id = body.session_id or str(uuid.uuid4())
    history = session_manager.get_history(session_id)

    # Build context
    context: dict = {
        "brand_name": brand.get("name", ""),
        "bot_language": brand.get("bot_language", "hinglish"),
    }
    context.update(body.context)

    # Detect intent for RAG
    intent = ai_engine.detect_intent(body.message)
    if intent == "PRODUCT_QUERY":
        try:
            product_context = rag_engine.get_context_string(brand["id"], body.message)
            context["product_info"] = product_context
        except Exception as exc:
            logger.error(f"[Chat] RAG error: {exc}")

    # Process message
    try:
        result = ai_engine.process_message(body.message, history, context)
    except Exception as exc:
        logger.error(f"[Chat] AI processing error: {exc}")
        raise HTTPException(status_code=500, detail="AI processing failed.")

    # Save to database
    try:
        # Find or create web conversation
        conv_key = f"web_{session_id}"
        conv_result = (
            supabase.table("conversations")
            .select("*")
            .eq("brand_id", brand["id"])
            .eq("customer_phone", conv_key)
            .eq("channel", "web")
            .execute()
        )
        if conv_result.data:
            conversation_id = conv_result.data[0]["id"]
            # Update conversation
            supabase.table("conversations").update({
                "last_message": result["response"][:200],
                "message_count": conv_result.data[0].get("message_count", 0) + 2,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }).eq("id", conversation_id).execute()
        else:
            new_conv = (
                supabase.table("conversations")
                .insert({
                    "brand_id": brand["id"],
                    "customer_phone": conv_key,
                    "channel": "web",
                    "status": "active",
                    "message_count": 2,
                    "last_message": result["response"][:200],
                })
                .execute()
            )
            conversation_id = new_conv.data[0]["id"]

        # Save messages
        supabase.table("messages").insert([
            {
                "conversation_id": conversation_id,
                "brand_id": brand["id"],
                "role": "user",
                "content": body.message,
            },
            {
                "conversation_id": conversation_id,
                "brand_id": brand["id"],
                "role": "assistant",
                "content": result["response"],
                "intent": result["intent"],
            },
        ]).execute()
    except Exception as exc:
        logger.error(f"[Chat] DB save error: {exc}")
        # Continue — don't fail the user response over a DB error

    # Update session
    session_manager.add_message(session_id, "user", body.message)
    session_manager.add_message(session_id, "assistant", result["response"])

    return {
        "intent": result["intent"],
        "response": result["response"],
        "requires_human": result["requires_human"],
        "session_id": session_id,
    }
