"""
BotKart FastAPI application entry point.
"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.api import auth, brands, chat, conversations, analytics, webhook, health, billing, campaigns, flows, widget

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """App lifespan events."""
    logger.info(f"🚀 Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    yield
    logger.info(f"👋 Shutting down {settings.APP_NAME}")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered WhatsApp + Web Chat SaaS for Indian D2C brands.",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ============================================================
# CORS Middleware
# ============================================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# Global Exception Handler
# ============================================================
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catch any unhandled exceptions and return a clean JSON error."""
    logger.error(f"Unhandled exception on {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again."},
    )

# ============================================================
# Routers
# ============================================================
PREFIX = "/api/v1"
app.include_router(health.router)
app.include_router(auth.router, prefix=PREFIX)
app.include_router(brands.router, prefix=PREFIX)
app.include_router(chat.router, prefix=PREFIX)
app.include_router(conversations.router, prefix=PREFIX)
app.include_router(analytics.router, prefix=PREFIX)
app.include_router(webhook.router, prefix=PREFIX)
app.include_router(billing.router, prefix=PREFIX)
app.include_router(campaigns.router, prefix=PREFIX)
app.include_router(flows.router, prefix=PREFIX)
app.include_router(widget.router, prefix=PREFIX)

# ============================================================
# Root endpoint
# ============================================================
@app.get("/")
async def root() -> dict:
    """Root endpoint with API info and links."""
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs",
        "redoc": "/redoc",
        "health": "/health",
        "api": PREFIX,
    }
