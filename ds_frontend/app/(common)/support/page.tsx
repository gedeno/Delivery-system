"use client";

import Reveal from "@/components/home/revel";
// app/(common)/support/page.tsx — help center: topics, searchable FAQ accordion, contact options, message form
import Link from "next/link";
import { useState, type FormEvent } from "react";


/* ---------- static content (edit freely) ---------- */

const topics = [
  { id: "orders", label: "Orders", emoji: "📦" },
  { id: "delivery", label: "Delivery", emoji: "🛵" },
  { id: "payments", label: "Payments", emoji: "💳" },
  { id: "account", label: "Account", emoji: "👤" },
];

const faqs = [
  { t: "orders", q: "How do I place an order?", a: "Add dishes to your cart, tick the ones you want from one kitchen, enter your delivery address and press Place order." },
  { t: "orders", q: "Can I order from more than one kitchen?", a: "You order from one kitchen at a time. Tick the dishes from a different kitchen afterwards to place a second order." },
  { t: "orders", q: "Can I change or cancel my order?", a: "Open My orders and contact support as soon as possible. Once the kitchen starts cooking, it may not be possible to change it." },
  { t: "delivery", q: "How long does delivery take?", a: "Most orders arrive in 20–30 minutes. You can follow your order from kitchen to doorstep in My orders." },
  { t: "delivery", q: "What are the delivery fees?", a: "A small base fee plus a little per item, and a service fee. You always see the total before you place your order." },
  { t: "payments", q: "How do I pay?", a: "You pay when your order arrives at your door." },
  { t: "payments", q: "I was charged the wrong amount.", a: "Send us your order number through the form below and we will review it and make it right." },
  { t: "account", q: "How do I change my address?", a: "Use the address button in the top bar, or type a new delivery address at checkout." },
  { t: "account", q: "How do I reset my password?", a: "Choose Forgot password on the sign-in page and follow the steps we send to your email." },
];

const contacts = [
  { emoji: "💬", title: "Live chat", text: "Average reply in 2 minutes", href: "#message", cta: "Start a message" },
  { emoji: "✉️", title: "Email us", text: "hello@basilandblock.com", href: "mailto:hello@basilandblock.com", cta: "Send email" },
  { emoji: "📞", title: "Call us", text: "Daily 8am – 10pm", href: "tel:+15550102030", cta: "+1 (555) 010-2030" },
];

const field =
  "w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-[14px] text-neutral-900 transition-all placeholder:text-neutral-500 hover:border-[#237a57]/50 focus:border-[#237a57] focus:outline-none focus:ring-2 focus:ring-[#237a57]/30 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-emerald-400/50 dark:focus:border-emerald-400 dark:focus:ring-emerald-400/30";

export default function SupportPage() {
  const [topic, setTopic] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const s = q.trim().toLowerCase();
  const list = faqs.filter((f) => (!topic || f.t === topic) && `${f.q} ${f.a}`.toLowerCase().includes(s));

  const send = (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setTimeout(() => setStatus("sent"), 1200); // demo only: connect your API here
  };

  return (
    <div className="min-h-screen w-full bg-[#faf8f3] text-[#1b2b24] transition-colors dark:bg-neutral-950 dark:text-white">
      <style>{`
        @keyframes su-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        @keyframes su-float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-10px) rotate(8deg)}}
        .su-rise{animation:su-rise .6s cubic-bezier(.2,.7,.2,1) both}
        .su-float{animation:su-float 6s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.su-rise,.su-float{animation:none}}
      `}</style>

      {/* header + search */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#237a57] via-[#1d6849] to-[#164d38] px-5 pb-24 pt-10 text-white sm:px-8 md:pb-28 md:pt-14 lg:px-12 xl:px-16 dark:from-emerald-950 dark:via-neutral-950 dark:to-neutral-950">
        <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-white/10 blur-3xl dark:bg-emerald-400/10" />
        <span aria-hidden className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-[#f2a900]/20 blur-3xl motion-safe:animate-pulse" />
        <span aria-hidden className="su-float pointer-events-none absolute right-[8%] top-10 hidden text-[72px] opacity-80 md:block">🛟</span>
        <span aria-hidden className="su-float pointer-events-none absolute right-[22%] top-28 hidden text-[48px] opacity-70 [animation-delay:1.5s] md:block">💬</span>

        <div className="su-rise relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">Help center</p>
          <h1 className="mt-1 text-[38px] font-extrabold leading-tight tracking-tight sm:text-[52px] md:text-[64px]">How can we help?</h1>
          <p className="mt-3 max-w-xl text-[15px] text-white/80 sm:text-[17px]">Quick answers, or talk to a real person from the neighborhood.</p>

          <label className="mt-8 flex max-w-xl items-center gap-3 rounded-full bg-white/15 px-5 py-3.5 ring-1 ring-white/25 backdrop-blur-md transition-all focus-within:bg-white/25 focus-within:ring-2 focus-within:ring-white/60">
            <span aria-hidden>🔍</span>
            <span className="sr-only">Search help</span>
            <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(null); }} placeholder="Search for answers…" className="w-full bg-transparent text-[15px] text-white placeholder:text-white/60 focus:outline-none" />
            {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="text-white/70 hover:text-white">✕</button>}
          </label>
        </div>
      </section>

      <main className="w-full space-y-16 px-5 pb-20 sm:px-8 lg:px-12 xl:px-16">
        {/* topic cards (click again to clear) */}
        <div className="-mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {topics.map((t, i) => (
            <Reveal key={t.id} delay={i * 80} from="zoom">
              <button
                onClick={() => { setTopic(topic === t.id ? null : t.id); setOpen(null); }}
                aria-pressed={topic === t.id}
                className={`group h-full w-full rounded-3xl border p-5 text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl active:scale-95 ${
                  topic === t.id
                    ? "border-[#237a57] bg-[#237a57] text-white shadow-xl shadow-[#237a57]/25 dark:border-emerald-400 dark:bg-emerald-400 dark:text-neutral-950"
                    : "border-neutral-200 bg-white hover:border-[#237a57]/50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-emerald-400/50 dark:hover:shadow-[0_14px_30px_-16px_rgba(52,211,153,0.35)]"
                }`}
              >
                <span aria-hidden className="inline-block text-[36px] transition-transform duration-500 group-hover:rotate-[15deg] group-hover:scale-125">{t.emoji}</span>
                <p className="mt-3 text-[15px] font-bold">{t.label}</p>
                <p className="mt-1 text-[11px] opacity-70">{faqs.filter((f) => f.t === t.id).length} articles</p>
              </button>
            </Reveal>
          ))}
        </div>

        {/* FAQ accordion */}
        <section className="mx-auto w-full max-w-4xl">
          <Reveal>
            <h2 className="border-b border-neutral-200 pb-4 text-[24px] font-extrabold tracking-tight dark:border-neutral-800 sm:text-[28px]">
              Frequently asked questions
            </h2>
          </Reveal>
          <div className="mt-6 space-y-3">
            {list.map((f, i) => {
              const on = open === i;
              return (
                <Reveal key={f.q} delay={(i % 5) * 60}>
                  <div className={`rounded-2xl border bg-white transition-all duration-300 hover:shadow-md dark:bg-neutral-900 ${on ? "border-[#237a57]/60 shadow-md dark:border-emerald-400/60" : "border-neutral-200 dark:border-neutral-800"}`}>
                    <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center justify-between gap-4 p-5 text-left">
                      <span className="text-[15px] font-bold">{f.q}</span>
                      <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full bg-[#e3efe4] text-[#237a57] transition-transform duration-300 dark:bg-emerald-400/10 dark:text-emerald-400 ${on ? "rotate-45" : ""}`}>+</span>
                    </button>
                    <div className={`grid transition-all duration-300 ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                      <p className="overflow-hidden px-5 text-[14px] leading-relaxed text-neutral-600 dark:text-neutral-400"><span className="block pb-5">{f.a}</span></p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
            {list.length === 0 && (
              <p className="su-rise rounded-3xl border border-dashed border-neutral-300 px-6 py-12 text-center text-[14px] text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
                No answers found. Send us a message below.
              </p>
            )}
          </div>
        </section>

        {/* contact options */}
        <div className="grid gap-5 md:grid-cols-3">
          {contacts.map((c, i) => (
            <Reveal key={c.title} delay={i * 100} from={i === 0 ? "left" : i === 2 ? "right" : "up"}>
              <a href={c.href} className="group block h-full rounded-3xl border border-neutral-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#237a57]/50 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-emerald-400/50 dark:hover:shadow-[0_18px_40px_-20px_rgba(52,211,153,0.3)]">
                <span aria-hidden className="grid size-14 place-items-center rounded-2xl bg-[#e3efe4] text-[28px] transition-all duration-300 group-hover:rotate-6 group-hover:bg-[#237a57] dark:bg-emerald-400/10">{c.emoji}</span>
                <p className="mt-5 text-[18px] font-bold">{c.title}</p>
                <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">{c.text}</p>
                <p className="mt-4 text-[13px] font-semibold text-[#237a57] dark:text-emerald-400">{c.cta} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></p>
              </a>
            </Reveal>
          ))}
        </div>

        {/* message form */}
        <Reveal>
          <section id="message" className="mx-auto w-full max-w-3xl scroll-mt-24 rounded-[28px] border border-neutral-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none sm:p-9">
            {status === "sent" ? (
              <div className="su-rise py-8 text-center">
                <span className="mx-auto grid size-20 place-items-center rounded-full bg-[#237a57] text-[34px] text-white shadow-lg dark:bg-emerald-500">✓</span>
                <h2 className="mt-6 text-[26px] font-extrabold">Message sent!</h2>
                <p className="mt-2 text-[14px] text-neutral-500 dark:text-neutral-400">Thanks. A real person will reply to you soon.</p>
                <button onClick={() => setStatus("idle")} className="mt-6 rounded-full border border-neutral-200 px-6 py-2.5 text-[13px] font-semibold transition-all hover:-translate-y-0.5 hover:border-[#237a57] active:scale-95 dark:border-neutral-700 dark:hover:border-emerald-400">Send another</button>
              </div>
            ) : (
              <form onSubmit={send} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <h2 className="text-[24px] font-extrabold tracking-tight sm:text-[28px]">Still need help?</h2>
                  <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">Tell us what happened and we will get back to you.</p>
                </div>
                <input required name="name" placeholder="Your name" className={field} />
                <input required type="email" name="email" placeholder="Email address" className={field} />
                <select name="topic" defaultValue="" required className={`sm:col-span-2 cursor-pointer ${field}`}>
                  <option value="" disabled>Choose a topic</option>
                  {topics.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
                <textarea required name="message" rows={5} placeholder="How can we help? Include your order number if you have one." className={`sm:col-span-2 resize-none ${field}`} />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#d4472f] to-[#e2603f] px-7 py-3.5 text-[14px] font-semibold text-white shadow-lg shadow-[#d4472f]/25 transition-all hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 sm:col-span-2"
                >
                  {status === "sending" ? (
                    <><span className="size-4 rounded-full border-2 border-white/40 border-t-white motion-safe:animate-spin" /> Sending…</>
                  ) : (
                    <>Send message <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span></>
                  )}
                </button>
              </form>
            )}
          </section>
        </Reveal>

        <p className="text-center text-[13px] text-neutral-500 dark:text-neutral-400">
          Looking for food instead? <Link href="/explore" className="font-semibold text-[#237a57] hover:underline dark:text-emerald-400">Explore kitchens and dishes →</Link>
        </p>
      </main>
    </div>
  );
}