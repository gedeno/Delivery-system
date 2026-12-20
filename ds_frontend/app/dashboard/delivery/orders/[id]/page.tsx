"use client";
// app/dashboard/delivery/orders/[id]/page.tsx
import { Suspense, useEffect, useRef, useState } from "react";
import { Check, Clock, MapPin, Phone, Undo2 } from "lucide-react";
import Button from "@/components/Ui/Button";
import { useParams } from "next/navigation";
import { DeliveryOrderfetch } from "@/app/lib/orders";
import api from "@/app/lib/api";

const STEPS = ["Placed", "Confirmed", "Preparing", "On the way", "Delivered"];
const ACTIONS = ["Confirm order", "Start preparing", "Mark as picked up", "Mark as delivered"]; 
const START_TIMES: (string | null)[] = ["12:10 PM", "12:14 PM", "12:22 PM", "12:32 PM", null];
const ROUTE = "M50 150 C 130 150, 140 50, 220 70 S 330 60, 350 40"; 
const times = START_TIMES;
const emoji: Record<string, string> = { Pizza: "🍕", Sides: "🥖", Drinks: "🥤", Dessert: "🍫" };


const panel = "rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:border-neutral-700";
const rise = "animate-[fadeUp_.6s_ease-out_backwards] motion-reduce:animate-none";
const muted = "text-[11px] text-neutral-500 dark:text-neutral-400";
const linkBtn = "mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-[13px] font-semibold transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:bg-neutral-800";



/* ---------- loading screen (shown until the order arrives) ---------- */
const bone = "rounded-3xl bg-neutral-200/80 motion-safe:animate-pulse dark:bg-neutral-800";
const loading = (
  <div className="min-h-screen w-full bg-[#faf8f4] px-4 py-6 transition-colors sm:px-8 lg:px-10 dark:bg-neutral-950">
    <div className={`${bone} h-8 w-24 !rounded-xl`} />
    <div className="mt-4 flex items-end justify-between">
      <div className="space-y-3">
        <div className={`${bone} h-3 w-20 !rounded-full`} style={{ animationDelay: "100ms" }} />
        <div className={`${bone} h-8 w-56 !rounded-xl`} style={{ animationDelay: "200ms" }} />
      </div>
      <div className={`${bone} h-14 w-24 !rounded-2xl`} style={{ animationDelay: "300ms" }} />
    </div>
    <div className="mt-6 grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div className={`${bone} h-24`} style={{ animationDelay: "150ms" }} />
        <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-3xl bg-[#e3f1ea] dark:bg-neutral-900">
          <span className="animate-[float_1.6s_ease-in-out_infinite] text-[40px] motion-reduce:animate-none">🛵</span>
          <p className="absolute bottom-5 text-[12px] font-semibold text-[#237a57] motion-safe:animate-pulse dark:text-emerald-400">Finding your order…</p>
        </div>
        <div className={`${bone} h-28`} style={{ animationDelay: "250ms" }} />
      </div>
      <div className="space-y-5">
        <div className={`${bone} h-36`} style={{ animationDelay: "200ms" }} />
        <div className={`${bone} h-32`} style={{ animationDelay: "300ms" }} />
        <div className={`${bone} h-52`} style={{ animationDelay: "400ms" }} />
      </div>
    </div>
  </div>
);

function DriverOrderDetailContent() {

  const params = useParams()
  const id = Number(params.id)
  const orders = DeliveryOrderfetch() || [];
  const current_order = orders.find((order) => order.id === id )

  const money = (n: number | string) => `$${Number(n).toFixed(2)}`;
  const subtotal = current_order?.orderItems.reduce((s, it) => s + Number(it?.menuitem?.price) * Number(it.quantity),0);
  const itemCount = current_order?.orderItems.reduce((s, it) => s + Number(it.quantity),0);
  const name = `${current_order?.customer.first_name} ${current_order?.customer?.last_name}`;
  const Cu = current_order?.customer?.first_name?.[0] ?? "U";

  const STATUS_STEP: Record<string, number> = {
  Placed: 0,
  Confirmed: 1,
  Preparing: 2,
  "On the way": 3,
  Delivered: 4,
  };
  const [current, setCurrent] = useState(0);
  const delivered = current === 4;
  const route = useRef<SVGPathElement>(null);
  const done = useRef<SVGPathElement>(null);
  const bike = useRef<HTMLSpanElement>(null);
  const from = useRef(0); // where the scooter was last (0 to 1 along the route)
    useEffect(() => {
      if (current_order?.status) {
        setCurrent(STATUS_STEP[current_order.status] ?? 0);
    }
  }, [current_order?.status]);

  // the scooter rides along the route line to the new step
  useEffect(() => {
    const path = route.current;
    const completedPath = done.current;
    const scooter = bike.current;
    if (!path || !completedPath || !scooter) return;
    const length = path.getTotalLength();
    const a = from.current;
    const b = current / 4;
    const dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1600;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min((now - t0) / dur, 1);
      const p = a + (b - a) * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); // ease in-out
      const point = path.getPointAtLength(length * p);
      scooter.style.left = `${(point.x / 400) * 100}%`;
      scooter.style.top = `${(point.y / 200) * 100}%`;
      completedPath.style.strokeDasharray = `${p} 1`;
      from.current = p;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [current]);
  
  const timeline = [
  { status: "Placed", time: current_order?.ordered_at },
  { status: "Confirmed", time: current_order?.confirmed_at },
  { status: "Preparing", time: current_order?.preparing_at },
  { status: "On the way", time: current_order?.on_the_way_at },
  { status: "Delivered", time: current_order?.delivered_at },
];


  const UpdateStatus = async (direction: number) => {
  if (!current_order) return;
  const next = current + direction;
  if (next < 0 || next > 4) return;
  const res = await api.patch(
    `orders/deliveryorderfetch/${current_order.id}/`,
    { status: STEPS[next] }
  );

  setCurrent(STATUS_STEP[res.data.status] ?? next);
};

  const eta = current_order?.estimated_delivery_time
    ? new Date(current_order.estimated_delivery_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "—";

  const actionButton = delivered ? (
    <p className="flex items-center justify-center gap-2 rounded-xl bg-[#e3f1ea] p-3 text-[13px] font-semibold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">
      <Check size={15} strokeWidth={3} aria-hidden /> Order delivered. Great job!
    </p>
  ) : (
    <Button fullWidth onClick={() => UpdateStatus(1)} className="hover:-translate-y-0.5 active:translate-y-0">
      <Check size={14} strokeWidth={3} aria-hidden /> {ACTIONS[current]}
    </Button>
  );

  if (!current_order) return loading;

  return (
    <div className="min-h-screen w-full bg-[#faf8f4] px-4 py-6 pb-28 text-[#1b2b24] transition-colors sm:px-8 lg:px-10 lg:pb-6 dark:bg-neutral-950 dark:text-white">
      {/* header */}
      <header className={rise}>
        <Button variant="light" href="/dashboard/delivery/orders" className="!px-3 !py-1.5 !text-[12px]">← Orders</Button>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#237a57] dark:text-emerald-400">Order #{current_order?.id}</p>
            <h1 className="mt-2 text-[26px] font-bold tracking-tight sm:text-[32px]">Order details</h1>
            <p className={`${muted} mt-1`}>{itemCount} items · {current_order?.orderItems.length} dishes from {current_order?.restaurant.Res_name}</p>
          </div>
          <div className="rounded-2xl bg-[#e3f1ea] px-4 py-2 text-right text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">
            <p className="flex items-center justify-end gap-1 text-[10px]"><Clock size={11} aria-hidden /> {delivered ? "Delivered" : "ETA"}</p>
            <p className="font-mono text-[20px] font-semibold">{delivered ? "Now" : eta}</p>
          </div>
        </div>
      </header>

      <main className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className={`${panel} ${rise}`} style={{ animationDelay: "80ms" }}>
            <ol className="grid grid-cols-5 gap-1" aria-label="Order progress">
              {STEPS.map((s, i) => {
                const isDone = i < current || delivered;
                const now = i === current && !delivered;
                return (
                  <li key={s} className="flex flex-col items-center text-center">
                    <div className="flex w-full items-center">
                      <span className={`h-0.5 flex-1 transition-colors duration-500 ${i === 0 ? "bg-transparent" : i <= current ? "bg-[#237a57] dark:bg-emerald-400" : "bg-neutral-200 dark:bg-neutral-700"}`} />
                      <span className={`relative grid size-7 shrink-0 place-items-center rounded-full border transition-all duration-500 ${isDone ? "scale-100 border-[#237a57] bg-[#237a57] text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-neutral-950" : now ? "border-[#237a57] bg-white ring-4 ring-[#237a57]/20 dark:border-emerald-400 dark:bg-neutral-900 dark:ring-emerald-400/20" : "border-neutral-300 bg-white dark:border-neutral-600 dark:bg-neutral-900"}`}>
                        {isDone && <Check size={13} strokeWidth={3} aria-hidden />}
                        {now && (
                          <>
                            <span className="absolute size-full animate-ping rounded-full bg-[#237a57]/30 motion-reduce:animate-none dark:bg-emerald-400/30" />
                            <span className="size-2.5 rounded-full bg-[#237a57] dark:bg-emerald-400" />
                          </>
                        )}
                      </span>
                      <span className={`h-0.5 flex-1 transition-colors duration-500 ${i === STEPS.length - 1 ? "bg-transparent" : i < current ? "bg-[#237a57] dark:bg-emerald-400" : "bg-neutral-200 dark:bg-neutral-700"}`} />
                    </div>
                    <span className={`mt-2 text-[10.5px] font-semibold ${i <= current ? "" : "text-neutral-400 dark:text-neutral-500"}`}>{s}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* route preview: the scooter follows the line as the status changes */}
          <section className={`${panel} ${rise} relative h-64 overflow-hidden !p-0`} style={{ animationDelay: "160ms" }}>
            <div className="absolute inset-0 bg-[#e3f1ea] [background-image:linear-gradient(rgba(35,122,87,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(35,122,87,.08)_1px,transparent_1px)] [background-size:28px_28px] dark:bg-neutral-900" />
            <svg viewBox="0 0 400 200" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
              <path ref={route} d={ROUTE} fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" className="animate-[dash_1s_linear_infinite] stroke-[#237a57]/40 motion-reduce:animate-none dark:stroke-emerald-400/40" />
              <path ref={done} d={ROUTE} fill="none" pathLength={1} strokeWidth="4" strokeLinecap="round" strokeDasharray="0 1" className="stroke-[#237a57] dark:stroke-emerald-400" />
            </svg>
            <span className="absolute left-[12.5%] top-[75%] flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white ring-4 ring-[#237a57]/30 dark:bg-neutral-900"><span className="size-2 rounded-full bg-[#237a57] dark:bg-emerald-400" /></span>
            <span className="absolute left-[87.5%] top-[20%] -translate-x-1/2 -translate-y-full animate-[float_2s_ease-in-out_infinite] text-[26px] motion-reduce:animate-none">📍</span>
            <span ref={bike} style={{ left: "12.5%", top: "75%" }} className="absolute z-10 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#d4472f] text-[18px] shadow-lg dark:bg-[#ff8a73]">
              <span className="absolute size-full animate-ping rounded-full bg-[#d4472f]/40 motion-reduce:animate-none" />
              <span className={delivered ? "" : "animate-[float_.7s_ease-in-out_infinite] motion-reduce:animate-none"}>🛵</span>
            </span>
            <p className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold shadow-sm backdrop-blur dark:bg-neutral-800/90">{STEPS[current]}</p>
          </section>

          <section className={`${panel} ${rise} grid gap-5 sm:grid-cols-2`} style={{ animationDelay: "240ms" }}>
            <div>
              <p className={muted}>Pickup</p>
              <p className="mt-1 text-[14px] font-bold">{current_order?.restaurant.Res_name}</p>
              <p className="mt-0.5 flex items-start gap-1.5 text-[12px] text-neutral-500 dark:text-neutral-400"><MapPin size={13} aria-hidden className="mt-0.5 shrink-0 text-[#237a57] dark:text-emerald-400" />{current_order?.restaurant.address}</p>
              <a href="#" className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#237a57] hover:underline dark:text-emerald-400"><Phone size={12} aria-hidden /> Call kitchen</a>
            </div>
            <div>
              <p className={muted}>Drop-off</p>
              <p className="mt-1 text-[14px] font-bold">{name}</p>
              <p className="mt-0.5 flex items-start gap-1.5 text-[12px] text-neutral-500 dark:text-neutral-400"><MapPin size={13} aria-hidden className="mt-0.5 shrink-0 text-[#d4472f] dark:text-[#ff8a73]" />{current_order?.delivery_address}</p>
            </div>
          </section>

          {/* timeline (updates as you change status) */}
        <section className={`${panel} ${rise}`} style={{ animationDelay: "320ms" }}>
          <p className={muted}>Timeline</p>

          <ul className="mt-3 space-y-2 text-[12px]">
            {timeline.map((step, i) => i <= current && (
              <li key={step.status} className="flex items-center justify-between rounded-xl px-2 py-1.5">
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#237a57]" />
                  {step.status}
                </span>

                <span className="font-mono text-neutral-600 dark:text-neutral-300">
                  {step.time
                    ? new Date(step.time).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Pending"}
                </span>
              </li>
            ))}
          </ul>
        </section>
        </div>

        <aside className="space-y-5">
          {/* update delivery status */}
          <section className={`${panel} ${rise} border-[#237a57]/30 dark:border-emerald-400/30`} style={{ animationDelay: "120ms" }}>
            <div className="flex items-center justify-between">
              <p className={muted}>Delivery status</p>
              <span className={muted}>Step {current + 1} of {STEPS.length}</span>
            </div>
            <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#e3f1ea] px-3 py-1.5 text-[12px] font-semibold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">
              <span className={`size-1.5 rounded-full bg-[#237a57] dark:bg-emerald-400 ${delivered ? "" : "motion-safe:animate-pulse"}`} />
              {STEPS[current]}
            </p>
            <div className="mt-4 hidden lg:block">{actionButton}</div>
            {current > 0 && (
              <button type="button" onClick={() => UpdateStatus(-1)} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500 transition-colors hover:text-[#d4472f] dark:text-neutral-400 dark:hover:text-[#ff8a73]">
                <Undo2 size={12} aria-hidden /> Undo last step
              </button>
            )}
          </section>

          {/* customer */}
          <section className={`${panel} ${rise}`} style={{ animationDelay: "200ms" }}>
            <p className={muted}>Customer</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e3f1ea] font-bold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">{Cu}</span>
              <div>
                <p className="text-[14px] font-bold">{name}</p>
                <p className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">{current_order?.customer.phone}</p>
              </div>
            </div>
            <a href="#" className={linkBtn}><Phone size={14} aria-hidden /> Call customer</a>
          </section>

          <section className={`${panel} ${rise}`} style={{ animationDelay: "280ms" }}>
            <div className="flex items-center justify-between">
              <p className={muted}>Items ({itemCount})</p>
              <span className="rounded-full bg-[#e3f1ea] px-2.5 py-0.5 text-[10px] font-bold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">{current_order?.orderItems.length} dishes</span>
            </div>
            <ul className="mt-3 space-y-1">
              {current_order?.orderItems?.map((it) => (
                <li key={it.id} className="group flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/60">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#faf8f4] text-[18px] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 dark:bg-neutral-800">{emoji[it.menuitem.Category] ?? "🍽️"}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{it?.menuitem?.Item_name}</p>
                    <p className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">{money(it?.menuitem?.price)} × {it.quantity}</p>
                  </div>
                  <span className="rounded-lg bg-neutral-100 px-2 py-0.5 font-mono text-[11px] font-bold dark:bg-neutral-800">×{it.quantity}</span>
                  <span className="w-16 text-right font-mono text-[13px] font-semibold">{money(it?.menuitem?.price * it.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-neutral-200 pt-3 text-[12px] dark:border-neutral-800">
              <div className="flex justify-between text-neutral-500 dark:text-neutral-400"><dt>Subtotal</dt><dd className="font-mono">{money(subtotal ?? 0)}</dd></div>
              <div className="flex justify-between text-neutral-500 dark:text-neutral-400"><dt>Delivery &amp; fees</dt><dd className="font-mono">{money((current_order?.total_amount ?? 0) - (subtotal ?? 0))}</dd></div>
              <div className="flex justify-between pt-1 text-[15px] font-bold"><dt>Total</dt><dd className="font-mono text-[#237a57] dark:text-emerald-400">{money(current_order?.total_amount ?? 0)}</dd></div>
            </dl>
          </section>

          {!delivered && <a href="#" className={linkBtn}>Open navigation</a>}
        </aside>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white/90 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden dark:border-neutral-800 dark:bg-neutral-900/90">
        {actionButton}
      </div>
    </div>
  );
}
export default function DriverOrderDetailPage() {
  return (
    <Suspense fallback={loading}>
      <DriverOrderDetailContent />
    </Suspense>
  );
}