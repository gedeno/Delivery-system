
from llama_index.core.tools import FunctionTool

from apps.restaurants.models import Menu_item
from apps.rag.llama_service import create_rag_index


# TOOL 1: Search restaurant menus
def search_menu(item_name: str) -> str:

    items = Menu_item.objects.filter(
        Item_name__icontains=item_name,
        is_available=True
    ).select_related("restaurant")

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
        "Search available restaurant menu items by food name. "
        "Use this tool to find food availability, restaurant names, and prices."
    )
)



def search_knowledge_base(question: str) -> str:

    index = create_rag_index()

    nodes = index.as_retriever(
        similarity_top_k=5
    ).retrieve(question)

    results = []

    for node in nodes:
        results.append(node.text)

    if not results:
        return "No information found."

    return "\n\n".join(results)


search_knowledge_base_tool = FunctionTool.from_defaults(
    fn=search_knowledge_base,
    name="search_knowledge_base",
    description=(
        "Search the restaurant knowledge base using semantic similarity. "
        "Use this tool for questions about restaurant information, "
        "food descriptions, cuisine, and other stored restaurant details."
    )
)
