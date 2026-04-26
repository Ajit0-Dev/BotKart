"""
WhatsApp Webhook endpoint — the main message processing pipeline.
Handles Meta webhook verification and incoming message processing.
"""
import asyncio
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Request, Response
from fastapi.responses import PlainTextResponse

from app.core.config import settings
from app.core.database import get_supabase
from app.services import whatsapp as wa_service
from app.services import session_manager
from app.services import ai_engine
from app.services import rag_engine
from app.services import order_tracker
from app.services import billing as billing_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/webhook", tags=["webhook"])


@router.get("")
async def verify_webhook(request: Request) -> Response:
    """Meta WhatsApp webhook verification endpoint.

    Meta sends a GET request with hub.mode, hub.challenge, and hub.verify_token.
    We must return hub.challenge as a plain integer response.
    """
    params = request.query_params
    mode = params.get("hub.mode")
    token = params.get("hub.verify_token")
    challenge = params.get("hub.challenge")

    if mode == "subscribe" and token == settings.WHATSAPP_VERIFY_TOKEN:
        logger.info("[Webhook] WhatsApp webhook verified successfully.")
        return PlainTextResponse(content=challenge, status_code=200)

    logger.warning(f"[Webhook] Verification failed. mode={mode}, token={token}")
    return PlainTextResponse(content="Forbidden", status_code=403)


@router.post("")
async def handle_webhook(request: Request) -> dict:
    """Process incoming WhatsApp messages.

    This is the main AI pipeline:
    1. Parse the webhook body.
    2. Find the brand from the phone ID.
    3. Get or create the conversation.
    4. Build AI context (order info / RAG).
    5. Generate AI response.
    6. Save messages and send the reply.

    Always returns 200 so Meta doesn't retry.
    """
    try:
        body = await request.json()
    except Exception:
        return {"status": "ok"}

    # Parse incoming status update (delivery receipts)
    entry = body.get("entry", [{}])[0]
    changes = entry.get("changes", [{}])[0]
    value = changes.get("value", {})
    statuses = value.get("statuses", [])
    
    if statuses:
        status_item = statuses[0]
        wa_message_id = status_item.get("id")
        status_val = status_item.get("status") # delivered, read, failed
        
        if wa_message_id and status_val:
            supabase = get_supabase()
            # Find the message by its meta ID
            msg_res = supabase.table("messages").select("id, campaign_id, status").eq("wa_message_id", wa_message_id).execute()
            if msg_res.data:
                msg = msg_res.data[0]
                # Update message status
                supabase.table("messages").update({"status": status_val}).eq("id", msg["id"]).execute()
                
                # If it belongs to a campaign, increment the campaign stats
                if msg.get("campaign_id"):
                    update_data = {}
                    if status_val == "delivered" and msg["status"] != "delivered":
                        update_data["stats_delivered"] = supabase.rpc("increment", {"row_id": msg["campaign_id"], "column_name": "stats_delivered", "amount": 1})
                    elif status_val == "read" and msg["status"] != "read":
                        update_data["stats_read"] = supabase.rpc("increment", {"row_id": msg["campaign_id"], "column_name": "stats_read", "amount": 1})
                    
                    if update_data:
                        # Note: Simple SQL update is safer than rpc if not using custom functions
                        if status_val == "delivered":
                            supabase.rpc('increment_campaign_delivered', {'campaign_id': msg["campaign_id"]}).execute()
                        elif status_val == "read":
                            supabase.rpc('increment_campaign_read', {'campaign_id': msg["campaign_id"]}).execute()

        return {"status": "ok"}

    # Parse incoming message
    msg_data = wa_service.parse_incoming_webhook(body)
    if msg_data is None:
        return {"status": "ok"}

    sender_phone = msg_data["sender_phone"]
    message_text = msg_data["message_text"]
    message_id = msg_data["message_id"]
    customer_name = msg_data.get("customer_name")
    receiving_phone_id = msg_data.get("receiving_phone_id", settings.WHATSAPP_PHONE_ID)

    # Mark as read (fire and forget)
    asyncio.create_task(
        wa_service.mark_as_read(message_id, receiving_phone_id, "")
    )

    try:
        supabase = get_supabase()

        # Find brand by WhatsApp phone ID
        brand_result = (
            supabase.table("brands")
            .select("*")
            .eq("whatsapp_phone_id", receiving_phone_id)
            .execute()
        )
        if not brand_result.data:
            logger.warning(f"[Webhook] No brand found for phone_id={receiving_phone_id}")
            return {"status": "ok"}
        brand = brand_result.data[0]

        # Get or create conversation
        conv_result = (
            supabase.table("conversations")
            .select("*")
            .eq("brand_id", brand["id"])
            .eq("customer_phone", sender_phone)
            .eq("status", "active")
            .order("updated_at", desc=True)
            .limit(1)
            .execute()
        )
        if conv_result.data:
            conversation = conv_result.data[0]
        else:
            new_conv = (
                supabase.table("conversations")
                .insert({
                    "brand_id": brand["id"],
                    "customer_phone": sender_phone,
                    "customer_name": customer_name,
                    "channel": "whatsapp",
                    "status": "active",
                    "message_count": 0,
                })
                .execute()
            )
            conversation = new_conv.data[0]

        conversation_id = conversation["id"]

        # Save incoming user message
        supabase.table("messages").insert({
            "conversation_id": conversation_id,
            "brand_id": brand["id"],
            "role": "user",
            "content": message_text,
            "wa_message_id": message_id,
        }).execute()

        # Get session history
        history = session_manager.get_history(conversation_id)

        # Store customer phone in session context for order tracking
        session_manager.set_context(conversation_id, "customer_phone", sender_phone)
        session_manager.set_context(conversation_id, "brand_name", brand.get("name", ""))
        session_manager.set_context(conversation_id, "bot_language", brand.get("bot_language", "hinglish"))

        # ── Quota check ──────────────────────────────────────────
        month_start = datetime.now(timezone.utc).replace(
            day=1, hour=0, minute=0, second=0, microsecond=0
        ).isoformat()
        quota_result = (
            supabase.table("conversations")
            .select("id", count="exact")
            .eq("brand_id", brand["id"])
            .gte("created_at", month_start)
            .execute()
        )
        month_count = quota_result.count or 0
        if not billing_service.check_conversation_quota(brand, month_count):
            plan_name = brand.get("plan", "free").capitalize()
            quota_msg = (
                f"Aapki {plan_name} plan ki monthly limit poori ho gayi hai. 🙏\n"
                "Bot responses filhaal pause hain.\n"
                "Brand owner se request karein ki plan upgrade karein: app.botkart.in"
            )
            await wa_service.send_text_message(sender_phone, quota_msg, receiving_phone_id, brand.get("whatsapp_token", settings.WHATSAPP_TOKEN))
            return {"status": "quota_exceeded"}
        # ── End quota check ──────────────────────────────────────

        # ── Flow Engine Check ──────────────────────────────────────
        from app.services import flow_executor
        flow_response = await flow_executor.process_flow(brand["id"], conversation_id, message_text)
        if flow_response:
            response_text = flow_response
            detected_intent = "FLOW_STEP"
            requires_human = False
            # Skip AI processing if flow handles it
        else:
            # Detect intent first to build relevant context
            intent = ai_engine.detect_intent(message_text)
            context: dict = {
                "brand_name": brand.get("name", ""),
                "bot_language": brand.get("bot_language", "hinglish"),
                "bot_voice_tone": brand.get("bot_voice_tone", 0.5),
                "sentiment_threshold": brand.get("sentiment_threshold", 0.3),
            }

            if intent == "ORDER_TRACKING" or intent == "CANCEL_ORDER":
                try:
                    order_result = await order_tracker.get_order_status(
                        message_text, conversation_id, brand
                    )
                    context["order_info"] = order_result.get("context_string", "")
                except Exception as exc:
                    logger.error(f"[Webhook] Order tracking error: {exc}")

            if intent == "PRODUCT_QUERY":
                try:
                    product_context = rag_engine.get_context_string(brand["id"], message_text)
                    context["product_info"] = product_context
                except Exception as exc:
                    logger.error(f"[Webhook] RAG error: {exc}")

            # Generate AI response
            ai_result = ai_engine.process_message(message_text, history, context)
            response_text = ai_result["response"]
            detected_intent = ai_result["intent"]
            requires_human = ai_result["requires_human"]
        # ── End Flow Engine Check ──────────────────────────────────

        # Save AI response to messages
        supabase.table("messages").insert({
            "conversation_id": conversation_id,
            "brand_id": brand["id"],
            "role": "assistant",
            "content": response_text,
            "intent": detected_intent,
        }).execute()

        # Update conversation
        new_status = "human_takeover" if requires_human else conversation.get("status", "active")
        supabase.table("conversations").update({
            "last_message": response_text[:200],
            "message_count": conversation.get("message_count", 0) + 2,
            "status": new_status,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", conversation_id).execute()

        # Update session
        session_manager.add_message(conversation_id, "user", message_text)
        session_manager.add_message(conversation_id, "assistant", response_text)

        # Send reply via WhatsApp
        wa_token = brand.get("whatsapp_token", settings.WHATSAPP_TOKEN)
        wa_phone_id = brand.get("whatsapp_phone_id", settings.WHATSAPP_PHONE_ID)
        await wa_service.send_text_message(sender_phone, response_text, wa_phone_id, wa_token)

    except Exception as exc:
        logger.error(f"[Webhook] Pipeline error: {exc}", exc_info=True)

    # Always return 200 to prevent Meta retries
    return {"status": "ok"}
