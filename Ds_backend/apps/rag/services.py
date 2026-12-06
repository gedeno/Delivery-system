
from openai import OpenAI
from django.conf import settings

from apps.restaurants.models import Restaurants, Menu_item
from apps.rag.models import Document


client = OpenAI(
    api_key=settings.OPENAI_API_KEY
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
Description: {restaurant.description}
Menu item: {item.Item_name}
Category: {item.Category}
Price: {item.price} Birr
Description: {item.description}
Available: {item.is_available}
"""

            Document.objects.update_or_create(
                source="menu_item",
                source_id=item.id,
                defaults={
                    "content": content,
                }
            )

    return Document.objects.count()


def generate_embeddings():
    documents = Document.objects.filter(embedding__isnull=True)

    for document in documents:
        response = client.embeddings.create(
            model="text-embedding-3-small",
            input=document.content
        )

        document.embedding = response.data[0].embedding
        document.save(update_fields=["embedding"])

    return documents.count()
