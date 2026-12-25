import random
import shutil
import zipfile
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import User
from apps.orders.models import OrderItem, Orders, Payments, Reviews
from apps.restaurants.models import Cart, CartItem, Menu_item, Restaurants

MENU_IMAGE_RULES = [
    ("avocado_juice.jpg", ("avocado", "spris")),
    ("mango_juice.jpg", ("mango",)),
    ("orange_juice.jpg", ("orange", "juice", "drink", "smoothie")),
    ("ethiopian_coffee.jpg", ("coffee", "buna", "espresso", "macchiato", "tea")),
    ("spaghetti.jpg", ("spaghetti", "pasta", "macaroni", "bolognese")),
    ("chechebsa.jpg", ("chechebsa", "kitcha")),
    ("kitfo.jpg", ("kitfo", "gored", "minced")),
    ("beyaynetu.jpg", ("beyaynetu", "fasting", "platter")),
    ("chocolate_cake.jpg", ("cake", "chocolate", "dessert", "pastry")),
    ("firfir.jpg", ("firfir", "fitfit")),
    ("pizza.jpg", ("pizza",)),
    ("beef_burger.jpg", ("burger",)),
    ("doro_wot.jpg", ("doro", "chicken")),
    ("misir_wot.jpg", ("misir", "lentil", "kik")),
    ("shiro.jpg", ("shiro", "chickpea")),
    ("tibs.jpg", ("tibs", "steak", "beef")),
]

ADAMA_COORDS = [
    (8.5400, 39.2675),
    (8.5462, 39.2718),
    (8.5345, 39.2590),
    (8.5520, 39.2640),
    (8.5290, 39.2760),
]

ADAMA_STREETS = [
    "Main Street, Kebele 04, Adama",
    "Bole Road, Adama",
    "Franko Square, Adama",
    "Gada Avenue, Adama",
    "Dembela Area, Adama",
]

CUISINES = ["Ethiopian", "Italian", "Arabic", "Fast Food", "Traditional"]
STATUS_FLOW = ["pending", "confirmed", "preparing", "on_the_way", "delivered"]


def match_menu_asset(item_name: str, menu_assets_dir: Path) -> Path:
    lower = item_name.lower()
    for filename, keywords in MENU_IMAGE_RULES:
        if any(k in lower for k in keywords):
            path = menu_assets_dir / filename
            if path.exists():
                return path
    fallback = menu_assets_dir / "tibs.jpg"
    if fallback.exists():
        return fallback
    available = sorted(menu_assets_dir.glob("*.jpg"))
    if not available:
        raise CommandError(f"No menu images found in {menu_assets_dir}")
    return available[0]


class Command(BaseCommand):
    help = "Seed Adama delivery data and copy images from realistic_delivery_seed_package.zip"

    def add_arguments(self, parser):
        parser.add_argument(
            "--zip-path",
            default="realistic_delivery_seed_package.zip",
            help="Path to realistic_delivery_seed_package.zip",
        )
        parser.add_argument("--password", default="ChangeMe123!")
        parser.add_argument("--customers", type=int, default=20)
        parser.add_argument("--drivers", type=int, default=10)
        parser.add_argument("--items-per-restaurant", type=int, default=25)
        parser.add_argument("--orders-per-customer", type=int, default=3)
        parser.add_argument("--no-images", action="store_true", help="Skip copying image files")

    def handle(self, *args, **options):
        zip_path = Path(options["zip_path"])
        if not options["no_images"] and not zip_path.exists():
            raise CommandError(f"Zip file not found: {zip_path}")

        rest_dir = None
        menu_dir = None
        photo_dir = None

        if not options["no_images"]:
            extract_root = Path(settings.BASE_DIR) / ".seed_cache" / "realistic_delivery_seed_package"
            if extract_root.exists():
                shutil.rmtree(extract_root)
            extract_root.mkdir(parents=True, exist_ok=True)

            with zipfile.ZipFile(zip_path, "r") as zf:
                zf.extractall(extract_root)

            rest_dir = extract_root / "seed_assets" / "restaurants"
            menu_dir = extract_root / "seed_assets" / "menu"

            media_root = (
                Path(settings.MEDIA_ROOT)
                if getattr(settings, "MEDIA_ROOT", None)
                else Path(settings.BASE_DIR) / "media"
            )
            photo_dir = media_root / "photo"
            photo_dir.mkdir(parents=True, exist_ok=True)

        rng = random.Random(20261225)
        password = options["password"]

        with transaction.atomic():
            owners = self._users("owner", 5, "owner", password, False)
            customers = self._users("customer", options["customers"], "customer", password, False)
            drivers = self._users("deliver", options["drivers"], "delivery", password, True)

            restaurants = self._restaurants(owners, rest_dir, photo_dir, rng)
            menu_by_rest = self._menu_items(
                restaurants, options["items_per_restaurant"], menu_dir, photo_dir, rng
            )
            self._carts(customers, menu_by_rest, rng)
            self._orders(
                customers, drivers, restaurants, menu_by_rest, options["orders_per_customer"], rng
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Seeded users, 25 Adama restaurants, 625+ menu items, carts, and orders."
            )
        )

    def _copy_photo(self, src: Path, dest_name: str, photo_dir: Path) -> str:
        dest = photo_dir / dest_name
        shutil.copy2(src, dest)
        return f"photo/{dest_name}"

    def _users(self, prefix, count, role, password, is_driver):
        out = []
        for i in range(1, count + 1):
            username = f"{prefix}{i}"
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": f"{username}@adama-delivery.et",
                    "first_name": prefix.capitalize(),
                    "last_name": str(i),
                    "phone": f"+25191{i:07d}"[:13],
                    "role": role,
                    "is_verified": True,
                    "Delivery_status": "available" if is_driver else None,
                },
            )
            if created:
                user.set_password(password)
                user.save()
            out.append(user)
        return out

    def _restaurants(self, owners, rest_dir, photo_dir, rng):
        restaurants = []
        for idx in range(1, 26):
            owner = owners[(idx - 1) // 5]
            cuisine = CUISINES[(idx - 1) % len(CUISINES)]
            lat, lon = ADAMA_COORDS[(idx - 1) % len(ADAMA_COORDS)]
            name = f"Adama {cuisine} House {idx:02d}"

            if rest_dir and photo_dir:
                src_img = rest_dir / f"restaurant_{idx:02d}.jpg"
                if not src_img.exists():
                    raise CommandError(f"Missing restaurant image in zip: {src_img}")
                rel_img = self._copy_photo(src_img, f"restaurant_{idx:02d}.jpg", photo_dir)
            else:
                rel_img = f"photo/restaurant_{idx:02d}.jpg"

            r, _ = Restaurants.objects.get_or_create(
                Res_name=name,
                defaults={
                    "owner": owner,
                    "is_appruved": True,
                    "image": rel_img,
                    "address": ADAMA_STREETS[(idx - 1) % len(ADAMA_STREETS)],
                    "description": f"{cuisine} restaurant in Adama.",
                    "phone": f"+25122111{idx:04d}",
                    "email": f"rest{idx:02d}@adama.et",
                    "opening_time": "07:00",
                    "closing_time": "22:00",
                    "cuisine_type": cuisine,
                    "map_latiude": lat + rng.uniform(-0.006, 0.006),
                    "map_logitude": lon + rng.uniform(-0.006, 0.006),
                    "rating": round(rng.uniform(4.0, 4.9), 1),
                },
            )
            if rest_dir and photo_dir and str(r.image) != rel_img:
                r.image = rel_img
                r.save(update_fields=["image"])
            restaurants.append(r)
        return restaurants

    def _menu_items(self, restaurants, min_items, menu_dir, photo_dir, rng):
        templates = [
            ("Doro Wot", "Traditional", Decimal("420.00"), "Spicy chicken stew with injera."),
            ("Kitfo", "Traditional", Decimal("480.00"), "Seasoned minced beef with spices."),
            ("Beyaynetu", "Ethiopian", Decimal("240.00"), "Assorted fasting stews on injera."),
            ("Firfir", "Ethiopian", Decimal("190.00"), "Shredded injera with berbere sauce."),
            ("Chechebsa", "Breakfast", Decimal("180.00"), "Spiced flatbread with butter."),
            ("Misir Wot", "Ethiopian", Decimal("170.00"), "Red lentil stew."),
            ("Shiro Wot", "Ethiopian", Decimal("160.00"), "Chickpea stew."),
            ("Tibs", "Ethiopian", Decimal("360.00"), "Sauteed beef cubes."),
            ("Spaghetti Bolognese", "Italian", Decimal("260.00"), "Spaghetti with meat sauce."),
            ("Margherita Pizza", "Italian", Decimal("450.00"), "Classic pizza."),
            ("Beef Burger", "Fast Food", Decimal("310.00"), "Beef burger with toppings."),
            ("Chocolate Cake", "Dessert", Decimal("210.00"), "Chocolate cake slice."),
            ("Avocado Juice", "Beverages", Decimal("130.00"), "Fresh avocado juice."),
            ("Mango Juice", "Beverages", Decimal("120.00"), "Fresh mango juice."),
            ("Orange Juice", "Beverages", Decimal("115.00"), "Fresh orange juice."),
            ("Ethiopian Coffee", "Beverages", Decimal("65.00"), "Traditional coffee."),
        ]

        by_rest = {}
        for r in restaurants:
            items = list(Menu_item.objects.filter(restaurant=r))
            n = len(items) + 1
            while len(items) < min_items:
                base_name, cat, base_price, desc = templates[(n - 1) % len(templates)]
                item_name = base_name if n <= len(templates) else f"{base_name} #{n}"

                if menu_dir and photo_dir:
                    src_img = match_menu_asset(item_name, menu_dir)
                    rel_img = self._copy_photo(src_img, f"menu_{src_img.name}", photo_dir)
                else:
                    rel_img = "photo/menu_tibs.jpg"

                price = (base_price + Decimal(rng.randrange(-20, 70, 10))).quantize(Decimal("0.01"))
                item, _ = Menu_item.objects.get_or_create(
                    restaurant=r,
                    Item_name=item_name,
                    defaults={
                        "price": price,
                        "image": rel_img,
                        "description": desc,
                        "Category": cat,
                        "is_available": True,
                    },
                )
                updates = []
                if not item.is_available:
                    item.is_available = True
                    updates.append("is_available")
                if menu_dir and photo_dir and str(item.image) != rel_img:
                    item.image = rel_img
                    updates.append("image")
                if updates:
                    item.save(update_fields=updates)
                items.append(item)
                n += 1
            by_rest[r.id] = items
        return by_rest

    def _carts(self, customers, menu_by_rest, rng):
        rest_ids = list(menu_by_rest.keys())
        for customer in customers:
            cart, _ = Cart.objects.get_or_create(user=customer)
            if CartItem.objects.filter(cart=cart).exists():
                continue
            r_id = rng.choice(rest_ids)
            for dish in rng.sample(menu_by_rest[r_id], k=min(2, len(menu_by_rest[r_id]))):
                CartItem.objects.create(cart=cart, menu_item=dish, quantity=rng.randint(1, 3))

    def _orders(self, customers, drivers, restaurants, menu_by_rest, per_customer, rng):
        now = timezone.now()
        for c_idx, customer in enumerate(customers):
            existing = Orders.objects.filter(customer=customer).count()
            for o_idx in range(existing, per_customer):
                rest = restaurants[(c_idx + o_idx) % len(restaurants)]
                driver = drivers[(c_idx + o_idx) % len(drivers)]
                status = STATUS_FLOW[(c_idx + o_idx) % len(STATUS_FLOW)]

                dishes = rng.sample(menu_by_rest[rest.id], k=min(2, len(menu_by_rest[rest.id])))
                total = Decimal("0.00")
                lines = []
                for dish in dishes:
                    qty = rng.randint(1, 2)
                    total += dish.price * qty
                    lines.append((dish, qty))

                order = Orders.objects.create(
                    customer=customer,
                    delivery=driver,
                    restaurants=rest,
                    status=status,
                    total_amount=total.quantize(Decimal("0.01")),
                    delivery_address=ADAMA_STREETS[(c_idx + o_idx) % len(ADAMA_STREETS)],
                    confirmed_at=now if status != "pending" else None,
                    preparing_at=now if status in {"preparing", "on_the_way", "delivered"} else None,
                    on_the_way_at=now if status in {"on_the_way", "delivered"} else None,
                    delivered_at=now if status == "delivered" else None,
                )
                for dish, qty in lines:
                    OrderItem.objects.create(order=order, menuitem=dish, quantity=qty)

                Payments.objects.create(
                    order=order,
                    amount=order.total_amount,
                    status="paid" if status == "delivered" else "pending",
                )
                if status == "delivered":
                    Reviews.objects.create(order=order, rating=Decimal(rng.choice(["4.0", "4.5", "5.0"])))
