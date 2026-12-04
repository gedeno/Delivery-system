"use client";

// components/HowItWorks.tsx
import Image from "next/image";
import { useState, type ReactNode } from "react";
import Reveal from "./revel";


/* ---------- Icons (inline, inherit color) ---------- */

const iconProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const PinIcon = () => (
  <svg {...iconProps}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

const UtensilsIcon = () => (
  <svg {...iconProps}>
    <path d="M6 3v7M3.5 3v5a2.5 2.5 0 0 0 5 0V3M6 10v11" />
    <path d="M17 21V3c-2.5 1.5-3.5 4-3.5 7.5V14H17" />
  </svg>
);

const BikeIcon = () => (
  <svg {...iconProps}>
    <circle cx="5.5" cy="17" r="3" />
    <circle cx="18.5" cy="17" r="3" />
    <path d="M5.5 17l4-7h5l4 7M9.5 10l-1-3H7M14.5 10l-1.5-3h2" />
  </svg>
);

/* ---------- Data ---------- */

const steps: { icon: ReactNode; title: string; text: string }[] = [
  {
    icon: <PinIcon />,
    title: "Make yourself at home",
    text: "Add your address and find the kitchens serving your neighborhood.",
  },
  {
    icon: <UtensilsIcon />,
    title: "Pick something delicious",
    text: "Browse real menus, seasonal specials and dishes made with care.",
  },
  {
    icon: <BikeIcon />,
    title: "We\u2019ll bring it to you",
    text: "Follow your order from kitchen to doorstep, with a local courier.",
  },
];

/* ---------- Component ---------- */

type HowItWorksProps = {
  imageSrc?: string; // put your photo in /public/images/neighborhood-kitchen.jpg
  imageAlt?: string;
  quote?: string;
  author?: string;
};

export default function HowItWorks({
  imageSrc = "/images/neighborhood-kitchen.jpg",
  imageAlt = "A warm neighborhood restaurant with plants and wooden tables",
  quote = "The food arrives fresh, and I\u2019ve discovered places I walk past every day. Friday nights just got a lot better.",
  author = "Alex Morgan \u00B7 Maple Street neighbor",
}: HowItWorksProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = author.split("\u00B7")[0].trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

  return (
    <div className="w-full">
      <style>{`
        @keyframes hw-rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
        @keyframes hw-dash{to{background-position:24px 0}}
        @keyframes hw-pulse-ring{0%{box-shadow:0 0 0 0 rgba(255,255,255,.45)}100%{box-shadow:0 0 0 16px rgba(255,255,255,0)}}
        .hw-rise{animation:hw-rise .7s cubic-bezier(.2,.7,.2,1) both}
        .hw-num{animation:hw-pulse-ring 2.4s ease-out infinite}
        @media (prefers-reduced-motion:reduce){.hw-rise,.hw-num{animation:none}}
      `}</style>

      {/* Three steps: bold green band */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#237a57] via-[#1d6849] to-[#164d38] dark:from-emerald-950 dark:via-neutral-950 dark:to-neutral-950">
        <span aria-hidden className="pointer-events-none absolute -left-20 -top-24 size-80 rounded-full bg-white/10 blur-3xl dark:bg-emerald-400/10" />
        <span aria-hidden className="pointer-events-none absolute -bottom-24 right-0 size-96 rounded-full bg-[#f2a900]/15 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="relative w-full px-5 py-16 sm:px-8 md:py-24 lg:px-12 xl:px-16">
          <Reveal className="text-center">
            <span className="inline-block rounded-full bg-white/15 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
              How it works
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl text-[30px] font-extrabold leading-tight tracking-tight text-white sm:text-[40px] md:text-[48px]">
              A better meal is three steps away.
            </h2>
          </Reveal>

          <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
            <span aria-hidden className="hw-line pointer-events-none absolute left-[17%] right-[17%] top-7 hidden border-t-2 border-dashed border-white/30 md:block" />
            {steps.map((step, i) => (
              <li key={step.title}>
              <Reveal delay={i * 140}>
              <div
                className="group relative h-full rounded-3xl border border-white/15 bg-white/10 p-7 pt-12 text-center backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-white/40 hover:bg-white/15 hover:shadow-2xl hover:shadow-black/20 dark:border-white/10 dark:bg-white/5 dark:hover:border-emerald-400/50 dark:hover:bg-white/10"
              >
                <span className="hw-num absolute left-1/2 top-0 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white font-mono text-[18px] font-black text-[#237a57] shadow-lg ring-4 ring-[#237a57]/40 transition-transform duration-300 group-hover:scale-110 dark:bg-emerald-400 dark:text-neutral-950 dark:ring-emerald-400/20">
                  {i + 1}
                </span>
                <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-white/15 text-white transition-all duration-300 group-hover:rotate-6 group-hover:bg-white group-hover:text-[#237a57] dark:group-hover:bg-emerald-400 dark:group-hover:text-neutral-950">
                  {step.icon}
                </span>
                <h3 className="mt-6 text-[19px] font-bold text-white">{step.title}</h3>
                <p className="mx-auto mt-3 max-w-xs text-[13px] leading-relaxed text-white/75">{step.text}</p>
              </div>
              </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Neighborhood testimonial */}
      <section className="relative overflow-hidden bg-[#faf8f3] transition-colors dark:bg-neutral-950">
        <div className="grid w-full items-center gap-14 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-2 lg:gap-20 lg:px-12 xl:px-16">
          {/* arch photo */}
          <Reveal from="left">
          <div className="group relative mx-auto w-full max-w-[440px] isolate">
            <span aria-hidden className="absolute -inset-4 -z-10 rounded-t-[999px] rounded-b-[36px] border-2 border-dashed border-[#237a57]/30 transition-transform duration-500 group-hover:scale-[1.03] dark:border-emerald-400/30" />
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-gradient-to-br from-[#efe8d8] to-[#e3efe4] shadow-2xl shadow-[#1b2b24]/15 dark:from-neutral-800 dark:to-neutral-900 dark:shadow-none dark:ring-1 dark:ring-white/10">
              {imageFailed ? (
                <div
                  role="img"
                  aria-label={imageAlt}
                  className="flex h-full w-full flex-col items-center justify-center gap-3 px-8 text-center text-[13px] font-medium text-neutral-500 dark:text-neutral-400"
                >
                  <span aria-hidden className="text-[56px]">🏡</span>
                  {imageAlt}
                </div>
              ) : (
                <Image
                  src={imageSrc}
                  alt={imageAlt}
                  fill
                  sizes="(min-width: 1024px) 440px, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  onError={() => setImageFailed(true)}
                />
              )}
            </div>
            <div className="absolute -right-2 bottom-10 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-[12px] font-bold text-[#1b2b24] shadow-xl ring-1 ring-black/5 transition-transform duration-300 group-hover:-translate-y-1.5 sm:-right-6 dark:bg-neutral-900 dark:text-white dark:ring-white/10">
              <span className="text-[16px] text-[#f2a900]" aria-hidden>★</span> Loved by neighbors
            </div>
          </div>
          </Reveal>

          {/* quote */}
          <Reveal from="right" delay={120}>
          <div>
            <span className="inline-block rounded-full bg-[#e3efe4] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">
              Rooted in the neighborhood
            </span>

            <h2 className="mt-5 text-[30px] font-extrabold leading-[1.1] tracking-tight text-[#1b2b24] sm:text-[40px] md:text-[48px] dark:text-white">
              Small kitchens.
              <br />
              <span className="bg-gradient-to-r from-[#237a57] to-[#2fae7b] bg-clip-text text-transparent dark:from-emerald-400 dark:to-emerald-200">
                Big neighborhood love.
              </span>
            </h2>

            <figure className="relative mt-8">
              <span aria-hidden className="absolute -left-1 -top-8 font-serif text-[96px] leading-none text-[#d4472f]/25">&ldquo;</span>
              <div className="flex gap-0.5 text-[16px] text-[#f2a900]" aria-label="5 out of 5 stars">
                {"★★★★★".split("").map((s, i) => <span key={i} aria-hidden>{s}</span>)}
              </div>
              <blockquote className="mt-3 max-w-[560px] text-[19px] leading-relaxed text-neutral-800 sm:text-[21px] dark:text-neutral-200">
                &ldquo;{quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-[#237a57] to-[#2fae7b] text-[13px] font-bold text-white shadow-md">
                  {initials}
                </span>
                <span className="text-[13px] font-bold text-[#237a57] dark:text-emerald-400">{author}</span>
              </figcaption>
            </figure>

            <p className="mt-8 grid gap-3 text-[13px] text-neutral-700 sm:grid-cols-3 dark:text-neutral-300">
              {["Fair delivery.", "Thoughtful packaging.", "Real people behind every meal."].map((t) => (
                <span key={t} className="flex items-start gap-2 rounded-2xl border border-neutral-200 bg-white p-3.5 leading-snug transition-all hover:-translate-y-1 hover:border-[#237a57]/50 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-emerald-400/50">
                  <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#e3efe4] text-[10px] font-bold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">✓</span>
                  {t}
                </span>
              ))}
            </p>
          </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}