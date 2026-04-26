"""
Redis-backed session manager for conversation history and context.
Falls back to in-memory storage if Redis is unavailable (development mode).
"""
import json
import logging
import time
from typing import Any

logger = logging.getLogger(__name__)

SESSION_TIMEOUT: int = 1800  # 30 minutes
MAX_TURNS: int = 20

# Redis client (lazy initialized)
_redis_client = None


def _get_redis():
    """Return cached Redis client, or None if unavailable."""
    global _redis_client
    if _redis_client is not None:
        return _redis_client
    try:
        import redis
        from app.core.config import settings
        client = redis.from_url(settings.REDIS_URL, decode_responses=True, socket_timeout=2)
        client.ping()
        _redis_client = client
        logger.info("[Session] Redis connected successfully")
        return _redis_client
    except Exception as exc:
        logger.warning(f"[Session] Redis unavailable, using in-memory fallback: {exc}")
        return None


# In-memory fallback
_fallback: dict[str, dict] = {}


# ============================================================
# Internal helpers
# ============================================================

def _key(session_id: str) -> str:
    return f"botkart:session:{session_id}"


def _get_session_data(session_id: str) -> dict:
    """Load session from Redis or fallback."""
    r = _get_redis()
    if r:
        try:
            raw = r.get(_key(session_id))
            if raw:
                return json.loads(raw)
        except Exception as exc:
            logger.error(f"[Session] Redis get error: {exc}")
    # Fallback
    return _fallback.get(session_id, {})


def _save_session_data(session_id: str, data: dict) -> None:
    """Persist session to Redis or fallback."""
    data["last_active"] = time.time()
    r = _get_redis()
    if r:
        try:
            r.setex(_key(session_id), SESSION_TIMEOUT, json.dumps(data))
            return
        except Exception as exc:
            logger.error(f"[Session] Redis set error: {exc}")
    # Fallback
    _fallback[session_id] = data


def _init_session(session_id: str) -> dict:
    """Load or create a session."""
    data = _get_session_data(session_id)
    if not data:
        data = {"history": [], "last_active": time.time(), "context": {}}
    return data


# ============================================================
# Public API (same interface as the old in-memory manager)
# ============================================================

def get_session(session_id: str) -> dict:
    """Return the full session dict for a given session_id."""
    return _init_session(session_id)


def add_message(session_id: str, role: str, content: str) -> None:
    """Append a message turn to the session history.

    Trims oldest turns if history exceeds MAX_TURNS.

    Args:
        session_id: The session to update.
        role: One of 'user' or 'assistant'.
        content: The message text.
    """
    data = _init_session(session_id)
    data["history"].append({"role": role, "content": content})
    if len(data["history"]) > MAX_TURNS:
        data["history"] = data["history"][-MAX_TURNS:]
    _save_session_data(session_id, data)


def get_history(session_id: str) -> list[dict]:
    """Return the message history for a session."""
    return _init_session(session_id).get("history", [])


def set_context(session_id: str, key: str, value: Any) -> None:
    """Store an arbitrary context value for a session."""
    data = _init_session(session_id)
    data["context"][key] = value
    _save_session_data(session_id, data)


def get_context(session_id: str) -> dict:
    """Return the full context dict for a session."""
    return _init_session(session_id).get("context", {})


def clear_session(session_id: str) -> None:
    """Remove a session entirely from the store."""
    r = _get_redis()
    if r:
        try:
            r.delete(_key(session_id))
        except Exception:
            pass
    _fallback.pop(session_id, None)


def cleanup_expired_sessions() -> int:
    """Remove expired in-memory fallback sessions (Redis TTL handles its own expiry)."""
    now = time.time()
    expired = [
        sid for sid, data in _fallback.items()
        if now - data.get("last_active", 0) > SESSION_TIMEOUT
    ]
    for sid in expired:
        del _fallback[sid]
    return len(expired)
