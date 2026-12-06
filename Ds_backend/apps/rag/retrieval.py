
import numpy as np
from sentence_transformers import SentenceTransformer

from .models import Document


embedding_model = SentenceTransformer("all-MiniLM-L6-v2")


def retrieve_documents(question, limit=5):

    # Convert question into an embedding
    question_embedding = embedding_model.encode(question)

    # Get documents that have embeddings
    documents = Document.objects.filter(
        embedding__isnull=False
    )

    results = []

    # Compare question with stored embeddings
    for document in documents:
        document_embedding = np.array(document.embedding)

        similarity = np.dot(
            question_embedding,
            document_embedding
        ) / (
            np.linalg.norm(question_embedding)
            * np.linalg.norm(document_embedding)
        )

        results.append((similarity, document))

    # Return most similar documents
    results.sort(key=lambda x: x[0], reverse=True)

    return [document for similarity, document in results[:limit]]
