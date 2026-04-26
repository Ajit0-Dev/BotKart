"""
Meta WhatsApp Cloud API integration.
Handles sending messages, parsing incoming webhooks, and marking messages as read.
"""
import logging
from typing import Optional

import httpx
from app.core.config import settings

logger = logging.getLogger(__name__)

TIMEOUT = 10.0  # seconds


async def send_text_message(
    phone_number: str,
    message: str,
    phone_id: str,
    token: str,
) -> Optional[str]:
    """Send a plain text message via the WhatsApp Cloud API.

    Args:
        phone_number: Recipient's phone number in international format (no +).
        message: Text content to send.
        phone_id: WhatsApp Phone Number ID from Meta.
        token: WhatsApp API access token.

    Returns:
        The Meta Message ID string if successfully sent, None otherwise.
    """
    url = f"{settings.WHATSAPP_API_URL}/{phone_id}/messages"
    payload = {
        "messaging_product": "whatsapp",
        "recipient_type": "individual",
        "to": phone_number,
        "type": "text",
        "text": {"preview_url": False, "body": message},
    }
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.post(url, json=payload, headers=headers)
            resp.raise_for_status()
            data = resp.json()
            message_id = data.get("messages", [{}])[0].get("id")
            logger.info(f"[WA] Message sent to {phone_number}: {message_id}")
            return message_id
    except httpx.HTTPStatusError as exc:
        logger.error(
            f"[WA] HTTP error sending to {phone_number}: {exc.response.status_code} — {exc.response.text}"
        )
    except Exception as exc:
        logger.error(f"[WA] Unexpected error sending to {phone_number}: {exc}")
    return None


async def send_template_message(
    phone_number: str,
    template_name: str,
    params: list[str],
    phone_id: str,
    token: str,
) -> bool:
    """Send a WhatsApp template (HSM) message.

    Args:
        phone_number: Recipient's phone number.
        template_name: Approved template name in Meta.
        params: List of parameter strings for the template body.
        phone_id: WhatsApp Phone Number ID.
        token: WhatsApp API access token.

    Returns:
        True if successfully sent, False otherwise.
    """
    url = f"{settings.WHATSAPP_API_URL}/{phone_id}/messages"
    components = []
    if params:
        components.append({
            "type": "body",
            "parameters": [{"type": "text", "text": p} for p in params],
        })
    payload = {
        "messaging_product": "whatsapp",
        "to": phone_number,
        "type": "template",
        "template": {
            "name": template_name,
            "language": {"code": "en_US"},
            "components": components,
        },
    }
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.post(url, json=payload, headers=headers)
            resp.raise_for_status()
            return True
    except httpx.HTTPStatusError as exc:
        logger.error(
            f"[WA] Template error for {phone_number}: {exc.response.status_code} — {exc.response.text}"
        )
    except Exception as exc:
        logger.error(f"[WA] Template unexpected error for {phone_number}: {exc}")
    return False


def parse_incoming_webhook(body: dict) -> Optional[dict]:
    """Parse a raw WhatsApp webhook payload and extract message data.

    Ignores delivery status updates, read receipts, and non-text messages.

    Args:
        body: The raw JSON dict from Meta's webhook POST request.

    Returns:
        Dict with sender_phone, message_text, message_id, timestamp, message_type
        or None if the payload is not a processable inbound text message.
    """
    try:
        entry = body.get("entry", [{}])[0]
        changes = entry.get("changes", [{}])[0]
        value = changes.get("value", {})
        messages = value.get("messages", [])

        if not messages:
            return None  # Status update or non-message event

        msg = messages[0]
        msg_type = msg.get("type")

        # Only process text messages
        if msg_type != "text":
            logger.info(f"[WA] Non-text message type '{msg_type}' — skipping.")
            return None

        sender_phone = msg.get("from", "")
        message_text = msg.get("text", {}).get("body", "")
        message_id = msg.get("id", "")
        timestamp = msg.get("timestamp", "")

        # Extract phone number metadata
        contacts = value.get("contacts", [{}])
        customer_name = contacts[0].get("profile", {}).get("name") if contacts else None

        # The phone_id receiving the message
        metadata = value.get("metadata", {})
        receiving_phone_id = metadata.get("phone_number_id", "")

        if not sender_phone or not message_text:
            return None

        return {
            "sender_phone": sender_phone,
            "message_text": message_text,
            "message_id": message_id,
            "timestamp": timestamp,
            "type": msg_type,
            "customer_name": customer_name,
            "receiving_phone_id": receiving_phone_id,
        }
    except Exception as exc:
        logger.error(f"[WA] Failed to parse webhook body: {exc}")
        return None


async def mark_as_read(message_id: str, phone_id: str, token: str) -> None:
    """Mark a WhatsApp message as read.

    Args:
        message_id: The WA message ID to mark as read.
        phone_id: WhatsApp Phone Number ID.
        token: WhatsApp API access token.
    """
    url = f"{settings.WHATSAPP_API_URL}/{phone_id}/messages"
    payload = {
        "messaging_product": "whatsapp",
        "status": "read",
        "message_id": message_id,
    }
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            await client.post(url, json=payload, headers=headers)
    except Exception as exc:
        logger.warning(f"[WA] Failed to mark message as read: {exc}")
