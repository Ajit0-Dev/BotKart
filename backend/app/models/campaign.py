"""
Pydantic models for Campaign entities
"""
from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel


class CampaignCreate(BaseModel):
    """Payload to create a new campaign."""
    name: str
    audience_type: str = "all"
    message_template: str
    status: str = "draft"
    scheduled_for: Optional[datetime] = None


class CampaignUpdate(BaseModel):
    """Payload to update an existing campaign."""
    name: Optional[str] = None
    audience_type: Optional[str] = None
    message_template: Optional[str] = None
    status: Optional[str] = None
    scheduled_for: Optional[datetime] = None


class CampaignResponse(BaseModel):
    """Campaign response model."""
    id: str
    brand_id: str
    name: str
    audience_type: str
    message_template: str
    status: str
    scheduled_for: Optional[datetime] = None
    stats_sent: int
    stats_delivered: int
    stats_read: int
    created_at: datetime
    updated_at: datetime
