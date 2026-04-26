"""
AI Engine — intent detection and response generation using Groq LLM.
Handles multilingual (Hindi, English, Hinglish) customer support conversations.
"""
import json
import logging
from typing import Any

from groq import Groq
from app.core.config import settings

logger = logging.getLogger(__name__)

# Lazy client initialization
_groq_client: Groq | None = None


def _get_client() -> Groq:
    """Return a cached Groq client."""
    global _groq_client
    if _groq_client is None:
        _groq_client = Groq(api_key=settings.GROQ_API_KEY)
    return _groq_client


# ============================================================
# INTENTS
# ============================================================
INTENTS = [
    "ORDER_TRACKING",
    "RETURN_REQUEST",
    "PRODUCT_QUERY",
    "COMPLAINT",
    "GREETING",
    "HUMAN_HANDOFF",
    "COD_QUERY",
    "CANCEL_ORDER",
    "OTHER",
]

# ============================================================
# SYSTEM PROMPT
# ============================================================
SYSTEM_PROMPT = """You are a friendly AI customer support agent for an Indian D2C brand.
You are chatting with customers on WhatsApp. Be warm, helpful, concise.
Reply in the same language the customer uses: Hindi, Hinglish, or English.
Keep replies short — max 3-4 lines. This is WhatsApp not email.
Use natural Indian conversational tone.
If a customer is angry, empathize first, then solve.
Never make up order status or product info — only use data given to you.
If you cannot help, offer to connect them to a human agent."""

INTENT_PROMPT = f"""You are an intent classifier for a D2C e-commerce chatbot.
Classify the following customer message into exactly one of these intents:
{", ".join(INTENTS)}

Rules:
- Reply with ONLY the intent label — no explanation, no punctuation.
- If unsure, use OTHER.

Examples:
"mera order kahan hai" -> ORDER_TRACKING
"return karna hai" -> RETURN_REQUEST
"kya blue colour mein hai" -> PRODUCT_QUERY
"bahut bura service" -> COMPLAINT
"hi hello" -> GREETING
"human se baat karo" -> HUMAN_HANDOFF
"COD available hai?" -> COD_QUERY
"order cancel karo" -> CANCEL_ORDER
"""


def detect_intent(message: str) -> str:
    """Detect the intent of a customer message.

    Uses the Groq LLM with temperature=0 to return a consistent label.

    Args:
        message: The raw customer message text.

    Returns:
        One of the predefined intent strings. Falls back to "OTHER" on error.
    """
    try:
        client = _get_client()
        completion = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {"role": "system", "content": INTENT_PROMPT},
                {"role": "user", "content": message},
            ],
            temperature=0,
            max_tokens=20,
        )
        label = completion.choices[0].message.content.strip().upper()
        if label in INTENTS:
            return label
        # Try to match partial
        for intent in INTENTS:
            if intent in label:
                return intent
        return "OTHER"
    except Exception as exc:
        logger.error(f"[AI] Intent detection failed: {exc}")
        return "OTHER"


def get_sentiment_score(message: str) -> float:
    """Analyze customer sentiment.
    
    Returns a score from 0.0 (Extremely Angry/Frustrated) to 1.0 (Happy/Neutral).
    """
    try:
        client = _get_client()
        prompt = """Analyze the sentiment of this customer message. 
        Return ONLY a decimal number between 0.0 and 1.0.
        0.0 = Extremely angry, abusive, or highly frustrated.
        0.5 = Neutral or simple query.
        1.0 = Very happy or appreciative.
        
        Rules: Reply with ONLY the number."""
        
        completion = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {"role": "system", "content": prompt},
                {"role": "user", "content": message},
            ],
            temperature=0,
            max_tokens=10,
        )
        score_str = completion.choices[0].message.content.strip()
        return float(score_str)
    except Exception:
        return 0.5  # Neutral fallback


def generate_response(
    message: str,
    intent: str,
    context: dict[str, Any] | None = None,
    history: list[dict] | None = None,
) -> str:
    """Generate a customer-facing response from the LLM.

    Args:
        message: The customer's latest message.
        intent: Detected intent label.
        context: Optional context dict containing order info, product info, etc.
        history: Optional list of previous {role, content} message turns.

    Returns:
        AI-generated response string. Returns a fallback message on error.
    """
    context = context or {}
    history = history or []

    # Build context injection
    context_parts: list[str] = []
    if context.get("order_info"):
        context_parts.append(f"ORDER INFORMATION:\n{context['order_info']}")
    if context.get("product_info"):
        context_parts.append(f"PRODUCT/CATALOGUE INFORMATION:\n{context['product_info']}")
    if context.get("brand_name"):
        context_parts.append(f"Brand name: {context['brand_name']}")
        if lang_note:
            context_parts.append(lang_note)

    # Voice Tone Tuning (0.0=Professional, 1.0=Enthusiastic)
    tone_value = context.get("bot_voice_tone", 0.5)
    tone_instruction = "TONE INSTRUCTION: You are strictly professional, formal, and concise. Avoid emojis."
    if tone_value > 0.4 and tone_value <= 0.7:
        tone_instruction = "TONE INSTRUCTION: You are friendly, helpful, and warm. Use 1-2 emojis per message."
    elif tone_value > 0.7:
        tone_instruction = "TONE INSTRUCTION: You are highly enthusiastic, casual, and relatable. Use multiple relevant emojis."
    
    context_parts.append(tone_instruction)

    system = SYSTEM_PROMPT
    if context_parts:
        system += "\n\n" + "\n\n".join(context_parts)

    # Build message list: use last 6 turns of history
    recent_history = history[-12:]  # 6 turns * 2 messages
    messages: list[dict] = [{"role": "system", "content": system}]
    for turn in recent_history:
        if turn.get("role") in ("user", "assistant"):
            messages.append({"role": turn["role"], "content": turn["content"]})
    messages.append({"role": "user", "content": message})

    try:
        client = _get_client()
        completion = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=messages,
            temperature=0.7,
            max_tokens=300,
        )
        return completion.choices[0].message.content.strip()
    except Exception as exc:
        logger.error(f"[AI] Response generation failed: {exc}")
        return (
            "Sorry, I'm having trouble processing your request right now. "
            "Please try again in a moment, or type 'human' to speak with an agent."
        )


def process_message(
    message: str,
    history: list[dict] | None = None,
    context: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Full pipeline: detect intent, generate response, check for human handoff.

    Args:
        message: The customer's message.
        history: Conversation history list.
        context: Optional context (order data, product data, etc.).

    Returns:
        Dict with keys: intent, response, requires_human, confidence.
    """
    history = history or []
    context = context or {}

    intent = detect_intent(message)
    sentiment = get_sentiment_score(message)
    threshold = context.get("sentiment_threshold", 0.3)
    
    requires_human = (intent == "HUMAN_HANDOFF") or (sentiment < threshold)

    # For human handoff, respond empathetically then set flag
    if requires_human:
        # If triggered by sentiment, give a more specific empathy response
        if sentiment < threshold:
            response = (
                "Sincere apologies for the frustration. I can see you're having a tough time. "
                "Main abhi aapko apne human senior se connect kar raha hun jo isse turant resolve karenge. 🙏"
            )
        else:
            response = (
                "Bilkul! Main aapko abhi ek human agent se connect kar raha hun. "
                "Please wait kar rahein — agent aapke saath jald hi connect honge. 🙏"
            )
        return {
            "intent": intent,
            "response": response,
            "requires_human": True,
            "confidence": 1.0,
            "sentiment": sentiment
        }

    # Check message text for explicit human request keywords
    human_keywords = ["human", "agent", "representative", "insaan", "banda", "real person", "aadmi"]
    if any(kw in message.lower() for kw in human_keywords):
        return {
            "intent": "HUMAN_HANDOFF",
            "response": "Samajh gaya! Main aapko human agent se connect karta hun. 🙏",
            "requires_human": True,
            "confidence": 1.0,
            "sentiment": sentiment
        }

    response = generate_response(message, intent, context, history)

    return {
        "intent": intent,
        "response": response,
        "requires_human": False,
        "confidence": 0.9,
        "sentiment": sentiment
    }
