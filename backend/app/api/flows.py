"""
Flows API - Management of Visual Flow Builder graphs.
"""
from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from pydantic import BaseModel
from app.core.database import get_supabase
from app.core.dependencies import get_current_brand

router = APIRouter(prefix="/flows", tags=["flows"])

class FlowSchema(BaseModel):
    name: str
    graph_json: dict
    is_active: Optional[bool] = False

@router.get("/")
async def list_flows(current_brand: dict = Depends(get_current_brand)):
    supabase = get_supabase()
    res = supabase.table("flows").select("*").eq("brand_id", current_brand["id"]).execute()
    return res.data

@router.post("/")
async def save_flow(body: FlowSchema, current_brand: dict = Depends(get_current_brand)):
    supabase = get_supabase()
    
    # If this flow is being set to active, deactivate others for this brand
    if body.is_active:
        supabase.table("flows").update({"is_active": False}).eq("brand_id", current_brand["id"]).execute()
    
    payload = body.dict()
    payload["brand_id"] = current_brand["id"]
    
    res = supabase.table("flows").upsert(payload, on_conflict="brand_id, name").execute()
    return res.data[0]

@router.get("/{flow_id}")
async def get_flow(flow_id: str, current_brand: dict = Depends(get_current_brand)):
    supabase = get_supabase()
    res = supabase.table("flows").select("*").eq("id", flow_id).eq("brand_id", current_brand["id"]).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Flow not found")
    return res.data

@router.delete("/{flow_id}")
async def delete_flow(flow_id: str, current_brand: dict = Depends(get_current_brand)):
    supabase = get_supabase()
    supabase.table("flows").delete().eq("id", flow_id).eq("brand_id", current_brand["id"]).execute()
    return {"status": "deleted"}
