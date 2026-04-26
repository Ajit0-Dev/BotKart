"""
RAG Engine — Product Q&A using ChromaDB + sentence-transformers.
Each brand gets its own isolated ChromaDB collection.
"""
import logging
from typing import Optional

from app.core.config import settings

logger = logging.getLogger(__name__)

# Lazy initialization of heavy ML models
_embedding_model = None
_chroma_client = None


def _get_embedding_model():
    """Lazy-load the sentence-transformer model."""
    global _embedding_model
    if _embedding_model is None:
        try:
            from sentence_transformers import SentenceTransformer
            _embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
            logger.info("[RAG] Embedding model loaded: all-MiniLM-L6-v2")
        except Exception as exc:
            logger.error(f"[RAG] Failed to load embedding model: {exc}")
            raise
    return _embedding_model


def _get_chroma_client():
    """Lazy-load the ChromaDB persistent client."""
    global _chroma_client
    if _chroma_client is None:
        try:
            import chromadb
            _chroma_client = chromadb.PersistentClient(path="./chroma_data")
            logger.info("[RAG] ChromaDB client initialized at ./chroma_data")
        except Exception as exc:
            logger.error(f"[RAG] Failed to initialize ChromaDB: {exc}")
            raise
    return _chroma_client


def _collection_name(brand_id: str) -> str:
    """Return sanitised ChromaDB collection name for a brand."""
    return f"brand_{brand_id.replace('-', '_')}"


def build_index(brand_id: str, products: list[dict], faqs: list[dict]) -> None:
    """Build or rebuild the RAG index for a brand.

    Embeds products and FAQs and upserts them into a brand-specific ChromaDB collection.

    Args:
        brand_id: The brand's UUID.
        products: List of product dicts from Shopify sync.
        faqs: List of FAQ dicts with 'question' and 'answer' keys.
    """
    try:
        model = _get_embedding_model()
        client = _get_chroma_client()
        col_name = _collection_name(brand_id)

        # Delete existing collection for fresh build
        try:
            client.delete_collection(col_name)
        except Exception:
            pass

        collection = client.create_collection(col_name)

        documents: list[str] = []
        ids: list[str] = []
        metadatas: list[dict] = []

        # Index products
        for i, product in enumerate(products):
            variants_str = ", ".join(
                f"{v['title']} (₹{v['price']})" for v in product.get("variants", [])
            )
            doc = (
                f"{product.get('title', '')}. "
                f"{product.get('description', '')[:300]} "
                f"Variants: {variants_str}. "
                f"Price: ₹{product.get('price', '0')}. "
                f"Available: {'Yes' if product.get('available') else 'No'}."
            )
            documents.append(doc)
            ids.append(f"product_{i}")
            metadatas.append({"type": "product", "title": product.get("title", "")})

        # Index FAQs
        for j, faq in enumerate(faqs):
            doc = f"{faq.get('question', '')} {faq.get('answer', '')}"
            documents.append(doc)
            ids.append(f"faq_{j}")
            metadatas.append({"type": "faq", "question": faq.get("question", "")})

        if not documents:
            logger.info(f"[RAG] No documents to index for brand {brand_id}")
            return

        # Embed and upsert in batches
        batch_size = 50
        for start in range(0, len(documents), batch_size):
            batch_docs = documents[start:start + batch_size]
            batch_ids = ids[start:start + batch_size]
            batch_meta = metadatas[start:start + batch_size]
            embeddings = model.encode(batch_docs).tolist()
            collection.upsert(
                documents=batch_docs,
                embeddings=embeddings,
                ids=batch_ids,
                metadatas=batch_meta,
            )

        logger.info(
            f"[RAG] Indexed {len(products)} products + {len(faqs)} FAQs for brand {brand_id}"
        )
    except Exception as exc:
        logger.error(f"[RAG] build_index failed for brand {brand_id}: {exc}")
        raise


def search(brand_id: str, query: str, top_k: int = 3) -> list[dict]:
    """Search the brand's RAG index for relevant documents.

    Args:
        brand_id: The brand's UUID.
        query: User query to embed and search.
        top_k: Number of top results to return.

    Returns:
        List of dicts with 'document' and 'metadata' keys.
    """
    try:
        model = _get_embedding_model()
        client = _get_chroma_client()
        col_name = _collection_name(brand_id)

        try:
            collection = client.get_collection(col_name)
        except Exception:
            logger.info(f"[RAG] Collection not found for brand {brand_id}")
            return []

        query_embedding = model.encode([query]).tolist()[0]
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, collection.count()),
        )

        output = []
        docs = results.get("documents", [[]])[0]
        metas = results.get("metadatas", [[]])[0]
        for doc, meta in zip(docs, metas):
            output.append({"document": doc, "metadata": meta})
        return output
    except Exception as exc:
        logger.error(f"[RAG] search failed for brand {brand_id}: {exc}")
        return []


def get_context_string(brand_id: str, query: str) -> str:
    """Search the RAG index and format results as a context string for the LLM.

    Args:
        brand_id: The brand's UUID.
        query: User's product-related query.

    Returns:
        Formatted context string, or empty string if no results found.
    """
    results = search(brand_id, query, top_k=3)
    if not results:
        return ""
    parts = []
    for i, r in enumerate(results, 1):
        doc = r.get("document", "")
        meta = r.get("metadata", {})
        parts.append(f"{i}. [{meta.get('type', 'info').upper()}] {doc[:400]}")
    return "Relevant catalogue information:\n" + "\n".join(parts)
