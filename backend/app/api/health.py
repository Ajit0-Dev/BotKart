"""
Health check endpoint
"""
from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check() -> dict:
    """Basic liveness probe.

    Returns:
        Dict with status and service name.
    """
    return {"status": "ok", "service": "BotKart API"}
