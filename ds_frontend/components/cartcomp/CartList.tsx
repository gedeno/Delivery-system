import Link from "next/link";
import { ArrowRight, MapPin, Minus, Plus, Star, Trash2 } from "lucide-react";
import type { CartItem, Restaurant } from "@/app/lib/types";

type Props = {
  restaurants: Restaurant[];
  cartItems: CartItem[];
  selected: number[];
  kitchenId?: number;
  onToggleItem: (item: CartItem) => void;
  onToggleKitchen: (ids: number[]) => void;
};

const money = (n: number) => `$${n.toFixed(2)}`;
const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

const checkbox =
  "size-6 shrink-0 cursor-pointer accent-[#237a57] transition-transform hover:scale-110 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#237a57] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 sm:size-5 dark:accent-emerald-400 dark:focus-visible:outline-emerald-400";

export default function CartList({ restaurants, cartItems, selected, kitchenId, onToggleItem, onToggleKitchen }: Props) {
  return (
    <div className="min-w-0 space-y-6">
      <p className="text-[12px] text-neutral-500 dark:text-neutral-400">
        Tick the dishes you want. You order from one kitchen at a time.
      </p>

      {restaurants.map((r) => {
        const items = cartItems.filter((i) => i.menu_item.restaurants.id === r.id);
        const liveIds = items.filter((i) => i.menu_item.is_available !== false).map((i) => i.id);
        const picked = liveIds.filter((id) => selected.includes(id)).length;
        const all = liveIds.length > 0 && picked === liveIds.length;

        return (
          <section key={r.id} aria-label={`Items from ${r.Res_name}`} className="space-y-3">
            <div className={`group/res flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-3 shadow-sm transition-all duration-300 hover:border-[#237a57]/30 hover:shadow-md dark:bg-neutral-900 dark:shadow-none dark:hover:border-emerald-400/40 dark:hover:shadow-[0_12px_30px_-18px_rgba(52,211,153,0.3)] ${kitchenId === r.id ? "border-[#237a57]/50 dark:border-emerald-400/50" : "border-transparent"}`}>
              <input
                type="checkbox"
                checked={all}
                ref={(el) => { if (el) el.indeterminate = picked > 0 && !all; }}
                disabled={liveIds.length === 0}
                onChange={() => onToggleKitchen(liveIds)}
                aria-label={`Select all from ${r.Res_name}`}
                className={checkbox}
              />
              <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-[#8a5a1f]">
                <span aria-hidden className="absolute inset-0 grid place-items-center text-[14px] font-bold text-white">{initials(r.Res_name)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold transition-colors group-hover/res:text-[#237a57] dark:group-hover/res:text-emerald-400">{r.Res_name}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  <span className="flex items-center gap-1"><MapPin size={12} aria-hidden /> {r.address}</span>
                  <span className="flex items-center gap-1"><Star size={12} aria-hidden className="fill-[#f2a900] text-[#f2a900]" /> {Number(r.rating).toFixed(1)}</span>
                </p>
              </div>
              <p className="text-[11px] font-semibold text-[#237a57] dark:text-emerald-400">{picked ? `${picked} selected` : `${items.length} in cart`}</p>
            </div>

            {items.map((item, index) => {
              const m = item.menu_item;
              const live = m.is_available !== false;
              const on = selected.includes(item.id);
              return (
                <article
                  key={item.id}
                  style={{ animationDelay: `${index * 60}ms` }}
                  className={`cart-in group flex items-center gap-3 rounded-3xl border p-3 shadow-sm transition-all duration-300 hover:shadow-md sm:gap-4 sm:p-4 dark:shadow-none ${
                    live ? "motion-safe:hover:-translate-y-0.5 hover:border-[#237a57]/60 dark:hover:border-emerald-400/60 dark:hover:shadow-[0_14px_30px_-16px_rgba(52,211,153,0.35)]" : "opacity-60"
                  } ${
                    on
                      ? "border-[#237a57] bg-[#f3faf6] ring-1 ring-[#237a57]/40 dark:border-emerald-400 dark:bg-emerald-400/10 dark:ring-emerald-400/30"
                      : "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
                  }`}
                >
                  <input type="checkbox" checked={on} disabled={!live} onChange={() => onToggleItem(item)} aria-label={`Select ${m.Item_name}`} className={checkbox} />
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#fdf0c9] to-[#f6c9a3] sm:size-28 dark:from-neutral-800 dark:to-neutral-900">
                    <span aria-hidden className="absolute inset-0 grid place-items-center text-[28px] font-black text-white/60 transition-transform duration-500 group-hover:scale-125 sm:text-[36px] dark:text-white/20 dark:group-hover:text-emerald-400/40">{m.Item_name.charAt(0)}</span>
                  </div>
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
            })}
          </section>
        );
      })}

      <Link href="/food" className="group inline-flex items-center gap-2 text-[12px] font-semibold text-[#237a57] hover:underline dark:text-emerald-400">
        <ArrowRight size={14} aria-hidden className="rotate-180 transition-transform duration-200 group-hover:-translate-x-1" />
        Continue shopping
      </Link>
    </div>
  );
}