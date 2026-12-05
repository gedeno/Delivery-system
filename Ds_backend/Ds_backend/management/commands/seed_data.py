from decimal import Decimal
from pathlib import Path
from urllib.request import Request, urlopen
from django.core.management.base import BaseCommand
from django.core.files.base import ContentFile
from django.utils import timezone
from django.db import transaction
from django.conf import settings

from apps.accounts.models import User
from apps.restaurants.models import Restaurants, Menu_item, Cart, CartItem
from apps.orders.models import Orders, OrderItem, Payments, Reviews


# A reusable set of real food photos. The command downloads them once and
# reuses the local files for menu items.
PHOTO_URLS = [
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=700",
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700",
    "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=700",
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=700",
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700",
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=700",
]

MENU = [
    ("Doro Wot", 420, "Ethiopian", "Traditional Ethiopian spicy chicken stew"),
    ("Tibs", 380, "Ethiopian", "Sautéed beef with onion and spices"),
    ("Kitfo", 450, "Ethiopian", "Seasoned minced beef"),
    ("Shiro", 180, "Ethiopian", "Smooth chickpea stew"),
    ("Beyaynet", 250, "Ethiopian", "Assorted Ethiopian fasting dishes"),
    ("Injera Firfir", 220, "Ethiopian", "Injera mixed with spicy sauce"),
    ("Chechebsa", 160, "Ethiopian", "Torn flatbread with spiced butter"),
    ("Special Fuul", 140, "Ethiopian", "Mashed fava beans with toppings"),
    ("Ethiopian Coffee", 60, "Drink", "Freshly brewed Ethiopian coffee"),
    ("Tej", 130, "Drink", "Traditional honey drink"),
    ("Fresh Mango Juice", 110, "Drink", "Fresh mango juice"),
    ("Avocado Juice", 120, "Drink", "Fresh avocado smoothie"),
    ("Margherita Pizza", 390, "International", "Tomato, mozzarella and basil pizza"),
    ("Chicken Burger", 320, "International", "Grilled chicken burger"),
    ("Beef Burger", 350, "International", "Beef burger with fresh vegetables"),
    ("Chicken Pasta", 330, "International", "Pasta with creamy chicken sauce"),
    ("Beef Lasagna", 410, "International", "Layered pasta with beef sauce"),
    ("Fried Chicken", 360, "International", "Crispy fried chicken"),
    ("Grilled Fish", 430, "International", "Grilled fish with side vegetables"),
    ("Chicken Shawarma", 290, "International", "Chicken wrap with garlic sauce"),
    ("Caesar Salad", 240, "International", "Fresh salad with Caesar dressing"),
    ("French Fries", 130, "Side", "Crispy potato fries"),
    ("Pancakes", 190, "Breakfast", "Pancakes served with syrup"),
    ("Chocolate Cake", 170, "Dessert", "Chocolate layer cake"),
    ("Fresh Lemon Juice", 100, "Drink", "Freshly squeezed lemon juice"),
]

RESTAURANT_NAMES = [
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
    help = "Create demo users, 25 restaurants, 625 menu items, carts and sample orders."

    def add_arguments(self, parser):
        parser.add_argument("--clear", action="store_true",
                            help="Delete existing demo data before creating it.")
        parser.add_argument("--no-download", action="store_true",
                            help="Do not download menu photos.")

    def handle(self, *args, **options):
        with transaction.atomic():
            if options["clear"]:
                self.stdout.write("Removing existing demo data...")
                # Delete dependent records first.
                Reviews.objects.all().delete()
                Payments.objects.all().delete()
                OrderItem.objects.all().delete()
                Orders.objects.all().delete()
                CartItem.objects.all().delete()
                Cart.objects.all().delete()
                Menu_item.objects.filter(Item_name__startswith="[DEMO]").delete()
                Restaurants.objects.filter(Res_name__startswith="[DEMO]").delete()
                User.objects.filter(username__startswith="demo_").delete()

            owners = []
            deliveries = []
            customers = []

            for i in range(1, 6):
                owners.append(self.make_user(
                    f"demo_owner_{i}", f"owner{i}@demo.local", "owner",
                    f"Owner{i}", "Demo", f"09110000{i:02d}"
                ))

            for i in range(1, 11):
                deliveries.append(self.make_user(
                    f"demo_delivery_{i}", f"delivery{i}@demo.local", "delivery",
                    f"Delivery{i}", "Demo", f"09220000{i:02d}"
                ))

            for i in range(1, 26):
                customers.append(self.make_user(
                    f"demo_customer_{i}", f"customer{i}@demo.local", "customer",
                    f"Customer{i}", "Demo", f"09330000{i:02d}"
                ))

            photos = []
            if not options["no_download"]:
                photos = self.download_photos()
            else:
                photos = self.existing_photos()

            restaurants = []
            for i, (name, cuisine) in enumerate(RESTAURANT_NAMES, start=1):
                owner = owners[(i - 1) // 5]
                restaurant, _ = Restaurants.objects.update_or_create(
                    Res_name=f"[DEMO] {name}",
                    defaults={
                        "owner": owner,
                        "is_appruved": True,
                        "address": f"Demo Street {i}, Addis Ababa, Ethiopia",
                        "description": f"Demo {cuisine} restaurant serving local and international food.",
                        "phone": f"+251911100{i:03d}",
                        "email": f"restaurant{i}@demo.local",
                        "opening_time": "08:00",
                        "closing_time": "22:00",
                        "cuisine_type": cuisine,
                        "map_logitude": 38.7578,
                        "map_latiude": 8.9806,
                        "rating": 4.0 + (i % 10) / 10,
                    },
                )
                restaurants.append(restaurant)

                for j, (item_name, price, category, description) in enumerate(MENU):
                    item, _ = Menu_item.objects.update_or_create(
                        restaurant=restaurant,
                        Item_name=item_name,
                        defaults={
                            "price": Decimal(str(price)),
                            "description": description,
                            "Category": category,
                            "is_available": True,
                        },
                    )
                    if photos:
                        item.image.name = photos[j % len(photos)]
                        item.save(update_fields=["image"])

            # One cart for each customer, with two items in each cart.
            for i, customer in enumerate(customers):
                cart, _ = Cart.objects.get_or_create(user=customer)
                menu_items = list(Menu_item.objects.filter(
                    restaurant=restaurants[i % len(restaurants)]
                )[:2])
                for menu_item in menu_items:
                    CartItem.objects.update_or_create(
                        cart=cart, menu_item=menu_item,
                        defaults={"quantity": 1 + (i % 3)}
                    )

            # Create 25 realistic sample orders and related records.
            for i, customer in enumerate(customers):
                restaurant = restaurants[i % len(restaurants)]
                menu_items = list(Menu_item.objects.filter(restaurant=restaurant)[:2])
                if not menu_items:
                    continue
                quantity = 1 + (i % 2)
                total = sum((item.price * quantity for item in menu_items), Decimal("0.00"))
                order, _ = Orders.objects.get_or_create(
                    customer=customer,
                    restaurants=restaurant,
                    delivery_address=f"Demo delivery address {i + 1}, Addis Ababa",
                    defaults={
                        "delivery": deliveries[i % len(deliveries)],
                        "status": "delivered" if i % 3 == 0 else "pending",
                        "total_amount": total,
                    },
                )
                for menu_item in menu_items:
                    OrderItem.objects.get_or_create(
                        order=order, menuitem=menu_item,
                        defaults={"quantity": quantity}
                    )
                Payments.objects.get_or_create(
                    order=order,
                    defaults={"amount": total, "status": "paid" if i % 3 == 0 else "pending"},
                )
                if i % 3 == 0:
                    Reviews.objects.get_or_create(
                        order=order, defaults={"rating": Decimal("4.5")}
                    )

        self.stdout.write(self.style.SUCCESS(
            "Demo data created: 5 owners, 10 delivery users, 25 customers, "
            "25 restaurants, 625 menu items, 25 carts, 50 cart items, "
            "25 orders, 50 order items, 25 payments and 9 reviews."
        ))
        self.stdout.write("Demo password for all seeded users: DemoPass123!")

    def make_user(self, username, email, role, first, last, phone):
        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                "email": email,
                "role": role,
                "first_name": first,
                "last_name": last,
                "phone": phone,
                "is_active": True,
                "is_staff": False,
                "is_superuser": False,
            },
        )
        if created:
            user.set_password("DemoPass123!")
            user.save()
        else:
            # Keep seeded accounts as ordinary role-based users.
            user.email = email
            user.role = role
            user.first_name = first
            user.last_name = last
            user.phone = phone
            user.is_staff = False
            user.is_superuser = False
            user.save()
        return user

    def download_photos(self):
        media_dir = Path(settings.MEDIA_ROOT) / "photo" / "demo"
        media_dir.mkdir(parents=True, exist_ok=True)
        saved = []
        for index, url in enumerate(PHOTO_URLS, start=1):
            filename = f"food_{index}.jpg"
            path = media_dir / filename
            try:
                if not path.exists():
                    request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
                    with urlopen(request, timeout=15) as response:
                        path.write_bytes(response.read())
                saved.append(f"photo/demo/{filename}")
            except Exception as exc:
                self.stdout.write(self.style.WARNING(
                    f"Could not download photo {index}: {exc}"
                ))
        return saved

    def existing_photos(self):
        media_dir = Path(settings.MEDIA_ROOT) / "photo" / "demo"
        if not media_dir.exists():
            return []
        return [f"photo/demo/{p.name}" for p in sorted(media_dir.glob("*.jpg"))]
