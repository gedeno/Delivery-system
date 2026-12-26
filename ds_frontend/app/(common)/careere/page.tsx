"use client"
// app/careers/page.tsx
import { useState } from "react";
import Link from "next/link";
import Input from "@/components/Ui/Input";
import Button from "@/components/Ui/Button";

const CAREERS_EMAIL = "careers@example.com"; // change to your email

// sample openings: edit to match your real ones
const JOBS = [
  { title: "Chef", type: "Full time", text: "Cook our dishes and keep the kitchen clean and safe." },
  { title: "Waiter", type: "Part time", text: "Welcome guests, take orders and serve with care." },
  { title: "Cashier", type: "Full time", text: "Handle payments and confirm incoming orders." },
  { title: "Delivery driver", type: "Flexible", text: "Bring fresh food to our customers on time." },
];

const panel = "rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:border-neutral-700";
const rise = "animate-[fadeUp_.6s_ease-out_both] motion-reduce:animate-none";
const field = "w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-[13px] focus:border-[#237a57] focus:outline-none focus:ring-1 focus:ring-[#237a57] dark:border-neutral-700 dark:bg-neutral-900";
const label = "mb-2 block text-[11px] font-bold";

export default function CareersPage() {
  const [position, setPosition] = useState(JOBS[0].title);

  const apply = (title: string) => {
    setPosition(title);
    document.getElementById("apply")?.scrollIntoView({ behavior: "smooth" });
  };

  // opens the visitor's email app with the application filled in
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = `Name: ${d.get("name")}\nPhone: ${d.get("phone")}\n\n${d.get("message")}`;
    window.location.href = `mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(`Application: ${position}`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="min-h-screen w-full bg-[#faf8f4] px-4 py-6 text-[#1b2b24] transition-colors sm:px-8 lg:px-10 dark:bg-neutral-950 dark:text-white">
      <div className="mx-auto max-w-5xl">
        <header className={rise}>
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#237a57] dark:text-emerald-400">Careers</p>
          <h1 className="mt-2 text-[26px] font-bold tracking-tight sm:text-[32px]">Work with ASTU Food</h1>
          <p className="mt-2 text-[13px] text-neutral-500 dark:text-neutral-400">Pick an opening and send us your application.</p>
        </header>

        <main className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {JOBS.map((job, i) => (
              <article key={job.title} className={`${panel} ${rise} flex flex-col items-start`} style={{ animationDelay: `${80 + i * 90}ms` }}>
                <span className="rounded-full bg-[#e3f1ea] px-3 py-1 text-[10px] font-bold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">{job.type}</span>
                <h2 className="mt-3 text-[16px] font-bold">{job.title}</h2>
                <p className="mt-1 flex-1 text-[12px] text-neutral-500 dark:text-neutral-400">{job.text}</p>
                <button type="button" onClick={() => apply(job.title)} className="mt-4 text-[12px] font-bold text-[#d4472f] hover:underline dark:text-[#ff8a73]">
                  Apply now →
                </button>
              </article>
            ))}
          </div>

          <p className="text-[12px] text-neutral-500 dark:text-neutral-400">
            Want to deliver with our app? <Link href="/login" className="font-bold text-[#237a57] hover:underline dark:text-emerald-400">Create a driver account</Link>.
          </p>

          <section id="apply" className={`${panel} ${rise} scroll-mt-28 hover:!translate-y-0`} style={{ animationDelay: "450ms" }}>
            <h2 className="text-[14px] font-bold">Your application</h2>
            <form onSubmit={submit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Full name" name="name" required />
                <Input label="Phone number" name="phone" type="tel" required />
              </div>
              <div>
                <label htmlFor="position" className={label}>Position</label>
                <select id="position" value={position} onChange={(e) => setPosition(e.target.value)} className={field}>
                  {JOBS.map((job) => <option key={job.title}>{job.title}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="message" className={label}>About you</label>
                <textarea id="message" name="message" rows={4} required className={field} placeholder="Your experience and when you can start" />
              </div>
              <Button type="submit" fullWidth className="py-3.5">Send by email</Button>
            </form>
          </section>
        </main>
      </div>
    </div>
  );
}