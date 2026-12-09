
from llama_index.core.tools import FunctionTool

from apps.restaurants.models import Menu_item


def search_menu(item_name: str) -> str:
    """
    Search available menu items by food name.
    Return restaurant names, food names, and prices.
    """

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
        "Return restaurant names and prices."
    )
)
