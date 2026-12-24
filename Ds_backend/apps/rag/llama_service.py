from functools import lru_cache

from llama_index.core import VectorStoreIndex
from llama_index.core.schema import TextNode

from apps.rag.models import Document
from apps.rag.services import get_embedding_model


@lru_cache(maxsize=1)
def create_rag_index():

    documents = Document.objects.filter(
        embedding__isnull=False
    )

    nodes = []

    for doc in documents.iterator():

        if (
            not isinstance(doc.embedding, list)
            or not doc.embedding
        ):
            continue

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

    if not nodes:
        raise ValueError("No embedded documents found.")

    return VectorStoreIndex(
        nodes,
        embed_model=get_embedding_model(),
    )
