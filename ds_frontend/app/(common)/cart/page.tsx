"use client";

// Same UI as before. The only logic is item selection (see "selection logic" below).
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, Clock, MapPin, Minus, Plus, ShieldCheck, ShoppingBag, Star, Trash2 } from "lucide-react";
import Input from "@/components/Ui/Input";
import Button from "@/components/Ui/Button";
import { CartStyles } from "@/components/Ui/CartCard";
import type { Cart, CartItem, Menu, Restaurant } from "@/app/lib/types";

/* ---------- mock data ---------- */

const BASE_DELIVERY_FEE = 2.3;
const DELIVERY_PER_ITEM = 0.75;
const SERVICE_FEE = 0.97;
const ETA = "20–30 min";

const cart: Cart = { id: 1, user: 1 };
const rest = (id: number, Res_name: string, address: string, rating: string): Restaurant => ({
  id, Res_name, address, rating, image: "", description: "", phone: "", email: "",
  opening_time: "08:00", closing_time: "22:00", cuisine_type: "", map_logitude: 0, map_latiude: 0,
});
const R = [rest(1, "Mama's Kitchen", "Bole Road", "4.8"), rest(2, "Habesha Grill", "Piassa", "4.6"), rest(3, "Green Bowl", "Kazanchis", "4.5")];

const line = (id: number, r: Restaurant, Item_name: string, price: number, quantity: number, description: string, is_available = true): CartItem => ({
  id, cart, quantity,
  menu_item: { id, Item_name, price, description, image: "", Category: "Main", is_available, incart: true, restaurants: r } as Menu,
});
const ITEMS: CartItem[] = [
  line(1, R[0], "Doro Wat", 12, 1, "Slow-cooked chicken stew with boiled egg and injera."),
  line(2, R[0], "Shiro Tegabino", 8.5, 2, "Creamy chickpea stew served bubbling hot."),
  line(3, R[1], "Kitfo", 14, 1, "Minced beef seasoned with mitmita and niter kibbeh."),
  line(4, R[1], "Tibs", 11.5, 1, "Sautéed beef cubes with onion and rosemary."),
  line(5, R[2], "Quinoa Salad", 9, 1, "Fresh greens, quinoa and lemon dressing."),
  line(6, R[2], "Avocado Smoothie", 5, 2, "Thick, cold and sweet.", false),
];

/* ---------- helpers & styles ---------- */

const money = (n: number) => `$${n.toFixed(2)}`;
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
const isLive = (i: CartItem) => i.menu_item.is_available !== false;

const panel =
  "rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md sm:p-6 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:border-emerald-500/30 dark:hover:shadow-[0_18px_40px_-20px_rgba(52,211,153,0.25)]";
const tile =
  "flex-1 sm:flex-none rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/20 dark:bg-white/5 dark:ring-1 dark:ring-white/10 dark:hover:bg-white/10";
const checkbox = "size-6 shrink-0 cursor-pointer accent-[#237a57] transition-transform hover:scale-110 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#237a57] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 sm:size-5 dark:accent-emerald-400 dark:focus-visible:outline-emerald-400";

/* ---------- UI blocks ---------- */

const Pic = ({ letter, box, letterCls }: { letter: string; box: string; letterCls: string }) => (
  <div className={`relative overflow-hidden ${box}`}>
    <span aria-hidden className={`absolute inset-0 grid place-items-center ${letterCls}`}>{letter}</span>
  </div>
);

const Hero = ({ stats }: { stats?: string[][] }) => (
  <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#237a57] via-[#1d6849] to-[#164d38] p-5 text-white shadow-lg sm:p-8 dark:from-emerald-900 dark:via-emerald-950 dark:to-neutral-900 dark:shadow-none dark:ring-1 dark:ring-emerald-400/10">
    <span aria-hidden className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full bg-white/10 blur-2xl dark:bg-emerald-400/10" />
    <span aria-hidden className="pointer-events-none absolute -bottom-20 left-1/3 size-60 rounded-full bg-[#f2a900]/20 blur-3xl motion-safe:animate-pulse dark:bg-amber-400/10" />
    <span aria-hidden className="pointer-events-none absolute right-8 top-8 hidden size-24 rounded-full border border-white/15 sm:block dark:border-emerald-400/15" />
    <div className="relative flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="grid size-14 place-items-center rounded-2xl bg-white/15 backdrop-blur-sm dark:bg-white/5 dark:ring-1 dark:ring-white/10">
          <ShoppingBag size={26} aria-hidden />
        </span>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-widest text-white/70">Almost there</p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[38px]">My cart</h1>
        </div>
      </div>
      {stats && (
        <div className="flex w-full gap-3 sm:w-auto">
          {stats.map(([value, label]) => (
            <div key={label} className={tile}>
              <p className="font-mono text-[20px] font-bold leading-none">{value}</p>
              <p className="mt-1 text-[11px] text-white/75">{label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
);

const SkeletonRow = () => (
  <div className="flex gap-4 rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm motion-safe:animate-pulse dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none">
    <span className="size-24 shrink-0 rounded-2xl bg-neutral-200 sm:size-32 dark:bg-neutral-800" />
    <div className="flex-1 space-y-3">
      <div className="h-3 w-1/4 rounded bg-neutral-100 dark:bg-neutral-800" />
      <div className="h-4 w-2/3 rounded bg-neutral-200 dark:bg-neutral-800" />
      <div className="h-3 w-1/2 rounded bg-neutral-100 dark:bg-neutral-800" />
      <div className="h-8 w-28 rounded-full bg-neutral-100 dark:bg-neutral-800" />
    </div>
  </div>
);

/** Loading state: Suspense fallback or app/(common)/cart/loading.tsx */
export function CartLoading() {
  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1b2b24] dark:bg-neutral-950 dark:text-white">
      <CartStyles />
      <div className="mx-auto max-w-full px-4 pb-32 pt-6 sm:px-8 lg:px-12 lg:pb-16">
        <Hero />
        <div className="mt-6 space-y-4">{[0, 1, 2].map((i) => <SkeletonRow key={i} />)}</div>
      </div>
    </div>
  );
}

/** Empty cart (static) */
export function EmptyCartUI() {
  return (
    <section className="cart-in mx-auto mt-8 max-w-md rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center transition-colors hover:border-[#237a57]/50 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-emerald-400/50">
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#e3f1ea] text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">
        <ShoppingBag size={28} aria-hidden />
      </span>
      <p className="mt-4 text-[17px] font-bold">Your cart is empty</p>
      <p className="mt-2 text-[13px] text-neutral-500 dark:text-neutral-400">Add a few dishes from a neighborhood kitchen and they’ll wait for you here.</p>
      <Link href="/food" className="group mt-6 inline-flex items-center gap-2 rounded-full bg-[#237a57] px-5 py-2.5 text-[12px] font-semibold text-white shadow-md shadow-[#237a57]/25 transition-all hover:-translate-y-0.5 hover:bg-[#1b6a49] active:scale-95 dark:bg-emerald-500 dark:text-neutral-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400">
        Browse food <ArrowRight size={14} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />
      </Link>
    </section>
  );
}

/** Order placed screen (static) */
export function OrderPlacedUI() {
  return (
    <div className="min-h-screen w-full bg-[#faf8f4] px-4 py-10 text-[#1b2b24] transition-colors sm:px-8 dark:bg-neutral-950 dark:text-white">
      <CartStyles />
      <section className={`${panel} cart-in mx-auto max-w-xl text-center`}>
        <div className="relative mx-auto grid size-20 place-items-center">
          <span aria-hidden className="absolute inset-0 rounded-full bg-[#237a57]/25 motion-safe:animate-ping dark:bg-emerald-400/25" />
          <span className="relative grid size-20 place-items-center rounded-full bg-[#237a57] text-white shadow-lg dark:bg-emerald-500 dark:shadow-[0_0_40px_-8px_rgba(52,211,153,0.6)]">
            <Check size={36} strokeWidth={3} aria-hidden />
          </span>
        </div>
        <h1 className="mt-6 text-[26px] font-bold tracking-tight sm:text-[32px]">Order placed!</h1>
        <p className="mt-2 text-[13px] text-neutral-500 dark:text-neutral-400">Mama’s Kitchen is getting everything ready.</p>
        <dl className="mt-6 grid grid-cols-2 divide-x divide-neutral-200 rounded-2xl bg-[#faf8f4] py-3 text-left dark:divide-neutral-800 dark:bg-neutral-950">
          {[["#1042", "Order number"], [ETA, "Estimated arrival"]].map(([value, label]) => (
            <div key={label} className="px-4">
              <dd className="font-mono text-[17px] font-semibold">{value}</dd>
              <dt className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">{label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-5 flex justify-between border-t border-neutral-100 pt-3 text-left text-[15px] font-bold dark:border-neutral-800">
          <span>Total</span><span className="font-mono">$30.02</span>
        </p>
        <p className="mt-1 text-left text-[11px] text-neutral-500 dark:text-neutral-400">Delivering to 128 Maple Street, Apt 4</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button href="/dashboard/customer/orders">Track my order</Button>
          <Button variant="outline" href="/food" className="dark:!border-neutral-700 dark:!text-neutral-100 dark:hover:!bg-neutral-800">Order more food</Button>
        </div>
      </section>
    </div>
  );
}

/** One cart row with a checkbox */
function ItemRow({ item, selected, onToggle, index }: { item: CartItem; selected: boolean; onToggle: () => void; index: number }) {
  const m = item.menu_item;
  const live = isLive(item);
  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className={`cart-in group flex items-center gap-3 rounded-3xl border p-3 shadow-sm transition-all duration-300 hover:shadow-md sm:gap-4 sm:p-4 dark:shadow-none ${
        live ? "motion-safe:hover:-translate-y-0.5 hover:border-[#237a57]/60 dark:hover:border-emerald-400/60 dark:hover:shadow-[0_14px_30px_-16px_rgba(52,211,153,0.35)]" : "opacity-60"
      } ${
        selected
          ? "border-[#237a57] bg-[#f3faf6] ring-1 ring-[#237a57]/40 dark:border-emerald-400 dark:bg-emerald-400/10 dark:ring-emerald-400/30"
          : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
      }`}
    >
      <input type="checkbox" checked={selected} disabled={!live} onChange={onToggle} aria-label={`Select ${m.Item_name}`} className={checkbox} />
      <Pic
        letter={m.Item_name.charAt(0)}
        box="size-16 shrink-0 rounded-2xl bg-gradient-to-br from-[#fdf0c9] to-[#f6c9a3] sm:size-28 dark:from-neutral-800 dark:to-neutral-900"
        letterCls="text-[28px] font-black text-white/60 transition-transform duration-500 group-hover:scale-125 sm:text-[36px] dark:text-white/20 dark:group-hover:text-emerald-400/40"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
        <div>
          <p className="truncate text-[14px] font-bold transition-colors group-hover:text-[#237a57] sm:text-[15px] dark:group-hover:text-emerald-400">{m.Item_name}</p>
          <p className="mt-1 line-clamp-2 text-[12px] text-neutral-500 dark:text-neutral-400">{m.description}</p>
          {!live && <p className="mt-1 text-[11px] font-semibold text-[#d4472f] dark:text-red-300">Currently unavailable</p>}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-full border border-neutral-200 dark:border-neutral-700">
            <button type="button" aria-label="Decrease quantity" className="grid size-9 place-items-center rounded-full transition-all hover:bg-[#e3f1ea] hover:text-[#237a57] active:scale-90 sm:size-8 dark:hover:bg-emerald-400/10 dark:hover:text-emerald-400"><Minus size={14} aria-hidden /></button>
            <span className="w-8 text-center font-mono text-[13px] font-semibold">{item.quantity}</span>
            <button type="button" aria-label="Increase quantity" className="grid size-9 place-items-center rounded-full transition-all hover:bg-[#e3f1ea] hover:text-[#237a57] active:scale-90 sm:size-8 dark:hover:bg-emerald-400/10 dark:hover:text-emerald-400"><Plus size={14} aria-hidden /></button>
          </div>
          <p className="font-mono text-[14px] font-bold text-[#237a57] dark:text-emerald-400">{money(m.price * item.quantity)}</p>
          <button type="button" aria-label="Remove item" className="grid size-9 place-items-center rounded-full text-neutral-400 transition-all hover:bg-[#fdeee6] hover:text-[#d4472f] active:scale-90 sm:size-8 dark:hover:bg-red-400/10 dark:hover:text-red-300"><Trash2 size={15} aria-hidden /></button>
        </div>
      </div>
    </article>
  );
}

/* ---------- page ---------- */

export default function CartPageUI() {
  /* ===== selection logic ===== */
  const [selected, setSelected] = useState<number[]>([]); // ids of ticked cart items

  const chosen = ITEMS.filter((i) => selected.includes(i.id));
  const kitchen = chosen[0]?.menu_item.restaurants; // restaurant being ordered from

  // tick / untick one item (ticking an item from another restaurant starts a new selection)
  const toggleItem = (item: CartItem) => {
    if (!isLive(item)) return;
    if (kitchen && kitchen.id !== item.menu_item.restaurants.id) return setSelected([item.id]);
    setSelected((cur) => (cur.includes(item.id) ? cur.filter((x) => x !== item.id) : [...cur, item.id]));
  };

  // tick / untick every available item of one restaurant
  const toggleKitchen = (items: CartItem[]) => {
    const ids = items.filter(isLive).map((i) => i.id);
    setSelected((cur) => (ids.every((id) => cur.includes(id)) ? [] : ids));
  };

  // totals for the ticked items
  const count = chosen.reduce((s, i) => s + i.quantity, 0);
  const subtotal = chosen.reduce((s, i) => s + i.menu_item.price * i.quantity, 0);
  const delivery = count ? BASE_DELIVERY_FEE + count * DELIVERY_PER_ITEM : 0;
  const service = count ? SERVICE_FEE : 0;
  const total = subtotal + delivery + service;
  const itemWord = count === 1 ? "item" : "items";
  const cartQty = ITEMS.reduce((s, i) => s + i.quantity, 0);
  /* ===== end selection logic ===== */

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1b2b24] transition-colors [-webkit-tap-highlight-color:transparent] dark:bg-neutral-950 dark:text-white">
      <CartStyles />

      <div className="mx-auto max-w-full px-4 pb-32 pt-6 sm:px-8 lg:px-12 lg:pb-16">
        <Hero stats={[[String(cartQty), "items"], [money(subtotal), "selected"]]} />

        <form id="cart-form" noValidate className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
          {/* left: one section per restaurant */}
          <div className="min-w-0 space-y-6">
            <p className="text-[12px] text-neutral-500 dark:text-neutral-400">Tick the dishes you want. You order from one kitchen at a time.</p>

            {R.map((r) => {
              const items = ITEMS.filter((i) => i.menu_item.restaurants.id === r.id);
              const liveIds = items.filter(isLive).map((i) => i.id);
              const picked = liveIds.filter((id) => selected.includes(id)).length;
              const all = liveIds.length > 0 && picked === liveIds.length;
              return (
                <section key={r.id} aria-label={`Items from ${r.Res_name}`} className="space-y-3">
                  <div className={`group/res flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-3 shadow-sm transition-all duration-300 hover:border-[#237a57]/30 hover:shadow-md dark:bg-neutral-900 dark:shadow-none dark:hover:border-emerald-400/40 dark:hover:shadow-[0_12px_30px_-18px_rgba(52,211,153,0.3)] ${kitchen?.id === r.id ? "border-[#237a57]/50 dark:border-emerald-400/50" : "border-transparent"}`}>
                    <input
                      type="checkbox"
                      checked={all}
                      ref={(el) => { if (el) el.indeterminate = picked > 0 && !all; }}
                      disabled={liveIds.length === 0}
                      onChange={() => toggleKitchen(items)}
                      aria-label={`Select all from ${r.Res_name}`}
                      className={checkbox}
                    />
                    <Pic letter={initials(r.Res_name)} box="size-11 shrink-0 rounded-xl bg-[#8a5a1f]" letterCls="text-[14px] font-bold text-white" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-bold transition-colors group-hover/res:text-[#237a57] dark:group-hover/res:text-emerald-400">{r.Res_name}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                        <span className="flex items-center gap-1"><MapPin size={12} aria-hidden /> {r.address}</span>
                        <span className="flex items-center gap-1"><Star size={12} aria-hidden className="fill-[#f2a900] text-[#f2a900]" /> {Number(r.rating).toFixed(1)}</span>
                      </p>
                    </div>
                    <p className="text-[11px] font-semibold text-[#237a57] dark:text-emerald-400">{picked ? `${picked} selected` : `${items.length} in cart`}</p>
                  </div>

                  {items.map((i, idx) => (
                    <ItemRow key={i.id} index={idx} item={i} selected={selected.includes(i.id)} onToggle={() => toggleItem(i)} />
                  ))}
                </section>
              );
            })}

            <Link href="/food" className="group inline-flex items-center gap-2 text-[12px] font-semibold text-[#237a57] hover:underline dark:text-emerald-400">
              <ArrowRight size={14} aria-hidden className="rotate-180 transition-transform duration-200 group-hover:-translate-x-1" />
              Continue shopping
            </Link>
          </div>

          {/* right: summary of the selected kitchen */}
          <aside className="space-y-4 lg:sticky lg:top-[106px]">
            <section className={panel} aria-label="Order summary">
              <h2 className="text-[15px] font-bold">Order summary</h2>

              {kitchen ? (
                <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#e3f1ea] p-3 text-[12px] font-semibold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-300">
                  <ShoppingBag size={14} aria-hidden /> Ordering from {kitchen.Res_name}
                </p>
              ) : (
                <p className="mt-3 rounded-xl bg-[#fdf0c9] p-3 text-[12px] text-[#8a6100] dark:bg-amber-400/10 dark:text-amber-300">
                  Select dishes from a kitchen to start your order.
                </p>
              )}

              <div className="mt-4">
                <Input label="Delivery address" name="delivery_address" autoComplete="street-address" placeholder="128 Maple Street, Apt 4" />
              </div>

              <dl className="mt-5 space-y-2 border-t border-neutral-100 pt-4 text-[13px] dark:border-neutral-800">
                {([[`Subtotal (${count} ${itemWord})`, subtotal], ["Delivery", delivery], ["Service fee", service]] as [string, number][]).map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3 text-neutral-600 dark:text-neutral-300">
                    <dt>{label}</dt>
                    <dd className="font-mono">{money(value)}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 border-t border-neutral-100 pt-3 text-[16px] font-bold dark:border-neutral-800">
                  <dt>Total</dt>
                  <dd key={total.toFixed(2)} className="cart-pop font-mono text-[#237a57] dark:text-emerald-400">{money(total)}</dd>
                </div>
              </dl>

              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                <Clock size={12} aria-hidden /> Estimated delivery {ETA}
              </p>

              <Button type="button" disabled={count === 0} className="relative mt-4 hidden w-full justify-center overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg active:scale-95 lg:inline-flex dark:hover:shadow-[0_12px_30px_-10px_rgba(52,211,153,0.45)]">
                <span aria-hidden className="cart-shine pointer-events-none absolute inset-y-0 w-1/4 skew-x-12 bg-white/25" />
                {count ? `Place order · ${money(total)}` : "Select items to order"}
              </Button>
            </section>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              <ShieldCheck size={12} aria-hidden className="text-[#237a57] dark:text-emerald-400" /> Pay when it arrives
              <span aria-hidden>·</span>
              <CheckCircle2 size={12} aria-hidden className="text-[#237a57] dark:text-emerald-400" /> Fresh from neighborhood kitchens
            </p>
          </aside>
        </form>
      </div>

      {/* mobile checkout bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden dark:border-neutral-800 dark:bg-neutral-950/90">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Total · {count} {itemWord}</p>
            <p key={total.toFixed(2)} className="cart-pop font-mono text-[18px] font-bold">{money(total)}</p>
          </div>
          <button type="button" disabled={count === 0} className="flex-1 rounded-full bg-[#d4472f] px-5 py-3 text-[14px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(212,71,47,0.6)] touch-manipulation transition-all hover:-translate-y-0.5 hover:bg-[#bf3d27] active:scale-95 disabled:pointer-events-none disabled:opacity-60 sm:max-w-[240px] dark:shadow-[0_10px_30px_-8px_rgba(248,113,113,0.5)] dark:hover:bg-[#e0553d]">
            Place order
          </button>
        </div>
      </div>
    </div>
  );
}