import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { CartStyles } from "@/components/Ui/CartCard";

type Props = {
  stats?: string[][];
  status?: "loading" | "empty";
  children?: ReactNode;
};

const tile =
  "flex-1 sm:flex-none rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/20 dark:bg-white/5 dark:ring-1 dark:ring-white/10 dark:hover:bg-white/10";

export default function CartLayout({ stats, status, children }: Props) {
  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1b2b24] transition-colors [-webkit-tap-highlight-color:transparent] dark:bg-neutral-950 dark:text-white">
      <CartStyles />

      <div className="mx-auto max-w-full px-4 pb-32 pt-6 sm:px-8 lg:px-12 lg:pb-16">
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

        {status === "loading" && (
          <div className="mt-6 space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-4 rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm motion-safe:animate-pulse dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none">
                <span className="size-24 shrink-0 rounded-2xl bg-neutral-200 sm:size-32 dark:bg-neutral-800" />
                <div className="flex-1 space-y-3">
                  <div className="h-3 w-1/4 rounded bg-neutral-100 dark:bg-neutral-800" />
                  <div className="h-4 w-2/3 rounded bg-neutral-200 dark:bg-neutral-800" />
                  <div className="h-3 w-1/2 rounded bg-neutral-100 dark:bg-neutral-800" />
                  <div className="h-8 w-28 rounded-full bg-neutral-100 dark:bg-neutral-800" />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === "empty" && (
          <section className="cart-in mx-auto mt-8 max-w-md rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center transition-colors hover:border-[#237a57]/50 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-emerald-400/50">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#e3f1ea] text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">
              <ShoppingBag size={28} aria-hidden />
            </span>
            <p className="mt-4 text-[17px] font-bold">Your cart is empty</p>
            <p className="mt-2 text-[13px] text-neutral-500 dark:text-neutral-400">Add a few dishes from a neighborhood kitchen and they’ll wait for you here.</p>
            <Link href="/menulist" className="group mt-6 inline-flex items-center gap-2 rounded-full bg-[#237a57] px-5 py-2.5 text-[12px] font-semibold text-white shadow-md shadow-[#237a57]/25 transition-all hover:-translate-y-0.5 hover:bg-[#1b6a49] active:scale-95 dark:bg-emerald-500 dark:text-neutral-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400">
              Browse food <ArrowRight size={14} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </section>
        )}

        {!status && children}
      </div>
    </div>
  );
}