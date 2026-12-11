"use client";

import { useState } from "react";

import { RestaurantData } from "@/app/lib/restaurantdata";
import type { CartItem, Restaurant } from "@/app/lib/types";
import CartData from "@/app/lib/CartData";
import CartLayout from "@/components/cartcomp/CartLayout";
import CartList from "@/components/cartcomp/CartList";
import OrderSummary from "@/components/cartcomp/OrderSummary";

const BASE_DELIVERY_FEE = 2.3;
const DELIVERY_PER_ITEM = 0.75;
const SERVICE_FEE = 0.97;

export default function CartPage() {
  const cartData = CartData();
  const restaurantData = RestaurantData();
  const [selected, setSelected] = useState<number[]>([]);

  if (cartData == null || restaurantData == null) return <CartLayout status="loading" />;

  const cartItems = cartData as CartItem[];
  if (cartItems.length === 0) return <CartLayout status="empty" />;

  const restaurants = (restaurantData as Restaurant[]).filter((r) =>
    cartItems.some((i) => i.menu_item.restaurants.id === r.id)
  );

  const chosen = cartItems.filter((i) => selected.includes(i.id));
  const kitchen = chosen[0]?.menu_item.restaurants;

  const toggleItem = (item: CartItem) => {
    if (selected.includes(item.id)) {
      setSelected(selected.filter((id) => id !== item.id));
    } else if (kitchen && kitchen.id !== item.menu_item.restaurants.id) {
      setSelected([item.id]);
    } else {
      setSelected([...selected, item.id]);
    }
  };

  const toggleKitchen = (ids: number[]) => {
    const allPicked = ids.every((id) => selected.includes(id));
    setSelected(allPicked ? [] : ids);
  };

  const count = chosen.reduce((s, i) => s + i.quantity, 0);
  const subtotal = chosen.reduce((s, i) => s + i.menu_item.price * i.quantity, 0);
  const delivery = count ? BASE_DELIVERY_FEE + count * DELIVERY_PER_ITEM : 0;
  const service = count ? SERVICE_FEE : 0;
  const total = subtotal + delivery + service;
  const cartQty = cartItems.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartLayout stats={[[String(cartQty), "items"], [`$${subtotal.toFixed(2)}`, "selected"]]}>
      <form id="cart-form" noValidate className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <CartList
          restaurants={restaurants}
          cartItems={cartItems}
          selected={selected}
          kitchenId={kitchen?.id}
          onToggleItem={toggleItem}
          onToggleKitchen={toggleKitchen}
        />
        <OrderSummary kitchen={kitchen} count={count} subtotal={subtotal} delivery={delivery} service={service} total={total} />
      </form>
    </CartLayout>
  );
}