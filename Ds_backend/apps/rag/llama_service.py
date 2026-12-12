
from functools import lru_cache

from llama_index.core import VectorStoreIndex
from llama_index.core.schema import TextNode
from llama_index.embeddings.huggingface import HuggingFaceEmbedding

from apps.rag.models import Document


# Load the local embedding model
embedding_model = HuggingFaceEmbedding(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


# Create and cache the RAG index
@lru_cache(maxsize=1)
def create_rag_index():

    documents = Document.objects.filter(
        embedding__isnull=False
    )

    nodes = []

    for doc in documents:
        node = TextNode(
            text=doc.content,
            id_=str(doc.id),
            embedding=doc.embedding,
            metadata={
                "source": doc.source,
                "source_id": doc.source_id,
            },
        )

        nodes.append(node)

    return VectorStoreIndex(
        nodes,
        embed_model=embedding_model,
    )
