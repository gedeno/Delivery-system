
from django.db import models

from llama_index.core.tools import FunctionTool

from apps.restaurants.models import Menu_item
from apps.rag.llama_service import create_rag_index


# 1. Search available menu items by food name or restaurant name
def search_menu(search_term: str) -> str:

    items = Menu_item.objects.filter(
        is_available=True
    ).select_related("restaurant")

    items = items.filter(
        models.Q(Item_name__icontains=search_term) |
        models.Q(restaurant__Res_name__icontains=search_term)
    )

    if not items.exists():
        return "No available menu items found."

    results = []

    for item in items:
        results.append(
            f"Restaurant: {item.restaurant.Res_name}, "
            f"Food: {item.Item_name}, "
            f"Price: {item.price} Birr"
        )

    return "\n".join(results)


search_menu_tool = FunctionTool.from_defaults(
    fn=search_menu,
    name="search_menu",
    description=(
        "Search available menu items by food name or restaurant name. "
        "Use this tool to find food prices or all available foods "
        "offered by a particular restaurant."
    )
)


# 2. Search restaurant knowledge using RAG
def search_knowledge_base(question: str) -> str:

    index = create_rag_index()

    retriever = index.as_retriever(
        similarity_top_k=5
    )

    nodes = retriever.retrieve(question)

    if not nodes:
        return "No information found."

    results = []

    for node in nodes:
        results.append(node.text)

    return "\n\n".join(results)


search_knowledge_base_tool = FunctionTool.from_defaults(
    fn=search_knowledge_base,
    name="search_knowledge_base",
    description=(
        "Search restaurant knowledge using semantic similarity. "
        "Use this for questions about restaurants, locations, "
        "cuisine types, descriptions, and menu information."
    )
)
