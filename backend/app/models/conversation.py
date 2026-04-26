"""
Pydantic models for Conversation and Message entities
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class MessageResponse(BaseModel):
    """Single message in a conversation."""
    id: str
    conversation_id: str
    brand_id: Optional[str] = None
    role: str  # user, assistant, human_agent
    content: str
    intent: Optional[str] = None
    wa_message_id: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ConversationResponse(BaseModel):
    """Conversation summary shown in list view."""
    id: str
    brand_id: str
    customer_phone: str
    customer_name: Optional[str] = None
    channel: str
    status: str  # active, resolved, human_takeover
    last_message: Optional[str] = None
    message_count: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ReplyRequest(BaseModel):
    """Body for human-agent reply to a conversation."""
    message: str
