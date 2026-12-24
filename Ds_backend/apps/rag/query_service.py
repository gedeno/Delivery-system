from functools import lru_cache

from django.conf import settings
from llama_index.llms.google_genai import GoogleGenAI

from apps.rag.llama_service import create_rag_index


@lru_cache(maxsize=1)
def get_llm():
    return GoogleGenAI(
        model="gemini-flash-latest",
        api_key=settings.GEMINI_API_KEY,
        temperature=0.2,
    )


def ask_rag(question):
    index = create_rag_index()

    query_engine = index.as_query_engine(
        llm=get_llm(),
        similarity_top_k=5,
    )

    response = query_engine.query(question)

    return {
        "answer": str(response),
        "sources": [
            {
                "text": node.text,
                "score": node.score,
            }
            for node in response.source_nodes
        ],
    }
