"use client";

// components/CartPageUI.tsx — UI only, static placeholder data
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, MapPin, ShieldCheck, ShoppingBag, Star, Trash2 } from "lucide-react";
import Input from "@/components/Ui/Input";
import Button from "@/components/Ui/Button";
import CartItemCard, { CartStyles } from "@/components/Ui/CartCard";

const panel =
  "rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md sm:p-6 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:border-emerald-500/30 dark:hover:shadow-[0_18px_40px_-20px_rgba(52,211,153,0.25)]";
const tile =
  "rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/20 dark:bg-white/5 dark:ring-1 dark:ring-white/10 dark:hover:bg-white/10";

const Pic = ({ letter, box, letterCls }: { letter: string; box: string; letterCls: string }) => (
  <div className={`relative overflow-hidden ${box}`}>
    <span aria-hidden className={`absolute inset-0 grid place-items-center ${letterCls}`}>{letter}</span>
  </div>
);

const Hero = ({ stats }: { stats?: string[][] }) => (
  <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#237a57] via-[#1d6849] to-[#164d38] p-6 text-white shadow-lg sm:p-8 dark:from-emerald-900 dark:via-emerald-950 dark:to-neutral-900 dark:shadow-none dark:ring-1 dark:ring-emerald-400/10">
        <span aria-hidden className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full bg-white/10 blur-2xl dark:bg-emerald-400/10" />
        <span aria-hidden className="pointer-events-none absolute -bottom-20 left-1/3 size-60 rounded-full bg-[#f2a900]/20 blur-3xl dark:bg-amber-400/10" />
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
            <div className="flex gap-3">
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

/** Loading state: use as the Suspense fallback or app/(common)/cart/loading.tsx */
export function CartLoading() {
  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1b2b24] dark:bg-neutral-950 dark:text-white">
      <CartStyles />
      <div className="mx-auto max-w-full px-4 pb-32 pt-6 sm:px-8 lg:px-12 lg:pb-16">
        <Hero />
        <div className="mt-6 space-y-4">
          {[0, 1, 2].map((i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* placeholder data */
const restaurant = { id: 1, Res_name: "Mama's Kitchen", address: "Bole Road", rating: 4.8, image: "" };
const lines = [
  { item: { id: 1, quantity: 1 }, menu: { id: 1, Item_name: "Doro Wat", price: "12.00", image: "", is_available: true, restaurants: restaurant } },
  { item: { id: 2, quantity: 2 }, menu: { id: 2, Item_name: "Shiro", price: "8.50", image: "", is_available: true, restaurants: restaurant } },
];
const suggestions = ["Kitfo", "Tibs", "Firfir", "Ful"];
const noop = () => {};

export default function CartPageUI() {
  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1b2b24] transition-colors dark:bg-neutral-950 dark:text-white">
      <CartStyles />

      <div className="mx-auto max-w-full px-4 pb-32 pt-6 sm:px-8 lg:px-12 lg:pb-16">
        <Hero stats={[["3", "items"], ["$29.00", "subtotal"]]} />

        <form id="cart-form" noValidate className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
          {/* left */}
          <div className="min-w-0 space-y-6">
            <section aria-label={`Items from ${restaurant.Res_name}`} className="space-y-3">
              <div className="group/res flex flex-wrap items-center gap-3 rounded-2xl border border-transparent bg-white p-3 shadow-sm transition-all duration-300 hover:border-[#237a57]/30 hover:shadow-md dark:bg-neutral-900 dark:shadow-none dark:hover:border-emerald-400/40 dark:hover:shadow-[0_12px_30px_-18px_rgba(52,211,153,0.3)]">
                <Pic letter="MK" box="size-11 shrink-0 rounded-xl bg-[#8a5a1f]" letterCls="text-[14px] font-bold text-white" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold transition-colors group-hover/res:text-[#237a57] dark:group-hover/res:text-emerald-400">{restaurant.Res_name}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <span className="flex items-center gap-1"><MapPin size={12} aria-hidden /> {restaurant.address}</span>
                    <span className="flex items-center gap-1"><Star size={12} aria-hidden className="fill-[#f2a900] text-[#f2a900]" /> {restaurant.rating.toFixed(1)}</span>
                  </p>
                </div>
                <p className="font-mono text-[13px] font-semibold text-[#237a57] dark:text-emerald-400">$29.00</p>
              </div>

              {lines.map((l, i) => (
                <CartItemCard key={l.item.id} item={l.item as any} menu={l.menu as any} index={i} busy={false} removing={false} onQuantity={noop} onRemove={noop} />
              ))}
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href="/food" className="group inline-flex items-center gap-2 text-[12px] font-semibold text-[#237a57] hover:underline dark:text-emerald-400">
                <ArrowRight size={14} aria-hidden className="rotate-180 transition-transform duration-200 group-hover:-translate-x-1" />
                Continue shopping
              </Link>
              <button type="button" className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-[12px] font-semibold text-neutral-600 transition-all hover:border-[#d4472f] hover:text-[#d4472f] active:scale-95 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-red-400 dark:hover:bg-red-400/10 dark:hover:text-red-300">
                <Trash2 size={13} aria-hidden /> Clear cart
              </button>
            </div>

            <section aria-label="More from your kitchens">
              <h2 className="text-[15px] font-bold">Add something else?</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {suggestions.map((name) => (
                  <Link key={name} href="#" className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all duration-200 hover:border-[#237a57]/60 hover:shadow-md motion-safe:hover:-translate-y-0.5 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-emerald-400/60 dark:hover:shadow-[0_14px_30px_-16px_rgba(52,211,153,0.35)]">
                    <Pic letter={name[0]} box="aspect-[4/3] bg-gradient-to-br from-[#fdf0c9] to-[#f6c9a3] dark:from-neutral-800 dark:to-neutral-900" letterCls="text-[40px] font-black text-white/60 dark:text-white/20" />
                    <div className="p-3">
                      <p className="line-clamp-1 text-[12px] font-bold group-hover:text-[#237a57] dark:group-hover:text-emerald-400">{name}</p>
                      <p className="mt-1 font-mono text-[11px] font-semibold text-[#237a57] dark:text-emerald-400">$10.00</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          {/* right */}
          <aside className="space-y-4 lg:sticky lg:top-[106px]">
            <section className={panel} aria-label="Order summary">
              <h2 className="text-[15px] font-bold">Order summary</h2>

              <div className="mt-4">
                <Input label="Delivery address" name="delivery_address" autoComplete="street-address" placeholder="128 Maple Street, Apt 4" />
              </div>

              <dl className="mt-5 space-y-2 border-t border-neutral-100 pt-4 text-[13px] dark:border-neutral-800">
                {[["Subtotal (3 items)", "$29.00"], ["Delivery", "$4.55"], ["Service fee", "$0.97"]].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3 text-neutral-600 dark:text-neutral-300">
                    <dt>{label}</dt>
                    <dd className="font-mono">{value}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 border-t border-neutral-100 pt-3 text-[16px] font-bold dark:border-neutral-800">
                  <dt>Total</dt>
                  <dd className="cart-pop font-mono text-[#237a57] dark:text-emerald-400">$34.52</dd>
                </div>
              </dl>

              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                <Clock size={12} aria-hidden /> Estimated delivery 20–30 min
              </p>

              <Button type="submit" className="relative mt-4 hidden w-full justify-center overflow-hidden lg:inline-flex">
                <span aria-hidden className="cart-shine pointer-events-none absolute inset-y-0 w-1/4 skew-x-12 bg-white/25" />
                Place order · $34.52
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
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden dark:border-neutral-800 dark:bg-neutral-950/90">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Total · 3 items</p>
            <p className="cart-pop font-mono text-[18px] font-bold">$34.52</p>
          </div>
          <button type="submit" form="cart-form" className="flex-1 rounded-full bg-[#d4472f] px-5 py-3 text-[14px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(212,71,47,0.6)] transition-all hover:bg-[#bf3d27] active:scale-95 sm:max-w-[240px] dark:shadow-[0_10px_30px_-8px_rgba(248,113,113,0.5)] dark:hover:bg-[#e0553d]">
            Place order
          </button>
        </div>
      </div>
    </div>
  );
}