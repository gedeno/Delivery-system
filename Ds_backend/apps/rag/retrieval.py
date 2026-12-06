
from openai import OpenAI
from django.conf import settings
from pgvector.django import CosineDistance

from .models import Document

client = OpenAI(api_key=settings.OPENAI_API_KEY)


def retrieve_documents(question, limit=5):
    # Convert user question into an embedding
    response = client.embeddings.create(
        model="text-embedding-3-small",
        input=question
    )

    question_embedding = response.data[0].embedding

    # Search similar documents
    documents = (
        Document.objects
        .annotate(
            distance=CosineDistance("embedding", question_embedding)
        )
        .order_by("distance")[:limit]
    )

    return documents
