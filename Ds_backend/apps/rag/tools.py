from django.db import models

from llama_index.core.tools import FunctionTool

from apps.restaurants.models import Menu_item
from apps.rag.models import Document
from apps.rag.llama_service import create_rag_index


def search_menu(search_term: str) -> str:
    """
    Search available food by food name or restaurant name.
    """

    items = Menu_item.objects.filter(
        is_available=True
    ).select_related("restaurant")

    items = items.filter(
        models.Q(Item_name__icontains=search_term)
        | models.Q(
            restaurant__Res_name__icontains=search_term
        )
    )

    if not items.exists():
        return "No available menu items found."

    results = []

    for item in items:
        results.append(
            f"Restaurant: {item.restaurant.Res_name}, "
            f"Food: {item.Item_name}, "
            f"Category: {item.Category}, "
            f"Price: {item.price} Birr, "
            f"Description: {item.description}"
        )

    return "\n".join(results)


search_menu_tool = FunctionTool.from_defaults(
    fn=search_menu,
    name="search_menu",
    description=(
        "Search available menu items by food name or restaurant name. "
        "Use this tool to find food prices or available foods "
        "offered by a particular restaurant."
    ),
)


def search_knowledge_base(question: str) -> str:
    """
    Search restaurant documents using semantic similarity.
    """

    if not Document.objects.filter(
        embedding__isnull=False
    ).exists():
        return "No embedded knowledge documents are available yet."

    index = create_rag_index()

    retriever = index.as_retriever(
        similarity_top_k=5
    )

    nodes = retriever.retrieve(question)

    if not nodes:
        return "No information found."

    return "\n\n".join(
        node.text for node in nodes
    )


search_knowledge_base_tool = FunctionTool.from_defaults(
    fn=search_knowledge_base,
    name="search_knowledge_base",
    description=(
        "Search restaurant knowledge using semantic similarity. "
        "Use this for questions about restaurant locations, "
        "cuisine types, descriptions, and menu information."
    ),
)