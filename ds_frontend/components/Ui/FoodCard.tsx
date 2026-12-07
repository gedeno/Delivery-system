"use client";

// components/FoodCard.tsx
import Image from "next/image";
import Link from "next/link";
import Button from "./Button";
import { Menu } from "@/app/lib/types";
import { MenuData } from "@/app/lib/Menudata";
import { Plus, Check, Leaf } from "lucide-react";
import api from "@/app/lib/api";
import { useState } from "react";

interface MenuProp{
  item:Menu
  variant: string
}


export default function FoodCard({item }:MenuProp ) {
  const menus =  MenuData
  const Vegan = "better food"
  const [inCart, setInCart] = useState(item.incart);


  
  const toggleCart = () =>{
        api.post(`/restaurants/cart-item/toggle_cart/?menu_id=${item.id}`, {"quantity": 1})
        .then((res) =>{
            console.log(res.data)
            setInCart(!inCart)
        }).catch((error)=>{
            console.log(error)
        })

    }

  return(

      <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-2 ring-1 ring-neutral-200/80 transition-all duration-300 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.28)] hover:ring-neutral-300 motion-safe:hover:-translate-y-0.5 dark:bg-neutral-900 dark:ring-neutral-800 dark:hover:ring-neutral-700 dark:hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.8)]">
      {/* image (taller: was aspect-[4/3]) */}
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[20px] bg-neutral-100 dark:bg-neutral-800">
        <span
          aria-hidden
          className="absolute inset-0 grid place-items-center text-4xl font-semibold text-neutral-300 dark:text-neutral-600"
        >
          {item.Item_name?.charAt(0).toUpperCase()}
        </span>

        {item.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.Item_name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
        )}

        {/* soft gradient so badges stay readable on any photo */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/20 to-transparent"
        />

        {Vegan && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-700 shadow-sm dark:bg-neutral-900 dark:text-emerald-400">
            <Leaf size={12} aria-hidden strokeWidth={2.25} />
            Vegan
          </span>
        )}

        {/* in-cart indicator */}
        {inCart && (
          <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-[#d4472f] text-white shadow-sm">
            <Check size={15} aria-hidden strokeWidth={2.75} />
            <span className="sr-only">In your cart</span>
          </span>
        )}
      </div>

      {/* details */}
      <div className="flex flex-1 flex-col px-2 pb-1 pt-3.5 sm:px-2.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-[15px] font-semibold leading-snug tracking-tight text-neutral-900 sm:text-base dark:text-white">
            {/* the link covers the whole card; the button below sits above it */}
            <Link
              href={`/menulist/${item.id}`}
              className="line-clamp-2 outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-neutral-900/60 dark:focus-visible:after:ring-white/60"
            >
              {item.Item_name}
            </Link>
          </h3>

          <span className="shrink-0 text-[15px] font-semibold tabular-nums text-neutral-900 sm:text-base dark:text-white">
            {item.price}
          </span>
        </div>

        {item.Category && (
          <p className="mt-1 line-clamp-1 text-[12px] leading-relaxed text-neutral-500 sm:text-[13px] dark:text-neutral-400">
            {item.Category}
          </p>
        )}

        <Button
          variant="outline"
          onClick={toggleCart}
          aria-pressed={inCart}
          className={`relative z-10 mt-4 w-full justify-center gap-1.5 rounded-full pt-0 text-sm font-medium transition-all duration-200 active:scale-[0.97] ${
            inCart
              ? "border-[#d4472f] bg-[#d4472f]/10 text-[#d4472f] hover:bg-[#d4472f]/15 dark:border-[#ff8a73] dark:bg-[#ff8a73]/10 dark:text-[#ff8a73]"
              : "border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-700 dark:border-white dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          }`}
        >
          <Plus
            size={18}
            aria-hidden
            strokeWidth={2.25}
            className={`transition-transform duration-300 ${
              inCart ? "rotate-45" : ""
            }`}
          />
          {inCart ? "Remove" : "Add to cart"}
        </Button>
      </div>
    </article>
  )
}
