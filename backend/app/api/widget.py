from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.flow_executor import process_flow
from app.core.database import get_supabase

router = APIRouter(prefix="/widget", tags=["widget"])

class WidgetMessage(BaseModel):
    brand_id: str
    session_id: str
    message: str

@router.post("/message")
async def handle_widget_message(body: WidgetMessage):
    """
    Handle messages coming from the Web Chat Widget.
    It reuses the same 'The Walker' engines as WhatsApp.
    """
    try:
        # We prefix the session_id to distinguish web vs whatsapp in logs/db if needed
        full_session_id = f"web_{body.session_id}"
        
        # Call the unified Flow Executor (Day 4 engine)
        response = await process_flow(
            brand_id=body.brand_id,
            session_id=full_session_id,
            user_message=body.message
        )
        
        # If no flow is active, provide a fallback AI response (or default)
        if not response:
            response = "Thank you for reaching out! Our team will get back to you shortly."
            
        return {"response": response}
        
    except Exception as e:
        print(f"Widget error: {e}")
        return {"response": "I am having trouble processing your request right now."}

@router.get("/settings/{brand_id}")
async def get_widget_settings(brand_id: str):
    """Get customized settings for the widget (colors, welcome msg, etc)"""
    supabase = get_supabase()
    res = supabase.table("brands").select("brand_name, brand_color").eq("id", brand_id).single().execute()
    return res.data
