from decimal import Decimal
from pathlib import Path
import shutil

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.accounts.models import User
from apps.restaurants.models import Restaurants, Menu_item, Cart, CartItem
from apps.orders.models import Orders, OrderItem, Payments, Reviews


PASSWORD = "asdfghjkl;"
ASSET_DIR = (
    Path(__file__).resolve().parents[3]
    / "apps"
    / "restaurants"
    / "management"
    / "commands"
    / "seed_assets"
)

# Prices are sample Addis Ababa demo prices in Ethiopian Birr (ETB), not a
# guarantee of any restaurant's current menu price.
MENU = [
    ("Doro Wot", 650, "Ethiopian", "Chicken slowly simmered in berbere, onion, garlic and niter kibbeh, served with injera and a boiled egg.", "doro_wot"),
    ("Kitfo", 720, "Ethiopian", "Finely minced beef seasoned with mitmita and spiced clarified butter, served with ayib and collard greens.", "kitfo"),
    ("Tibs", 600, "Ethiopian", "Tender beef cubes sautéed with onion, tomato, green pepper and rosemary, served hot with injera.", "tibs"),
    ("Shiro Wot", 350, "Ethiopian", "A smooth chickpea-flour stew simmered with berbere, garlic, onion and traditional Ethiopian spices.", "shiro"),
    ("Misir Wot", 320, "Ethiopian", "Red lentils slowly cooked with berbere, onion and garlic; a rich and flavourful fasting favourite.", "misir_wot"),
    ("Beyaynetu", 480, "Ethiopian", "A colourful fasting platter of injera topped with assorted vegetable stews, lentils, greens and salad.", "beyaynetu"),
    ("Chechebsa", 380, "Breakfast", "Pieces of flatbread tossed with spiced clarified butter and berbere, served warm for breakfast.", "chechebsa"),
    ("Firfir", 350, "Ethiopian", "Shredded injera mixed with berbere sauce, onion and seasoned butter, served soft and spicy.", "firfir"),
    ("Special Fuul", 280, "Breakfast", "Mashed fava beans blended with olive oil, onion, tomato and green chilli, served with fresh bread.", "shiro"),
    ("Ethiopian Coffee", 120, "Hot Drink", "Freshly roasted Ethiopian coffee beans brewed in the traditional jebena style and served hot.", "ethiopian_coffee"),
    ("Mango Juice", 180, "Juice", "Fresh mango blended until smooth into a naturally sweet, chilled juice.", "mango_juice"),
    ("Avocado Juice", 180, "Juice", "Creamy fresh avocado blended into a thick smoothie; served chilled.", "avocado_juice"),
    ("Orange Juice", 160, "Juice", "Fresh oranges squeezed to make a bright, refreshing juice with no heavy syrup.", "orange_juice"),
    ("Margherita Pizza", 600, "Italian", "Thin baked pizza topped with tomato sauce, mozzarella cheese and fresh basil.", "pizza"),
    ("Beef Burger", 665, "Fast Food", "Grilled beef patty in a toasted bun with lettuce, tomato, cheese and house sauce; served with fries.", "beef_burger"),
    ("Chicken Pasta", 520, "Italian", "Pasta tossed with tender chicken pieces, tomato cream sauce, garlic and herbs.", "spaghetti"),
    ("Beef Lasagna", 650, "Italian", "Layers of pasta, seasoned minced beef, tomato sauce and creamy cheese baked until golden.", "spaghetti"),
    ("Fried Chicken", 580, "Fast Food", "Chicken pieces coated in seasoned crispy batter and fried until golden; served with fries.", "beef_burger"),
    ("Grilled Fish", 750, "Seafood", "Fresh fish grilled with lemon, garlic and herbs, served with vegetables and a side salad.", "tibs"),
    ("Chicken Shawarma", 500, "Middle Eastern", "Marinated chicken wrapped in flatbread with garlic sauce, fresh vegetables and pickles.", "beef_burger"),
    ("Caesar Salad", 350, "Salad", "Crisp lettuce tossed with Caesar dressing, parmesan and crunchy croutons.", "beyaynetu"),
    ("French Fries", 220, "Side", "Golden potato strips fried until crisp and lightly seasoned.", "pizza"),
    ("Pancakes", 300, "Breakfast", "Soft, fluffy pancakes served warm with syrup and a light dusting of sugar.", "chocolate_cake"),
    ("Chocolate Cake", 280, "Dessert", "Moist chocolate sponge layered with rich chocolate cream and finished with chocolate shavings.", "chocolate_cake"),
    ("Fresh Lemon Juice", 150, "Juice", "Freshly squeezed lemon juice mixed with cold water and a little sugar, served over ice.", "orange_juice"),
]

RESTAURANTS = [
    ("Addis Traditional Kitchen", "Ethiopian"),
    ("Blue Nile Restaurant", "Ethiopian"),
    ("Habesha Taste House", "Ethiopian"),
    ("Bunna Family Restaurant", "Ethiopian"),
    ("Lalibela Cultural Food", "Ethiopian"),
    ("Highland Grill", "Grill"),
    ("Abay View Cafe", "Cafe"),
    ("Oromia Food Corner", "Ethiopian"),
    ("Sheger Family Dining", "Mixed"),
    ("Axum Heritage Restaurant", "Ethiopian"),
    ("Merkato Food House", "Mixed"),
    ("Bole Pasta and Pizza", "Italian"),
    ("Green Garden Restaurant", "Healthy"),
    ("Red Sea Seafood", "Seafood"),
    ("Sunrise Breakfast Cafe", "Cafe"),
    ("Mekelle Special Kitchen", "Ethiopian"),
    ("Awash Burger House", "Fast Food"),
    ("Unity International Kitchen", "Mixed"),
    ("Tomoca Coffee and Food", "Cafe"),
    ("Queen of Sheba Dining", "Ethiopian"),
    ("Lakeside Restaurant", "Mixed"),
    ("Golden Fork", "International"),
    ("Family Choice Restaurant", "Mixed"),
    ("Spice Route Kitchen", "International"),
    ("City Star Restaurant", "Mixed"),
]


class Command(BaseCommand):
    help = "Create or update realistic delivery-system demo data and local images."

    def add_arguments(self, parser):
        parser.add_argument("--no-images", action="store_true",
                            help="Skip copying the bundled images.")

    @transaction.atomic
    def handle(self, *args, **options):
        if not options["no_images"] and not ASSET_DIR.exists():
            raise CommandError(
                "seed_assets folder is missing. Copy the complete seed_assets folder "
                "beside seed_data.py in management/commands."
            )

        image_names = {}
        if not options["no_images"]:
            image_names = self.install_images()

        owners = [
            self.make_user(f"owner{i}", f"owner{i}@example.test", "owner",
                           f"Owner{i}", "Account", f"09110000{i:02d}",
                           old=f"demo_owner_{i}")
            for i in range(1, 6)
        ]
        deliveries = [
            self.make_user(f"delivery{i}", f"delivery{i}@example.test", "delivery",
                           f"Delivery{i}", "Account", f"09220000{i:02d}",
                           old=f"demo_delivery_{i}")
            for i in range(1, 11)
        ]
        customers = [
            self.make_user(f"customer{i}", f"customer{i}@example.test", "customer",
                           f"Customer{i}", "Account", f"09330000{i:02d}",
                           old=f"demo_customer_{i}")
            for i in range(1, 26)
        ]

        restaurants = []
        for index, (name, cuisine) in enumerate(RESTAURANTS, start=1):
            owner = owners[(index - 1) // 5]
            restaurant = Restaurants.objects.filter(Res_name=f"[DEMO] {name}").first()
            if restaurant is None:
                restaurant = Restaurants.objects.filter(Res_name=name).first()
            if restaurant is None:
                restaurant = Restaurants(owner=owner, Res_name=name)

            restaurant.owner = owner
            restaurant.Res_name = name
            restaurant.is_appruved = True
            restaurant.address = f"Demo Street {index}, Addis Ababa, Ethiopia"
            restaurant.description = (
                f"{cuisine} restaurant serving freshly prepared Ethiopian "
                "specialities and international favourites."
            )
            restaurant.phone = f"+251911100{index:03d}"
            restaurant.email = f"restaurant{index}@example.test"
            restaurant.opening_time = "08:00"
            restaurant.closing_time = "22:00"
            restaurant.cuisine_type = cuisine
            restaurant.map_logitude = 38.7578
            restaurant.map_latiude = 8.9806
            restaurant.rating = 4.2
            if image_names:
                restaurant.image.name = image_names[f"restaurant_{index:02d}"]
            restaurant.save()
            restaurants.append(restaurant)

            for item_name, price, category, description, photo_key in MENU:
                item, _ = Menu_item.objects.get_or_create(
                    restaurant=restaurant, Item_name=item_name,
                    defaults={
                        "price": Decimal(str(price)),
                        "description": description,
                        "Category": category,
                        "is_available": True,
                    },
                )
                item.price = Decimal(str(price))
                item.description = description
                item.Category = category
                item.is_available = True
                if image_names:
                    item.image.name = image_names[photo_key]
                item.save()

        for index, customer in enumerate(customers):
            cart, _ = Cart.objects.get_or_create(user=customer)
            for menu_item in Menu_item.objects.filter(
                restaurant=restaurants[index % 25]
            )[:2]:
                CartItem.objects.update_or_create(
                    cart=cart, menu_item=menu_item,
                    defaults={"quantity": 1 + index % 3},
                )

        for index, customer in enumerate(customers):
            restaurant = restaurants[index % 25]
            items = list(Menu_item.objects.filter(restaurant=restaurant)[:2])
            quantity = 1 + index % 2
            total = sum((item.price * quantity for item in items), Decimal("0.00"))
            order, _ = Orders.objects.get_or_create(
                customer=customer,
                restaurants=restaurant,
                delivery_address=f"Demo delivery address {index + 1}, Addis Ababa",
                defaults={
                    "delivery": deliveries[index % 10],
                    "status": "delivered" if index % 3 == 0 else "pending",
                    "total_amount": total,
                },
            )
            for item in items:
                OrderItem.objects.get_or_create(
                    order=order, menuitem=item,
                    defaults={"quantity": quantity},
                )
            Payments.objects.get_or_create(
                order=order,
                defaults={
                    "amount": total,
                    "status": "paid" if index % 3 == 0 else "pending",
                },
            )
            if index % 3 == 0:
                Reviews.objects.get_or_create(
                    order=order, defaults={"rating": Decimal("4.5")},
                )

        self.stdout.write(self.style.SUCCESS(
            "Updated: 5 owners, 10 delivery users, 25 customers, 25 restaurants, "
            "625 menu items, 25 carts, 50 cart items, 25 orders, 50 order items, "
            "25 payments and 9 reviews."
        ))
        self.stdout.write(f"Password for all seeded users: {PASSWORD}")

    def make_user(self, username, email, role, first, last, phone, old=None):
        user = User.objects.filter(username=username).first()
        if user is None and old:
            user = User.objects.filter(username=old).first()
        if user is None:
            user = User(username=username)
        user.username = username
        user.email = email
        user.role = role
        user.first_name = first
        user.last_name = last
        user.phone = phone
        user.is_active = True
        user.is_staff = False
        user.is_superuser = False
        user.set_password(PASSWORD)
        user.save()
        return user

    def install_images(self):
        media_root = Path(settings.MEDIA_ROOT)
        menu_target = media_root / "photo" / "menu"
        restaurant_target = media_root / "photo" / "restaurants"
        menu_target.mkdir(parents=True, exist_ok=True)
        restaurant_target.mkdir(parents=True, exist_ok=True)

        for source in (ASSET_DIR / "menu").glob("*.jpg"):
            shutil.copy2(source, menu_target / source.name)
        for source in (ASSET_DIR / "restaurants").glob("*.jpg"):
            shutil.copy2(source, restaurant_target / source.name)

        result = {
            p.stem: f"photo/menu/{p.name}"
            for p in menu_target.glob("*.jpg")
        }
        result.update({
            p.stem: f"photo/restaurants/{p.name}"
            for p in restaurant_target.glob("*.jpg")
        })
        return result
