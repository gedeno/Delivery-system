from functools import lru_cache

from django.conf import settings
from llama_index.embeddings.google_genai import GoogleGenAIEmbedding

from apps.restaurants.models import Restaurants, Menu_item
from apps.rag.models import Document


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


def prepare_restaurant_documents():
    restaurants = Restaurants.objects.all()

    for restaurant in restaurants:
        menu_items = Menu_item.objects.filter(
            restaurant=restaurant
        )

        for item in menu_items:
            content = f"""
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

            document = Document.objects.filter(
                source="menu_item",
                source_id=item.id,
            ).first()

            if document is None:
                Document.objects.create(
                    source="menu_item",
                    source_id=item.id,
                    content=content,
                )

            elif document.content != content:
                document.content = content
                document.embedding = None
                document.save(
                    update_fields=["content", "embedding"]
                )

    return Document.objects.count()


def generate_embeddings():
    embedding_model = get_embedding_model()

    documents = Document.objects.all()
    generated = 0

    for document in documents.iterator():
        if (
            isinstance(document.embedding, list)
            and len(document.embedding) == EMBEDDING_DIMENSIONS
        ):
            continue

        vector = embedding_model.get_text_embedding(
            document.content
        )

        document.embedding = vector
        document.save(update_fields=["embedding"])

        generated += 1

        print(
            f"Generated embedding for document {document.id}"
        )

    # Clear any previously cached index after embedding changes.
    from apps.rag.llama_service import create_rag_index
    create_rag_index.cache_clear()

    return generated