import { CheckCircle2, Clock, ShieldCheck, ShoppingBag } from "lucide-react";
import Input from "@/components/Ui/Input";
import Button from "@/components/Ui/Button";
import type { Restaurant } from "@/app/lib/types";

type Props = {
  kitchen?: Restaurant;
  count: number;
  subtotal: number;
  delivery: number;
  service: number;
  total: number;
};

const ETA = "20–30 min";
const money = (n: number) => `$${n.toFixed(2)}`;

const panel =
  "rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md sm:p-6 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:border-emerald-500/30 dark:hover:shadow-[0_18px_40px_-20px_rgba(52,211,153,0.25)]";

export default function OrderSummary({ kitchen, count, subtotal, delivery, service, total }: Props) {
  const itemWord = count === 1 ? "item" : "items";
  const rows: [string, number][] = [
    [`Subtotal (${count} ${itemWord})`, subtotal],
    ["Delivery", delivery],
    ["Service fee", service],
  ];

  return (
    <>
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
            {rows.map(([label, value]) => (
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
    </>
  );
}