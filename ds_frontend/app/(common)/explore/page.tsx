"use client";

// app/(common)/explore/page.tsx — discover kitchens and dishes: search, sort, switch tabs
import Link from "next/link";
import { useState } from "react";
import FoodCard from "@/components/Ui/FoodCard";
import RestaurantCard from "@/components/Ui/RestaurantCard";

import { MenuData } from "@/app/lib/Menudata";
import { RestaurantData } from "@/app/lib/restaurantdata";
import Reveal from "@/components/home/revel";

const tabs = [
  { id: "kitchens", label: "Kitchens", emoji: "🏠", sorts: [["rating", "Top rated"], ["name", "A–Z"]] },
  { id: "dishes", label: "Dishes", emoji: "🍲", sorts: [["low", "Price: low to high"], ["high", "Price: high to low"], ["name", "A–Z"]] },
];

const field =
  "rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-[14px] text-neutral-900 shadow-sm transition-all placeholder:text-neutral-500 hover:border-[#237a57]/50 focus:border-[#237a57] focus:outline-none focus:ring-2 focus:ring-[#237a57]/30 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-emerald-400/50 dark:focus:border-emerald-400 dark:focus:ring-emerald-400/30";

export default function ExplorePage() {
  const [tab, setTab] = useState("kitchens");
  const [sort, setSort] = useState("rating");
  const [q, setQ] = useState("");

  const menusRaw = MenuData();
  const restaurantsRaw = RestaurantData();
  const menus = menusRaw || [];
  const restaurants = restaurantsRaw || [];
  const loading = menusRaw == null || restaurantsRaw == null;

  const s = q.trim().toLowerCase();
  const kitchens = restaurants
    .filter((r) => `${r.Res_name} ${r.cuisine_type} ${r.address}`.toLowerCase().includes(s))
    .sort((a, b) => (sort === "name" ? a.Res_name.localeCompare(b.Res_name) : Number(b.rating) - Number(a.rating)));
  const dishes = menus
    .filter((m) => `${m.Item_name} ${m.Category} ${m.restaurants?.Res_name}`.toLowerCase().includes(s))
    .sort((a, b) => (sort === "name" ? a.Item_name.localeCompare(b.Item_name) : sort === "high" ? b.price - a.price : a.price - b.price));

  const current = tabs.find((t) => t.id === tab)!;
  const results = tab === "kitchens" ? kitchens : dishes;

  return (
    <div className="min-h-screen w-full bg-[#faf8f3] text-[#1b2b24] transition-colors dark:bg-neutral-950 dark:text-white">
      <style>{`
        @keyframes ex-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        @keyframes ex-float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-10px) rotate(-8deg)}}
        .ex-rise{animation:ex-rise .6s cubic-bezier(.2,.7,.2,1) both}
        .ex-float{animation:ex-float 6s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.ex-rise,.ex-float{animation:none}}
      `}</style>

      {/* header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#237a57] via-[#1d6849] to-[#164d38] px-5 pb-24 pt-10 text-white sm:px-8 md:pb-28 md:pt-14 lg:px-12 xl:px-16 dark:from-emerald-950 dark:via-neutral-950 dark:to-neutral-950">
        <span aria-hidden className="pointer-events-none absolute -left-16 -top-20 size-72 rounded-full bg-white/10 blur-3xl dark:bg-emerald-400/10" />
        <span aria-hidden className="pointer-events-none absolute -bottom-24 right-1/4 size-72 rounded-full bg-[#f2a900]/20 blur-3xl motion-safe:animate-pulse" />
        <span aria-hidden className="ex-float pointer-events-none absolute right-[8%] top-10 hidden text-[72px] opacity-80 md:block">🧭</span>
        <span aria-hidden className="ex-float pointer-events-none absolute right-[22%] top-28 hidden text-[48px] opacity-70 [animation-delay:1.5s] md:block">🍕</span>

        <div className="ex-rise relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">Discover</p>
          <h1 className="mt-1 text-[38px] font-extrabold leading-tight tracking-tight sm:text-[52px] md:text-[64px]">Explore</h1>
          <p className="mt-3 max-w-xl text-[15px] text-white/80 sm:text-[17px]">Find your next favorite kitchen or dish, right around the block.</p>
          <div className="mt-6 flex flex-wrap gap-3 text-[12px] font-semibold">
            {[[restaurants.length, "kitchens"], [menus.length, "dishes"]].map(([n, l]) => (
              <span key={l} className="rounded-full bg-white/15 px-4 py-1.5 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/25">{loading ? "…" : n} {l}</span>
            ))}
            <Link href="/cuisines" className="rounded-full bg-white px-4 py-1.5 text-[#237a57] transition-all hover:-translate-y-0.5 hover:shadow-lg dark:bg-emerald-400 dark:text-neutral-950">Browse by cuisine →</Link>
          </div>
        </div>
      </section>

      <main className="w-full px-5 pb-20 sm:px-8 lg:px-12 xl:px-16">
        {/* controls */}
        <div className="-mt-12 flex flex-col gap-3 rounded-3xl border border-neutral-200 bg-white p-3 shadow-xl dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none md:flex-row md:items-center">
          <div role="tablist" className="flex rounded-2xl bg-[#faf8f3] p-1 dark:bg-neutral-950">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => { setTab(t.id); setSort(t.sorts[0][0]); }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[13px] font-semibold transition-all duration-300 active:scale-95 ${
                  tab === t.id
                    ? "bg-[#237a57] text-white shadow-md shadow-[#237a57]/25 dark:bg-emerald-400 dark:text-neutral-950"
                    : "text-neutral-600 hover:text-[#237a57] dark:text-neutral-400 dark:hover:text-emerald-400"
                }`}
              >
                <span aria-hidden>{t.emoji}</span> {t.label}
              </button>
            ))}
          </div>

          <label className="flex-1">
            <span className="sr-only">Search</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${current.label.toLowerCase()}…`} className={`w-full ${field}`} />
          </label>

          <label>
            <span className="sr-only">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={`w-full cursor-pointer md:w-52 ${field}`}>
              {current.sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </div>

        <p aria-live="polite" className="mt-6 text-[13px] text-neutral-500 dark:text-neutral-400">
          {loading ? "Loading…" : <><b className="text-[#1b2b24] dark:text-white">{results.length}</b> {tab} {s && <>for “{q}”</>}</>}
        </p>

        {/* results (re-animate on tab change) */}
        <div key={tab} className="ex-rise mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-64 rounded-3xl bg-neutral-200 motion-safe:animate-pulse dark:bg-neutral-800" style={{ animationDelay: `${(i % 4) * 120}ms` }} />
              ))
            : results.map((x: any, i) => (
                <Reveal key={x.id} delay={(i % 4) * 90} from="zoom">
                  {tab === "kitchens" ? <RestaurantCard item={x} /> : <FoodCard variant="user" item={x} />}
                </Reveal>
              ))}
        </div>

        {!loading && results.length === 0 && (
          <div className="ex-rise mt-4 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-neutral-300 px-6 py-14 text-center dark:border-neutral-700">
            <span aria-hidden className="text-[36px]">🔎</span>
            <p className="text-[14px] text-neutral-500 dark:text-neutral-400">Nothing found. Try a different search.</p>
            <button onClick={() => setQ("")} className="mt-2 rounded-full bg-[#237a57] px-5 py-2 text-[12px] font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-95 dark:bg-emerald-400 dark:text-neutral-950">Clear search</button>
          </div>
        )}
      </main>
    </div>
  );
}