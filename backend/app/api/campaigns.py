"""
Campaigns API - Broadcast messaging and analytics.
"""
from datetime import datetime, timezone
import asyncio
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from app.core.database import get_supabase
from app.core.dependencies import get_current_brand
from app.models.campaign import CampaignCreate, CampaignUpdate
from app.services.whatsapp import send_text_message

router = APIRouter(prefix="/campaigns", tags=["campaigns"])

async def background_send_campaign(brand_id: str, campaign_id: str, message: str, audience: str):
    """
    Background worker to resolve audience and fire WhatsApp messages.
    """
    supabase = get_supabase()
    try:
        if audience == "all":
            # Just extract unique phones from all past conversations
            res = (supabase.table("conversations")
                   .select("customer_phone, channel")
                   .eq("brand_id", brand_id)
                   .execute())
            target_phones = set()
            for row in res.data:
                # Basic validation for phone number presence
                if row.get("channel") == "whatsapp" and row.get("customer_phone"):
                    target_phones.add(row["customer_phone"])
        else:
            target_phones = set()

        stats_sent = 0
        supabase.table("campaigns").update({"status": "sending"}).eq("id", campaign_id).execute()
        
        # Get brand WhatsApp config
        brand_res = supabase.table("brands").select("whatsapp_token, whatsapp_phone_id").eq("id", brand_id).single().execute()
        bdata = brand_res.data
        
        for phone in target_phones:
            if bdata.get("whatsapp_token") and bdata.get("whatsapp_phone_id"):
                try:
                    # Ensure a conversation exists for this phone
                    conv_res = (supabase.table("conversations")
                               .select("id")
                               .eq("brand_id", brand_id)
                               .eq("customer_phone", phone)
                               .execute())
                    
                    if conv_res.data:
                        conversation_id = conv_res.data[0]["id"]
                    else:
                        new_conv = (supabase.table("conversations")
                                   .insert({
                                       "brand_id": brand_id,
                                       "customer_phone": phone,
                                       "channel": "whatsapp",
                                       "status": "active"
                                   }).execute())
                        conversation_id = new_conv.data[0]["id"]

                    # Fire message
                    wa_message_id = await send_text_message(
                        phone_number=phone,
                        message=message,
                        phone_id=bdata["whatsapp_phone_id"],
                        token=bdata["whatsapp_token"]
                    )
                    
                    if wa_message_id:
                        # Log message in DB linked to campaign
                        supabase.table("messages").insert({
                            "conversation_id": conversation_id,
                            "brand_id": brand_id,
                            "role": "assistant",
                            "content": message,
                            "wa_message_id": wa_message_id,
                            "campaign_id": campaign_id,
                            "status": "sent"
                        }).execute()
                        stats_sent += 1
                        
                except Exception as e:
                    print(f"[Campaigns] Failed to send broadcast to {phone}: {e}")
            
            await asyncio.sleep(0.05)
            
        # Completion update
        supabase.table("campaigns").update({
            "status": "completed",
            "stats_sent": stats_sent,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }).eq("id", campaign_id).execute()

    except Exception as e:
        print(f"[Campaigns] Fatal error in background broadcast task: {e}")


@router.get("/")
async def list_campaigns(current_brand: dict = Depends(get_current_brand)):
    supabase = get_supabase()
    res = supabase.table("campaigns").select("*").eq("brand_id", current_brand["id"]).order("created_at", desc=True).execute()
    return res.data

@router.post("/")
async def create_campaign(body: CampaignCreate, current_brand: dict = Depends(get_current_brand)):
    supabase = get_supabase()
    payload = body.dict(exclude_none=True)
    payload["brand_id"] = current_brand["id"]
    if payload.get("scheduled_for"):
        payload["scheduled_for"] = payload["scheduled_for"].isoformat()
    res = supabase.table("campaigns").insert(payload).execute()
    return res.data[0]

@router.get("/{campaign_id}")
async def get_campaign(campaign_id: str, current_brand: dict = Depends(get_current_brand)):
    supabase = get_supabase()
    res = supabase.table("campaigns").select("*").eq("id", campaign_id).eq("brand_id", current_brand["id"]).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return res.data[0]

@router.patch("/{campaign_id}")
async def update_campaign(campaign_id: str, body: CampaignUpdate, current_brand: dict = Depends(get_current_brand)):
    supabase = get_supabase()
    payload = body.dict(exclude_none=True)
    if not payload:
        return await get_campaign(campaign_id, current_brand=current_brand)
    if payload.get("scheduled_for"):
        payload["scheduled_for"] = payload["scheduled_for"].isoformat()
    res = supabase.table("campaigns").update(payload).eq("id", campaign_id).eq("brand_id", current_brand["id"]).execute()
    return res.data[0]

@router.post("/{campaign_id}/send")
async def send_campaign(campaign_id: str, background_tasks: BackgroundTasks, current_brand: dict = Depends(get_current_brand)):
    supabase = get_supabase()
    res = supabase.table("campaigns").select("*").eq("id", campaign_id).eq("brand_id", current_brand["id"]).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Campaign not found")
    
    campaign = res.data[0]
    if campaign["status"] in ["sending", "completed"]:
        raise HTTPException(status_code=400, detail="Campaign is already active or finished")
        
    background_tasks.add_task(
        background_send_campaign,
        brand_id=current_brand["id"],
        campaign_id=campaign_id,
        message=campaign["message_template"],
        audience=campaign["audience_type"]
    )
    
    return {"status": "accepted", "message": "Campaign has started sending."}
