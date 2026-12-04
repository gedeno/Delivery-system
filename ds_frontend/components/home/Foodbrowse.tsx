"use client"
// components/FoodBrowse.tsx
import Link from "next/link";
import { useState } from "react";
import Button from "../Ui/Button";
import FoodCard from "../Ui/FoodCard";
import { MenuData } from "@/app/lib/Menudata";
import { RestaurantData } from "@/app/lib/restaurantdata";
import RestaurantCard from "../Ui/RestaurantCard";
import Reveal from "./revel";



/* ---------- Data (replace with your API / CMS) ---------- */

type Cat = { id: string; label: string; emoji: string; keys: string[] }; // keys = words matched against Category / cuisine_type / name

const categories: Cat[] = [
  { id: "all", label: "All food", emoji: "", keys: [] },
  { id: "bowls", label: "Fresh bowls", emoji: "🥗", keys: ["bowl", "salad", "healthy"] },
  { id: "pizza", label: "Pizza", emoji: "🍕", keys: ["pizza", "italian", "pasta"] },
  { id: "burgers", label: "Burgers", emoji: "🍔", keys: ["burger", "american", "fries", "sandwich"] },
  { id: "plant", label: "Plant-based", emoji: "🌿", keys: ["plant", "vegan", "vegetarian"] },
  { id: "asian", label: "Asian", emoji: "🍜", keys: ["asian", "chinese", "thai", "japan", "sushi", "noodle", "ramen", "korean", "indian"] },
  { id: "coffee", label: "Coffee", emoji: "☕", keys: ["coffee", "cafe", "café", "espresso", "latte", "bakery"] },
];

// does this item belong to the chosen category? ("All food" matches everything)
const matches = (c: Cat, ...texts: (string | undefined)[]) =>
  c.keys.length === 0 || c.keys.some((k) => texts.join(" ").toLowerCase().includes(k));



/* ---------- Small internal pieces ---------- */

function SectionHeader({
  title,
  linkLabel,
  href,
  eyebrow,
}: {
  title: string;
  linkLabel: string;
  href: string;
  eyebrow?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-200 pb-4 dark:border-neutral-800">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#d4472f] dark:text-[#ff8a73]">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-1 text-[26px] font-extrabold tracking-tight text-[#1b2b24] sm:text-[32px] dark:text-white">
          {title}
        </h2>
      </div>
      <Link
        href={href}
        className="group inline-flex items-center gap-2 pb-1 text-[13px] font-semibold text-[#237a57] dark:text-emerald-400"
      >
        <span className="bg-gradient-to-r from-current to-current bg-[length:0%_2px] bg-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_2px]">
          {linkLabel}
        </span>
        <span aria-hidden className="grid size-7 place-items-center rounded-full bg-[#e3efe4] transition-all duration-200 group-hover:translate-x-1 group-hover:bg-[#237a57] group-hover:text-white dark:bg-emerald-400/10 dark:group-hover:bg-emerald-400 dark:group-hover:text-neutral-950">
          →
        </span>
      </Link>
    </div>
  );
}

function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-neutral-200 bg-white motion-safe:animate-pulse dark:border-neutral-800 dark:bg-neutral-900" style={{ animationDelay: `${(i % 4) * 120}ms` }}>
          <div className="aspect-[4/3] bg-neutral-200 dark:bg-neutral-800" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-2/3 rounded-full bg-neutral-200 dark:bg-neutral-800" />
            <div className="h-3 w-1/2 rounded-full bg-neutral-100 dark:bg-neutral-800" />
            <div className="h-8 w-24 rounded-full bg-neutral-100 dark:bg-neutral-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div className="fb-rise mt-8 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-neutral-300 bg-white/60 px-6 py-14 text-center transition-colors hover:border-[#237a57]/50 dark:border-neutral-700 dark:bg-neutral-900/50 dark:hover:border-emerald-400/50">
      <span aria-hidden className="text-[36px]">{emoji}</span>
      <p className="text-[14px] text-neutral-500 dark:text-neutral-400">{text}</p>
    </div>
  );
}

function PromoCard({
  tone,
  eyebrow,
  title,
  text,
  cta,
  href,
}: {
  tone: "peach" | "mint";
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  href: string;
}) {
  const peach = tone === "peach";
  return (
    <div
      className={`group relative flex min-h-[260px] overflow-hidden rounded-[28px] p-7 text-white shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl sm:p-10 ${
        peach
          ? "bg-gradient-to-br from-[#d4472f] via-[#c93f2a] to-[#8f2a1a] hover:shadow-[#d4472f]/30 dark:ring-1 dark:ring-[#ff8a73]/20 dark:hover:ring-[#ff8a73]/50"
          : "bg-gradient-to-br from-[#237a57] via-[#1d6849] to-[#164d38] hover:shadow-[#237a57]/30 dark:ring-1 dark:ring-emerald-400/20 dark:hover:ring-emerald-400/50"
      }`}
    >
      {/* big decorative emoji + rings */}
      <span aria-hidden className="pointer-events-none absolute -right-6 -top-6 size-48 rounded-full border border-white/15 transition-transform duration-500 group-hover:scale-125" />
      <span aria-hidden className="pointer-events-none absolute -bottom-16 -right-10 size-56 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-110" />
      <span aria-hidden className="pointer-events-none absolute bottom-4 right-6 text-[88px] opacity-90 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 sm:text-[110px]">
        {peach ? "🎁" : "🥪"}
      </span>

      <div className="relative flex max-w-[78%] flex-col items-start sm:max-w-[62%]">
        <p className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wide backdrop-blur-sm">
          {eyebrow}
        </p>
        <h3 className="mt-5 text-[26px] font-extrabold leading-tight tracking-tight sm:text-[32px]">
          {title}
        </h3>
        <p className="mt-3 text-[13px] leading-relaxed text-white/80">
          {text}
        </p>
        <Button
          href={href}
          variant="light"
          className="mt-6"
        >
          {cta}
        </Button>
      </div>
    </div>
  );
}

export default function FoodBrowse() {
  const [active, setActive] = useState("all");
  const menusRaw = MenuData()
  const restaurantsRaw = RestaurantData()
  const menus = menusRaw || []
  const restaurants = restaurantsRaw || []
  const loadingMenus = menusRaw == null
  const loadingRestaurants = restaurantsRaw == null

  // filter both lists by the selected category tile
  const cat = categories.find((c) => c.id === active) || categories[0]
  const shownRestaurants = restaurants.filter((r) => matches(cat, r.cuisine_type, r.Res_name, r.description))
  const shownMenus = menus.filter((m) => matches(cat, m.Category, m.Item_name, m.description))

  return (
    <section className="w-full bg-[#faf8f3] transition-colors dark:bg-neutral-950">
      <style>{`
        @keyframes fb-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        .fb-rise{animation:fb-rise .6s cubic-bezier(.2,.7,.2,1) both}
        .fb-scroll{scrollbar-width:none}.fb-scroll::-webkit-scrollbar{display:none}
        @media (prefers-reduced-motion:reduce){.fb-rise{animation:none}}
      `}</style>

      <div className="w-full space-y-16 px-5 py-14 sm:px-8 md:py-20 lg:px-12 xl:px-16">
        {/* Follow your craving */}
        <div>
          <Reveal>
          <SectionHeader
            eyebrow="Browse"
            title="Follow your craving"
            linkLabel="All cuisines"
            href="/cuisines"
          />
          </Reveal>
          <div
            role="tablist"
            aria-label="Cuisine filter"
            className="fb-scroll -mx-5 mt-8 flex snap-x gap-3 overflow-x-auto px-5 py-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-7"
          >
            {categories.map((c) => {
              const selected = c.id === active;
              const n = menus.filter((m) => matches(c, m.Category, m.Item_name, m.description)).length;
              return (
                <button
                  key={c.id}
                  style={{ animationDelay: `${categories.indexOf(c) * 70}ms` }}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActive(c.id)}
                  className={`fb-rise group flex w-[92px] shrink-0 snap-start flex-col items-center gap-2.5 rounded-3xl border p-4 transition-all duration-300 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#237a57] sm:w-auto ${
                    selected
                      ? "-translate-y-1 border-[#237a57] bg-[#237a57] text-white shadow-xl shadow-[#237a57]/25 dark:border-emerald-400 dark:bg-emerald-400 dark:text-neutral-950 dark:shadow-emerald-400/20"
                      : "border-neutral-200 bg-white text-neutral-700 hover:-translate-y-1 hover:border-[#237a57]/50 hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-emerald-400/50 dark:hover:shadow-[0_14px_30px_-16px_rgba(52,211,153,0.35)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-12 place-items-center rounded-2xl text-[26px] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${
                      selected ? "bg-white/20 dark:bg-neutral-950/15" : "bg-[#faf8f3] dark:bg-neutral-800"
                    }`}
                  >
                    {c.emoji || "🍽️"}
                  </span>
                  <span className="text-[12px] font-semibold leading-tight">{c.label}</span>
                  {!loadingMenus && <span className="-mt-1 text-[10px] opacity-70">{n} {n === 1 ? "dish" : "dishes"}</span>}
                </button>
              );
            })}
          </div>
          {!loadingMenus && !loadingRestaurants && (
            <p aria-live="polite" className="mt-4 text-[13px] text-neutral-500 dark:text-neutral-400">
              Showing <b className="text-[#1b2b24] dark:text-white">{shownRestaurants.length}</b> {shownRestaurants.length === 1 ? "kitchen" : "kitchens"} and{" "}
              <b className="text-[#1b2b24] dark:text-white">{shownMenus.length}</b> {shownMenus.length === 1 ? "dish" : "dishes"}
              {cat.id !== "all" && <> for <b className="text-[#237a57] dark:text-emerald-400">{cat.label}</b></>}.
            </p>
          )}
        </div>

        {/* Neighborhood favorites */}
        <div>
          <Reveal>
          <SectionHeader
            eyebrow="Near you"
            title="Neighborhood favorites"
            linkLabel="View all"
            href="/restaurantlist"
          />
          </Reveal>
          {loadingRestaurants ? (
            <SkeletonGrid />
          ) : shownRestaurants.length ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">
              {shownRestaurants.map((item, i)=>(
                <Reveal key={item.id} delay={(i % 4) * 90} from="zoom">
                  <RestaurantCard item= {item}/>
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState emoji="🍽️" text="No kitchens in this category yet. Try another cuisine." />
          )}
        </div>

        {/* Promos */}
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal from="left">
          <PromoCard
            tone="peach"
            eyebrow="A little welcome gift"
            title="Your first bite is on us."
            text="Save $2.50 on your first order over $25 with WELCOME10."
            cta="Discover your first order"
            href="/restaurants"
          />
          </Reveal>
          <Reveal from="right" delay={120}>
          <PromoCard
            tone="mint"
            eyebrow="Lunch, sorted"
            title="Fresh lunch. Less delivery."
            text="Free delivery at Little Ember Pizza on orders over $25."
            cta="Explore lunch favorites"
            href="/lunch"
          />
          </Reveal>
        </div>

        {/* Dishes */}
        <div>
          <Reveal>
          <SectionHeader
            eyebrow="On the menu"
            title="Dishes worth staying in for"
            linkLabel="View all"
            href="/menulist"
          />
          </Reveal>
          {loadingMenus ? (
            <SkeletonGrid />
          ) : shownMenus.length ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">
              {shownMenus.map((item, i)=>(
                <Reveal key={item.id} delay={(i % 4) * 90} from="zoom">
                  <FoodCard variant="user" item= {item}/>
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState emoji="🥗" text="No dishes in this category yet. Try another cuisine." />
          )}
        </div>
      </div>
    </section>
  );
}