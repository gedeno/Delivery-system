"use client";
// app/dashboard/delivery/orders/page.tsx
import Input from "@/components/Ui/Input";
import { DeliveryOrderfetch } from "@/app/lib/orders";
import DriverOrderCard from "@/components/deliverycomp/delivery_order";

const rise = "animate-[fadeUp_.6s_ease-out_backwards] motion-reduce:animate-none";
const tabs = [["Available", 3], ["Active", 1], ["Completed", 12]];

export default function DriverOrdersPage() {
  const orders = DeliveryOrderfetch() || [];

  return (
    <div className="min-h-screen w-full bg-[#faf8f4] px-4 py-6 text-[#1b2b24] transition-colors sm:px-8 lg:px-10 dark:bg-neutral-950 dark:text-white">
      <header className={`flex flex-wrap items-end justify-between gap-4 ${rise}`}>
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e3f1ea] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#237a57] opacity-75 dark:bg-emerald-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#237a57] dark:bg-emerald-400" />
            </span>
            You&apos;re online
          </span>
          <h1 className="mt-3 text-[26px] font-bold tracking-tight sm:text-[32px]">Orders</h1>
          <p className="mt-2 text-[13px] text-neutral-500 dark:text-neutral-400">Pick an order, grab it from the kitchen, and deliver it fresh.</p>
        </div>
        <Input className="w-full sm:w-64" label="Search" name="search" type="search" placeholder="Order number or restaurant" />
      </header>

      <main className="mt-6 space-y-6">
        <div className={`-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 ${rise}`} style={{ animationDelay: "80ms" }}>
          {tabs.map(([t, n], i) => (
            <span key={t} className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all hover:scale-105 ${i === 0 ? "bg-[#e3f1ea] text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400" : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700"}`}>
              {t} <span className="ml-1 font-mono text-[10px]">{n}</span>
            </span>
          ))}
        </div>

        <ul className="grid gap-4 sm:gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {orders.map((o, i) => (
            <li key={o.id} className={rise} style={{ animationDelay: `${160 + i * 100}ms` }}>
              <DriverOrderCard o={o} />
            </li>
          ))}
        </ul>

        {orders.length === 0 && (
          <p className="py-10 text-center text-[13px] text-neutral-500 dark:text-neutral-400">No orders to deliver right now.</p>
        )}
      </main>
    </div>
  );
}