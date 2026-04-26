"""
Shopify Admin REST API integration.
Handles order lookup, product search, and catalogue sync.
"""
import logging
from typing import Optional

import httpx
from app.core.config import settings

logger = logging.getLogger(__name__)
TIMEOUT = 15.0


def _base_url(shopify_domain: str) -> str:
    """Build Shopify Admin REST base URL."""
    domain = shopify_domain.strip().rstrip("/")
    return f"https://{domain}/admin/api/{settings.SHOPIFY_API_VERSION}"


def _headers(access_token: str) -> dict:
    """Build Shopify API request headers."""
    return {"X-Shopify-Access-Token": access_token, "Content-Type": "application/json"}


def _format_order(order: dict) -> dict:
    """Normalize a raw Shopify order dict into a standardised response."""
    line_items = [
        {
            "title": item.get("title", ""),
            "quantity": item.get("quantity", 1),
            "price": item.get("price", "0"),
        }
        for item in order.get("line_items", [])
    ]
    # Extract tracking info
    tracking_number = None
    tracking_url = None
    fulfillments = order.get("fulfillments", [])
    if fulfillments:
        tracking_number = fulfillments[0].get("tracking_number")
        tracking_url = fulfillments[0].get("tracking_url")

    shipping_address = order.get("shipping_address") or {}
    customer = order.get("customer") or {}
    customer_name = customer.get("first_name", "") + " " + customer.get("last_name", "")

    return {
        "order_number": order.get("name", ""),
        "status": order.get("fulfillment_status") or "unfulfilled",
        "financial_status": order.get("financial_status", ""),
        "items": line_items,
        "tracking_number": tracking_number,
        "tracking_url": tracking_url,
        "estimated_delivery": None,  # Shopify REST doesn't expose this by default
        "customer_name": customer_name.strip() or None,
        "created_at": order.get("created_at", ""),
        "total_price": order.get("total_price", "0"),
        "currency": order.get("currency", "INR"),
    }


async def get_order_by_name(
    order_name: str, shopify_domain: str, access_token: str
) -> Optional[dict]:
    """Fetch a single Shopify order by order name/number.

    Args:
        order_name: The order name/number, e.g. '#1001' or '1001'.
        shopify_domain: The store's myshopify.com domain.
        access_token: Shopify Admin API access token.

    Returns:
        Normalised order dict, or None if not found or on error.
    """
    # Normalise order name
    name = order_name.strip().lstrip("#")
    url = f"{_base_url(shopify_domain)}/orders.json"
    params = {"name": f"#{name}", "status": "any", "limit": 1}
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.get(url, params=params, headers=_headers(access_token))
            resp.raise_for_status()
            orders = resp.json().get("orders", [])
            if not orders:
                return None
            return _format_order(orders[0])
    except httpx.HTTPStatusError as exc:
        logger.error(f"[Shopify] HTTP error fetching order {order_name}: {exc.response.status_code}")
    except Exception as exc:
        logger.error(f"[Shopify] Error fetching order {order_name}: {exc}")
    return None


async def get_orders_by_phone(
    phone: str, shopify_domain: str, access_token: str
) -> list[dict]:
    """Fetch the last 3 orders for a customer by phone number.

    Args:
        phone: Customer's phone number.
        shopify_domain: The store's myshopify.com domain.
        access_token: Shopify Admin API access token.

    Returns:
        List of normalised order dicts (up to 3), or empty list on error.
    """
    url = f"{_base_url(shopify_domain)}/orders.json"
    # Try with full phone and stripped versions
    params = {"phone": phone, "status": "any", "limit": 3}
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.get(url, params=params, headers=_headers(access_token))
            resp.raise_for_status()
            orders = resp.json().get("orders", [])
            return [_format_order(o) for o in orders[:3]]
    except httpx.HTTPStatusError as exc:
        logger.error(f"[Shopify] HTTP error fetching orders by phone: {exc.response.status_code}")
    except Exception as exc:
        logger.error(f"[Shopify] Error fetching orders by phone: {exc}")
    return []


async def get_product_by_name(
    query: str, shopify_domain: str, access_token: str
) -> list[dict]:
    """Search products by title keyword.

    Args:
        query: Search keyword(s) to match against product titles.
        shopify_domain: The store's myshopify.com domain.
        access_token: Shopify Admin API access token.

    Returns:
        List of product dicts with title, variants, price, availability, description,
        and images. Empty list on error.
    """
    url = f"{_base_url(shopify_domain)}/products.json"
    params = {"title": query, "limit": 5, "status": "active"}
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.get(url, params=params, headers=_headers(access_token))
            resp.raise_for_status()
            products = resp.json().get("products", [])
            result = []
            for p in products:
                variants = [
                    {
                        "title": v.get("title", ""),
                        "price": v.get("price", "0"),
                        "available": v.get("inventory_quantity", 0) > 0,
                        "sku": v.get("sku", ""),
                    }
                    for v in p.get("variants", [])
                ]
                images = [img.get("src", "") for img in p.get("images", [])[:3]]
                result.append({
                    "title": p.get("title", ""),
                    "variants": variants,
                    "price": variants[0]["price"] if variants else "0",
                    "available": any(v["available"] for v in variants),
                    "description": p.get("body_html", ""),
                    "images": images,
                })
            return result
    except httpx.HTTPStatusError as exc:
        logger.error(f"[Shopify] HTTP error searching products '{query}': {exc.response.status_code}")
    except Exception as exc:
        logger.error(f"[Shopify] Error searching products: {exc}")
    return []


async def sync_catalogue(shopify_domain: str, access_token: str) -> list[dict]:
    """Fetch all active products for RAG indexing (handles pagination).

    Args:
        shopify_domain: The store's myshopify.com domain.
        access_token: Shopify Admin API access token.

    Returns:
        List of product dicts (same format as get_product_by_name).
        Returns empty list on error.
    """
    url = f"{_base_url(shopify_domain)}/products.json"
    params: dict = {"limit": 250, "status": "active"}
    all_products: list[dict] = []

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            while True:
                resp = await client.get(url, params=params, headers=_headers(access_token))
                resp.raise_for_status()
                data = resp.json()
                products = data.get("products", [])
                for p in products:
                    variants = [
                        {
                            "title": v.get("title", ""),
                            "price": v.get("price", "0"),
                            "available": v.get("inventory_quantity", 0) > 0,
                            "sku": v.get("sku", ""),
                        }
                        for v in p.get("variants", [])
                    ]
                    images = [img.get("src", "") for img in p.get("images", [])[:3]]
                    all_products.append({
                        "title": p.get("title", ""),
                        "variants": variants,
                        "price": variants[0]["price"] if variants else "0",
                        "available": any(v["available"] for v in variants),
                        "description": p.get("body_html", ""),
                        "images": images,
                    })

                # Handle Shopify pagination via Link header
                link_header = resp.headers.get("Link", "")
                if 'rel="next"' not in link_header:
                    break

                # Extract next page URL
                parts = link_header.split(",")
                next_url = None
                for part in parts:
                    if 'rel="next"' in part:
                        next_url = part.split(";")[0].strip().strip("<>")
                        break
                if not next_url:
                    break
                url = next_url
                params = {}  # URL already contains params

        logger.info(f"[Shopify] Synced {len(all_products)} products from {shopify_domain}")
        return all_products
    except httpx.HTTPStatusError as exc:
        logger.error(
            f"[Shopify] HTTP error syncing catalogue: {exc.response.status_code} — {exc.response.text}"
        )
    except Exception as exc:
        logger.error(f"[Shopify] Error syncing catalogue: {exc}")
    return []
