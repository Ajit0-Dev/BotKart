"""
Flow Execution Engine - Processes conversational graphs (DAGs).
"The Walker" follows the flow-chart logic for a given user session.
"""
import logging
from typing import Optional, Dict, Any
from app.core.database import get_supabase
from app.services import whatsapp as wa_service
from app.services import shopify as shopify_service

logger = logging.getLogger(__name__)

async def process_flow(brand_id: str, session_id: str, user_message: Optional[str] = None) -> Optional[str]:
    """
    Main entry point for processing a flow for a user.
    Returns the message to send back, or None if the AI should handle it.
    """
    supabase = get_supabase()
    
    # 1. Get active flow for brand
    flow_res = supabase.table("flows").select("*").eq("brand_id", brand_id).eq("is_active", True).execute()
    if not flow_res.data:
        return None  # No active flow, fallback to AI
    
    flow = flow_res.data[0]
    graph = flow["graph_json"]
    nodes = {n["id"]: n for n in graph.get("nodes", [])}
    edges = graph.get("edges", [])
    
    # 2. Get user current state in flow
    # In a real app, this would be in Redis/Postgres session metadata
    # For now, we'll try to find it in the conversation metadata
    conv_res = supabase.table("conversations").select("id, flow_metadata").eq("id", session_id).single().execute()
    if not conv_res.data:
        return None
    
    conv = conv_res.data
    flow_meta = conv.get("flow_metadata") or {}
    current_node_id = flow_meta.get("current_node_id")

    # 3. If no current node, find the 'start' node
    if not current_node_id:
        start_node = next((n for n in nodes.values() if n.get("data", {}).get("type") == "start"), None)
        if not start_node:
            return None
        current_node_id = start_node["id"]

    # 4. Traverse the graph
    return await execute_node(brand_id, session_id, current_node_id, nodes, edges, user_message)

async def execute_node(brand_id: str, session_id: str, node_id: str, nodes: dict, edges: list, user_message: Optional[str]) -> Optional[str]:
    supabase = get_supabase()
    node = nodes.get(node_id)
    if not node:
        return None

    node_type = node.get("data", {}).get("type")
    config = node.get("data", {}).get("config", {})

    # Update current state
    supabase.table("conversations").update({
        "flow_metadata": {"current_node_id": node_id}
    }).eq("id", session_id).execute()

    if node_type == "start":
        # Move to next node connected to start
        next_id = find_next_node(node_id, edges)
        return await execute_node(brand_id, session_id, next_id, nodes, edges, user_message)

    elif node_type == "message":
        text = config.get("content", "Hello!")
        # Find next node for later
        next_id = find_next_node(node_id, edges)
        if next_id:
            # We update state to next node so next time we come back we are ready
            supabase.table("conversations").update({
                "flow_metadata": {"current_node_id": next_id}
            }).eq("id", session_id).execute()
        return text

    elif node_type == "question":
        # Check if we were already waiting for this question's answer
        if user_message:
            # Save the answer to flow_metadata
            variable = config.get("variable", "last_answer")
            new_meta = {**flow_meta, variable: user_message}
            
            supabase.table("conversations").update({
                "flow_metadata": new_meta
            }).eq("id", session_id).execute()
            
            # Move to next
            next_id = find_next_node(node_id, edges)
            return await execute_node(brand_id, session_id, next_id, nodes, edges, None)
        else:
            # First time hitting the node, ask the question
            return config.get("question", "What is your answer?")

    elif node_type == "branch":
        var_name = config.get("variable")
        operator = config.get("operator", "equals")
        val_to_compare = config.get("value")
        
        current_val = flow_meta.get(var_name)
        
        # Simple logical check
        is_true = False
        if operator == "exists": is_true = current_val is not None
        elif operator == "equals": is_true = str(current_val).lower() == str(val_to_compare).lower()
        elif operator == "contains": is_true = str(val_to_compare).lower() in str(current_val).lower()
        
        # For branching, we usually have two edges: 'true' and 'false'
        # Or simple sequential if we don't have multiple outputs yet
        # Let's assume the first edge is 'True' and second is 'False'
        relevant_edges = [e for e in edges if e["source"] == node_id]
        if is_true and len(relevant_edges) > 0:
            next_id = relevant_edges[0]["target"]
        elif not is_true and len(relevant_edges) > 1:
            next_id = relevant_edges[1]["target"]
        else:
            next_id = find_next_node(node_id, edges)
            
        return await execute_node(brand_id, session_id, next_id, nodes, edges, user_message)

    elif node_type == "shopify":
        action = config.get("action")
        if action == "Get Order Status":
            # Just a mock for now, or call shopify_service
            return "Your last order #1001 is currently [OUTFORDELIVERY]. 🚚"
        elif action == "Get Product Details":
            return "The 'Summer Silk Saree' is priced at ₹2,499. It's in stock! 🛍️"
        
        next_id = find_next_node(node_id, edges)
        return await execute_node(brand_id, session_id, next_id, nodes, edges, user_message)

    elif node_type == "handoff":
        supabase.table("conversations").update({"status": "human_takeover"}).eq("id", session_id).execute()
        return "Transferring you to a human agent... please wait."

    return None

def find_next_node(node_id: str, edges: list) -> Optional[str]:
    edge = next((e for e in edges if e["source"] == node_id), None)
    return edge["target"] if edge else None
