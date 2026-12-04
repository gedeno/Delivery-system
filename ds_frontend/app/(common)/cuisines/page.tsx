"use client";

// app/(common)/cuisines/page.tsx — all cuisines: pick one to see its kitchens and dishes
import Link from "next/link";
import { useState, type ReactNode } from "react";
import FoodCard from "@/components/Ui/FoodCard";
import RestaurantCard from "@/components/Ui/RestaurantCard";

import { MenuData } from "@/app/lib/Menudata";
import { RestaurantData } from "@/app/lib/restaurantdata";
import Reveal from "@/components/home/revel";

/* ---------- data: keys are matched against Category / cuisine_type / name ---------- */

const cuisines = [
  { id: "all", label: "All food", emoji: "🍽️", keys: [] as string[] },
  { id: "bowls", label: "Fresh bowls", emoji: "🥗", keys: ["bowl", "salad", "healthy"] },
  { id: "pizza", label: "Pizza", emoji: "🍕", keys: ["pizza", "italian", "pasta"] },
  { id: "burgers", label: "Burgers", emoji: "🍔", keys: ["burger", "american", "fries", "sandwich"] },
  { id: "plant", label: "Plant-based", emoji: "🌿", keys: ["plant", "vegan", "vegetarian"] },
  { id: "asian", label: "Asian", emoji: "🍜", keys: ["asian", "chinese", "thai", "japan", "noodle", "ramen", "korean", "indian"] },
  { id: "coffee", label: "Coffee", emoji: "☕", keys: ["coffee", "cafe", "café", "espresso", "latte", "bakery"] },
  { id: "ethiopian", label: "Ethiopian", emoji: "🫓", keys: ["ethiopian", "habesha", "injera", "wat", "tibs"] },
  { id: "mexican", label: "Mexican", emoji: "🌮", keys: ["mexican", "taco", "burrito"] },
  { id: "seafood", label: "Seafood", emoji: "🍣", keys: ["seafood", "fish", "sushi"] },
  { id: "desserts", label: "Desserts", emoji: "🍰", keys: ["dessert", "cake", "sweet", "ice cream"] },
];
type Cuisine = (typeof cuisines)[number];

const tones = [
  "from-[#e3efe4] to-[#cfe5d3] dark:from-emerald-400/10 dark:to-emerald-400/5",
  "from-[#fff0e6] to-[#ffe2d0] dark:from-[#d4472f]/10 dark:to-[#d4472f]/5",
  "from-[#fdf0c9] to-[#f9e2a4] dark:from-amber-400/10 dark:to-amber-400/5",
];

const has = (c: Cuisine, ...t: (string | undefined)[]) =>
  c.keys.length === 0 || c.keys.some((k) => t.join(" ").toLowerCase().includes(k));

/* ---------- small helpers ---------- */

const Pulse = ({ n, cls }: { n: number; cls: string }) => (
  <>{Array.from({ length: n }).map((_, i) => <div key={i} className={`motion-safe:animate-pulse ${cls}`} style={{ animationDelay: `${(i % 4) * 120}ms` }} />)}</>
);

// one titled grid of cards (kitchens or dishes)
function Block({ title, href, items, render, loading }: { title: string; href: string; items: any[]; render: (x: any) => ReactNode; loading: boolean }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3 border-b border-neutral-200 pb-4 dark:border-neutral-800">
        <h2 className="flex items-center gap-3 text-[22px] font-extrabold tracking-tight sm:text-[26px]">
          {title}
          {!loading && <span className="rounded-full bg-[#e3efe4] px-3 py-1 text-[12px] font-bold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">{items.length}</span>}
        </h2>
        <Link href={href} className="group inline-flex items-center gap-2 text-[13px] font-semibold text-[#237a57] dark:text-emerald-400">
          View all <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">
        {loading ? (
          <Pulse n={4} cls="h-64 rounded-3xl bg-neutral-200 dark:bg-neutral-800" />
        ) : (
          items.map((x, i) => <Reveal key={x.id} delay={(i % 4) * 90} from="zoom">{render(x)}</Reveal>)
        )}
      </div>

      {!loading && items.length === 0 && (
        <p className="rounded-3xl border border-dashed border-neutral-300 px-6 py-12 text-center text-[14px] text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
          Nothing here yet. Try another cuisine.
        </p>
      )}
    </section>
  );
}

/* ---------- page ---------- */

export default function CuisinesPage() {
  const [active, setActive] = useState("all");
  const [q, setQ] = useState("");

  const menusRaw = MenuData();
  const restaurantsRaw = RestaurantData();
  const menus = menusRaw || [];
  const restaurants = restaurantsRaw || [];
  const loading = menusRaw == null || restaurantsRaw == null;

  const kitchensOf = (c: Cuisine) => restaurants.filter((r) => has(c, r.cuisine_type, r.Res_name, r.description));
  const dishesOf = (c: Cuisine) => menus.filter((m) => has(c, m.Category, m.Item_name, m.description));

  const cat = cuisines.find((c) => c.id === active) || cuisines[0];
  const list = cuisines.filter((c) => c.label.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="min-h-screen w-full bg-[#faf8f3] text-[#1b2b24] transition-colors dark:bg-neutral-950 dark:text-white">
      <style>{`
        @keyframes cu-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        @keyframes cu-float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-10px) rotate(8deg)}}
        .cu-rise{animation:cu-rise .6s cubic-bezier(.2,.7,.2,1) both}
        .cu-float{animation:cu-float 6s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.cu-rise,.cu-float{animation:none}}
      `}</style>

      {/* header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#237a57] via-[#1d6849] to-[#164d38] px-5 pb-24 pt-10 text-white sm:px-8 md:pb-28 md:pt-14 lg:px-12 xl:px-16 dark:from-emerald-950 dark:via-neutral-950 dark:to-neutral-950">
        <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-white/10 blur-3xl dark:bg-emerald-400/10" />
        <span aria-hidden className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-[#f2a900]/20 blur-3xl motion-safe:animate-pulse" />
        <span aria-hidden className="cu-float pointer-events-none absolute right-[8%] top-10 hidden text-[72px] opacity-80 md:block">🍜</span>
        <span aria-hidden className="cu-float pointer-events-none absolute right-[22%] top-28 hidden text-[48px] opacity-70 [animation-delay:1.5s] md:block">🥗</span>

        <div className="cu-rise relative">
          <Link href="/" className="group inline-flex items-center gap-2 text-[12px] font-semibold text-white/80 hover:text-white">
            <span aria-hidden className="transition-transform group-hover:-translate-x-1">←</span> Back home
          </Link>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">Browse</p>
          <h1 className="mt-1 text-[38px] font-extrabold leading-tight tracking-tight sm:text-[52px] md:text-[64px]">All cuisines</h1>
          <p className="mt-3 max-w-xl text-[15px] text-white/80 sm:text-[17px]">Pick a flavor and see the neighborhood kitchens and dishes that match.</p>

          <label className="mt-8 flex max-w-xl items-center gap-3 rounded-full bg-white/15 px-5 py-3.5 ring-1 ring-white/25 backdrop-blur-md transition-all focus-within:bg-white/25 focus-within:ring-2 focus-within:ring-white/60">
            <span aria-hidden>🔍</span>
            <span className="sr-only">Search cuisines</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cuisines…" className="w-full bg-transparent text-[15px] text-white placeholder:text-white/60 focus:outline-none" />
            {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="text-white/70 hover:text-white">✕</button>}
          </label>
        </div>
      </section>

      <main className="w-full px-5 pb-20 sm:px-8 lg:px-12 xl:px-16">
        {/* cuisine tiles */}
        <div role="tablist" aria-label="Cuisines" className="-mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {loading ? (
            <Pulse n={12} cls="h-36 rounded-3xl bg-neutral-200 dark:bg-neutral-800" />
          ) : (
            list.map((c, i) => {
              const on = c.id === active;
              return (
                <Reveal key={c.id} delay={(i % 6) * 70} from="zoom">
                  <button
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(c.id)}
                    className={`group relative h-full w-full overflow-hidden rounded-3xl border p-5 text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#237a57] ${
                      on
                        ? "border-[#237a57] bg-[#237a57] text-white shadow-xl shadow-[#237a57]/25 dark:border-emerald-400 dark:bg-emerald-400 dark:text-neutral-950"
                        : `border-neutral-200 bg-gradient-to-br ${tones[i % 3]} hover:border-[#237a57]/50 dark:border-neutral-800 dark:hover:border-emerald-400/50 dark:hover:shadow-[0_14px_30px_-16px_rgba(52,211,153,0.35)]`
                    }`}
                  >
                    <span aria-hidden className="inline-block text-[40px] transition-transform duration-500 group-hover:rotate-[20deg] group-hover:scale-125">{c.emoji}</span>
                    <p className="mt-3 text-[15px] font-bold">{c.label}</p>
                    <p className="mt-1 text-[11px] opacity-70">{kitchensOf(c).length} kitchens · {dishesOf(c).length} dishes</p>
                  </button>
                </Reveal>
              );
            })
          )}
        </div>

        {!loading && list.length === 0 && (
          <p className="mt-8 text-center text-[14px] text-neutral-500 dark:text-neutral-400">No cuisine matches “{q}”.</p>
        )}

        {/* results for the picked cuisine (re-animates on every pick) */}
        <div key={active} className="cu-rise mt-14 space-y-14">
          <Block title={`Kitchens · ${cat.label}`} href="/restaurantlist" loading={loading} items={kitchensOf(cat)} render={(r) => <RestaurantCard item={r} />} />
          <Block title={`Dishes · ${cat.label}`} href="/menulist" loading={loading} items={dishesOf(cat)} render={(m) => <FoodCard variant="user" item={m} />} />
        </div>
      </main>
    </div>
  );
}