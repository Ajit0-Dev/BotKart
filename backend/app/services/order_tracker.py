"""
Order tracking orchestration — extracts order numbers from messages
and fetches order data from Shopify.
"""
import logging
import re
from typing import Optional

from app.services import shopify as shopify_service
from app.services import session_manager

logger = logging.getLogger(__name__)


def _extract_order_number(message: str) -> Optional[str]:
    """Try to extract an order number from the customer's message.

    Looks for patterns like #1234, order 1234, or standalone 4-6 digit numbers.

    Args:
        message: The raw customer message.

    Returns:
        Extracted order number string (digits only), or None if not found.
    """
    # Match #1234 or ORDER#1234 or order number 1234
    patterns = [
        r"#(\d{4,7})",           # #1234
        r"order[^\d]*(\d{4,7})", # order 1234, order no 1234
        r"\border\s*#?\s*(\d{4,7})\b",
        r"(\d{4,7})",            # any 4-7 digit number as fallback
    ]
    msg_lower = message.lower()
    for pattern in patterns:
        match = re.search(pattern, msg_lower)
        if match:
            return match.group(1)
    return None


def _format_order_context(order: dict) -> str:
    """Format a single order dict into a human-readable context string.

    Args:
        order: Normalised order dict from shopify_service.

    Returns:
        Formatted order summary string.
    """
    items_str = ", ".join(
        f"{item['title']} (x{item['quantity']})"
        for item in order.get("items", [])
    )
    lines = [
        f"Order Number: {order.get('order_number', 'N/A')}",
        f"Status: {order.get('status', 'Unknown').replace('_', ' ').title()}",
        f"Payment: {order.get('financial_status', 'Unknown').title()}",
        f"Items: {items_str or 'N/A'}",
        f"Total: ₹{order.get('total_price', '0')} {order.get('currency', 'INR')}",
        f"Ordered On: {order.get('created_at', '')[:10]}",
    ]
    if order.get("tracking_number"):
        lines.append(f"Tracking Number: {order['tracking_number']}")
    if order.get("tracking_url"):
        lines.append(f"Tracking URL: {order['tracking_url']}")
    return "\n".join(lines)


async def get_order_status(
    message: str,
    session_id: str,
    brand: dict,
) -> dict:
    """Orchestrate order status lookup for a customer message.

    Strategy:
    1. Try to extract an order number from the message.
    2. If found, fetch that specific order from Shopify.
    3. If not found, check session context for stored customer phone.
    4. If phone available, fetch last 3 orders by phone.
    5. Return formatted context string for the AI.

    Args:
        message: The customer's raw message.
        session_id: Current session/conversation ID.
        brand: The brand dict with Shopify credentials.

    Returns:
        Dict with: found (bool), context_string (str), order_data (dict or list).
    """
    shopify_domain = brand.get("shopify_domain")
    shopify_token = brand.get("shopify_access_token")

    if not shopify_domain or not shopify_token:
        return {
            "found": False,
            "context_string": "Shopify integration not configured for this brand.",
            "order_data": None,
        }

    # Step 1: Try order number extraction
    order_number = _extract_order_number(message)
    if order_number:
        logger.info(f"[OrderTracker] Extracted order number: {order_number}")
        try:
            order = await shopify_service.get_order_by_name(
                order_number, shopify_domain, shopify_token
            )
            if order:
                return {
                    "found": True,
                    "context_string": _format_order_context(order),
                    "order_data": order,
                }
        except Exception as exc:
            logger.error(f"[OrderTracker] Error fetching order #{order_number}: {exc}")

    # Step 2: Try customer phone from session context
    ctx = session_manager.get_context(session_id)
    customer_phone = ctx.get("customer_phone")
    if customer_phone:
        logger.info(f"[OrderTracker] Looking up orders by phone: {customer_phone}")
        try:
            orders = await shopify_service.get_orders_by_phone(
                customer_phone, shopify_domain, shopify_token
            )
            if orders:
                context_lines = []
                for i, order in enumerate(orders, 1):
                    context_lines.append(f"--- Order {i} ---")
                    context_lines.append(_format_order_context(order))
                context_string = "\n".join(context_lines)
                return {
                    "found": True,
                    "context_string": context_string,
                    "order_data": orders,
                }
        except Exception as exc:
            logger.error(f"[OrderTracker] Error fetching orders by phone: {exc}")

    return {
        "found": False,
        "context_string": (
            "Order not found. Please share your order number (e.g. #1001) "
            "so I can check the status for you."
        ),
        "order_data": None,
    }
