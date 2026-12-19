// components/Ui/driver/DriverOrderCard.tsx  (UI only)
import type { CSSProperties } from "react";
import Button from "@/components/Ui/Button";
import type { Orders } from "@/app/lib/types";

// status -> chip + theme color. Keys must match your backend's status values.
const states: Record<string, { chip: string; rgb: string }> = {
  New: { chip: "bg-[#fdf0c9] text-[#8a6100] dark:bg-amber-400/10 dark:text-amber-300", rgb: "235 180 30" },
  Preparing: { chip: "bg-[#fde8d6] text-[#b4561a] dark:bg-orange-400/10 dark:text-orange-300", rgb: "240 148 74" },
  "On the way": { chip: "bg-[#e3ecfa] text-[#2a5db0] dark:bg-sky-400/10 dark:text-sky-300", rgb: "91 148 230" },
  Delivered: { chip: "bg-[#e3f1ea] text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400", rgb: "47 154 110" },
  Canceled: { chip: "bg-[#fbe6e1] text-[#d4472f] dark:bg-red-400/10 dark:text-red-300", rgb: "229 115 94" },
};
const fallback = { chip: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300", rgb: "160 160 160" };

const time = (d?: Date | string) =>
  d ? new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "—";

const label = "text-[10px] font-bold uppercase tracking-wide text-neutral-400 dark:text-neutral-500";

export default function DriverOrderCard({ o }: { o: Orders }) {
  const s = states[o.status] ?? fallback;
  const r = o.restaurant ?? o.restaurants;
  const items = o.orderItems?.map((i) => `${i.quantity}× ${i.menuitem?.Item_name}`).join(", ");

  return (
    <article
      style={{ "--c": s.rgb } as CSSProperties}
      className="group relative h-full overflow-hidden rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[rgb(var(--c))] hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:border-[rgb(var(--c))]"
    >
      {/* colored status bar */}
      <span className="absolute inset-x-0 top-0 h-1 bg-[rgb(var(--c))] opacity-70 transition-opacity group-hover:opacity-100" aria-hidden />

      {/* top: restaurant + total */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e3f1ea] text-[16px] font-bold text-[#237a57] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 dark:bg-emerald-400/10 dark:text-emerald-400">
            {r?.Res_name?.[0]}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-bold">{r?.Res_name}</p>
            <p className="font-mono text-[10.5px] text-neutral-500 dark:text-neutral-400">#{o.id} · {time(o.ordered_at)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-[20px] font-semibold text-[#237a57] dark:text-emerald-400">${Number(o.total_amount ?? 0).toFixed(2)}</p>
          <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${s.chip}`}>
            <span className="size-1.5 rounded-full bg-[rgb(var(--c))] motion-safe:animate-pulse" aria-hidden />
            {o.status}
          </span>
        </div>
      </div>

      {/* route */}
      <div className="mt-5 flex gap-3">
        <div className="flex flex-col items-center py-1">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-[#237a57] dark:border-emerald-400" />
          <span className="my-1 w-px flex-1 border-l-2 border-dashed border-neutral-300 transition-colors group-hover:border-[rgb(var(--c))] dark:border-neutral-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#d4472f] dark:bg-[#ff8a73]" />
        </div>
        <div className="min-w-0 space-y-3 text-[12px]">
          <div>
            <p className={label}>Pickup</p>
            <p className="truncate font-semibold">{r?.Res_name}</p>
            <p className="truncate text-neutral-500 dark:text-neutral-400">{r?.address}</p>
          </div>
          <div>
            <p className={label}>Drop-off</p>
            <p className="truncate font-semibold">{o.customer?.first_name} {o.customer?.last_name}</p>
            <p className="truncate text-neutral-500 dark:text-neutral-400">{o.delivery_address}</p>
          </div>
        </div>
      </div>

      {/* items + ETA */}
      <div className="mt-4 rounded-2xl bg-[#faf8f4] px-3 py-2.5 text-[11px] transition-colors group-hover:bg-[#e3f1ea]/60 dark:bg-neutral-950 dark:group-hover:bg-emerald-400/5">
        <p className="truncate text-neutral-600 dark:text-neutral-300">{items || "No items"}</p>
        <div className="mt-1.5 flex items-center justify-between text-neutral-500 dark:text-neutral-400">
          <span>{o.orderItems?.length ?? 0} items</span>
          <span>📞 {o.customer?.phone}</span>
          <span>ETA {time(o.estimated_delivery_time)}</span>
        </div>
      </div>

      {/* actions */}
      <div className="mt-4 flex gap-2">
        <Button className="flex-1">Accept</Button>
        <Button variant="outline" href={`/dashboard/delivery/orders/${o.id}`} className="flex-1">Details</Button>
      </div>
    </article>
  );
}