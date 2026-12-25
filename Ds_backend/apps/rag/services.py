
import logging
from functools import lru_cache

from django.conf import settings

from llama_index.embeddings.google_genai import GoogleGenAIEmbedding

from apps.restaurants.models import Menu_item
from apps.rag.models import Document


logger = logging.getLogger(__name__)

EMBEDDING_MODEL = "gemini-embedding-001"
EMBEDDING_DIMENSIONS = 3072


@lru_cache(maxsize=1)
def get_embedding_model():
    if not settings.GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is not configured.")

    return GoogleGenAIEmbedding(
        model_name=EMBEDDING_MODEL,
        api_key=settings.GEMINI_API_KEY,
    )


def clear_rag_index_cache():
    from apps.rag.llama_service import create_rag_index
    create_rag_index.cache_clear()


def create_menu_content(item):
    restaurant = item.restaurant

    return f"""
Restaurant: {restaurant.Res_name}
Address: {restaurant.address}
Cuisine: {restaurant.cuisine_type}
Restaurant Description: {restaurant.description}
Menu item: {item.Item_name}
Category: {item.Category}
Price: {item.price} Birr
Menu Description: {item.description}
Available: {item.is_available}
"""


def generate_embedding_for_document(document):
    if (
        isinstance(document.embedding, list)
        and len(document.embedding) == EMBEDDING_DIMENSIONS
    ):
        return False

    model = get_embedding_model()

    vector = model.get_text_embedding(document.content)

    document.embedding = vector
    document.save(update_fields=["embedding"])

    clear_rag_index_cache()

    return True


def sync_menu_item_document(item_id):
    item = (
        Menu_item.objects
        .select_related("restaurant")
        .get(id=item_id)
    )

    content = create_menu_content(item)

    document, created = Document.objects.get_or_create(
        source="menu_item",
        source_id=item.id,
        defaults={"content": content},
    )

    if not created and document.content != content:
        document.content = content
        document.embedding = None
        document.save(update_fields=["content", "embedding"])
        clear_rag_index_cache()

    # A Gemini failure must not prevent saving the menu item.
    try:
        generate_embedding_for_document(document)
    except Exception:
        logger.exception(
            "Could not generate embedding for menu item %s",
            item.id,
        )

    return document


def prepare_restaurant_documents():
    """Synchronize all existing menu items into RAG."""
    count = 0

    for item_id in Menu_item.objects.values_list("id", flat=True):
        sync_menu_item_document(item_id)
        count += 1

    return count


def generate_embeddings():
    """Retry embedding generation for documents without valid embeddings."""
    generated = 0
    failed = 0

    documents = Document.objects.all()

    for document in documents.iterator():
        try:
            if generate_embedding_for_document(document):
                generated += 1
                print(
                    f"Generated embedding for document {document.id}"
                )

        except Exception:
            failed += 1
            logger.exception(
                "Embedding failed for document %s",
                document.id,
            )

    print(f"Generated: {generated}")
    print(f"Failed: {failed}")

    return generated
