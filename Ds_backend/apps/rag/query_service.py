
from llama_index.llms.ollama import Ollama

from apps.rag.llama_service import create_rag_index


llm = Ollama(
    model="qwen2.5:3b",
    request_timeout=120,
)


def ask_rag(question):
    index = create_rag_index()

    query_engine = index.as_query_engine(
        llm=llm,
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
