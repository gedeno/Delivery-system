"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import FoodBrowse from "../../components/home/Foodbrowse";
import HowItWorks from "../../components/home/Howitwork";
import Reveal from "@/components/home/revel";

const address = "128 Maple Street, Brooklyn";
const imageSrc = "/images/hero-bowl.jpg"; // put your photo in /public/images/hero-bowl.jpg
const imageAlt = "Harvest chicken bowl with greens, tomatoes and avocado";

const tickerA = [["🥗", "Fresh bowls"], ["🍕", "Pizza"], ["🍔", "Burgers"], ["🌿", "Plant-based"], ["🍜", "Asian"], ["☕", "Coffee"]];
const tickerB = [["🥪", "Lunch deals"], ["🍰", "Sweet treats"], ["🌮", "Street food"], ["🍣", "Sushi"], ["🥐", "Fresh bakes"], ["🍹", "Cold drinks"]];
const quick = ["Bowls", "Pizza", "Burgers", "Coffee", "Plant-based"];
const faces = [
  ["AM", "from-[#237a57] to-[#2fae7b]"],
  ["JK", "from-[#d4472f] to-[#f2a900]"],
  ["SL", "from-[#8a5a1f] to-[#f2a900]"],
  ["TR", "from-[#164d38] to-[#237a57]"],
];

export default function Home() {
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="flex w-full flex-col items-center justify-between">
    <span aria-hidden className="page-bar pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-[#237a57] via-[#2fae7b] to-[#f2a900]" />
    <section className="relative w-full overflow-hidden bg-[#f3ecdd] transition-colors dark:bg-neutral-950">
      <style>{`
        @keyframes hero-rise{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
        @keyframes hero-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        @keyframes hero-bar{from{width:0}to{width:62%}}
        @keyframes page-bar{0%{transform:scaleX(0);opacity:1}80%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
        @keyframes hero-marquee{to{transform:translateX(-50%)}}
        @keyframes hero-shine{to{transform:translateX(250%)}}
        .page-bar{transform-origin:left;animation:page-bar 1.2s ease-out both}
        @keyframes hero-marquee-rev{from{transform:translateX(-50%)}to{transform:translateX(0)}}
        @keyframes hero-spin{to{transform:rotate(360deg)}}
        .hero-marquee{animation:hero-marquee 40s linear infinite}
        .hero-marquee-rev{animation:hero-marquee-rev 46s linear infinite}
        .hero-spin{display:inline-block;animation:hero-spin 6s linear infinite}
        .hero-spin-slow{animation:hero-spin 16s linear infinite}
        .hero-shine{animation:hero-shine 1.6s ease-in-out infinite}
        .hero-rise{animation:hero-rise .7s cubic-bezier(.2,.7,.2,1) both}
        .hero-float{animation:hero-float 5s ease-in-out infinite}
        .hero-bar{animation:hero-bar 1.6s .6s cubic-bezier(.2,.7,.2,1) both}
        @media (prefers-reduced-motion:reduce){.hero-rise,.hero-float,.hero-bar,.hero-marquee,.hero-marquee-rev,.hero-spin,.hero-spin-slow,.hero-shine,.page-bar{animation:none}}
      `}</style>

      {/* background */}
      <span aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[#237a57]/15 blur-3xl dark:bg-emerald-400/10" />
      <span aria-hidden className="pointer-events-none absolute -right-24 top-1/3 size-80 rounded-full bg-[#d4472f]/10 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(#1b2b24_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)] dark:opacity-[0.12] dark:[background-image:radial-gradient(#fff_1px,transparent_1px)]" />

      <div className="relative w-full px-5 pb-14 pt-12 sm:px-8 md:pt-20 lg:px-12 xl:px-16">
        {/* ---------- headline ---------- */}
        <div className="text-center">
          <span className="hero-rise inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#237a57] shadow-sm ring-1 ring-[#237a57]/15 backdrop-blur dark:bg-emerald-400/10 dark:text-emerald-400 dark:ring-emerald-400/20">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-[#237a57] opacity-60 motion-safe:animate-ping dark:bg-emerald-400" />
              <span className="relative inline-flex size-2 rounded-full bg-[#237a57] dark:bg-emerald-400" />
            </span>
            Local favorites. Freshly delivered.
          </span>

          <h1 className="hero-rise mx-auto mt-6 max-w-5xl text-[40px] font-extrabold leading-[1.05] tracking-tight text-[#1b2b24] [animation-delay:80ms] sm:text-[56px] md:text-[76px] dark:text-white">
            Good food.
            <br />
            <span className="bg-gradient-to-r from-[#237a57] via-[#2fae7b] to-[#237a57] bg-clip-text text-transparent dark:from-emerald-400 dark:via-emerald-200 dark:to-emerald-400">
              Right around the block.
            </span>
          </h1>

          <p className="hero-rise mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-neutral-600 [animation-delay:160ms] sm:text-[18px] dark:text-neutral-400">
            Your neighborhood&rsquo;s best kitchens, delivered fresh to your
            door. Find your next favorite in minutes.
          </p>
        </div>

        {/* ---------- one-line search bar ---------- */}
        <form
          action="/search"
          method="get"
          className="hero-rise mx-auto mt-10 flex w-full flex-col gap-2 rounded-3xl bg-white p-2 shadow-2xl shadow-[#1b2b24]/10 ring-1 ring-black/5 transition-all duration-300 [animation-delay:240ms] focus-within:ring-2 focus-within:ring-[#237a57]/50 md:flex-row md:items-center md:rounded-full dark:bg-neutral-900 dark:shadow-none dark:ring-white/10 dark:focus-within:ring-emerald-400/60 dark:hover:ring-emerald-400/30"
        >
          <div className="flex items-center gap-3 rounded-full px-4 py-2.5 md:w-[32%] md:border-r md:border-neutral-200 dark:md:border-neutral-800">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#fdeee6] dark:bg-[#d4472f]/15">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d4472f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
            </span>
            <div className="min-w-0 leading-tight">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">Deliver to</p>
              <p className="truncate text-[14px] font-bold text-[#1b2b24] dark:text-neutral-100">{address}</p>
            </div>
          </div>

          <div className="flex flex-1 items-center gap-3 rounded-full px-4 py-2.5">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-[#1b2b24] dark:text-neutral-200">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
            <label htmlFor="hero-search" className="sr-only">Search for food</label>
            <input
              id="hero-search"
              name="q"
              type="search"
              placeholder="What are you craving?"
              className="w-full bg-transparent text-[15px] text-neutral-900 placeholder:text-neutral-500 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-400"
            />
            <button type="button" aria-label="Filters" className="grid size-9 shrink-0 place-items-center rounded-full text-neutral-700 transition-all hover:bg-neutral-100 hover:text-black active:scale-90 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
                <circle cx="15" cy="7" r="2" />
                <circle cx="9" cy="17" r="2" />
              </svg>
            </button>
          </div>

          <button
            type="submit"
            className="group relative flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#d4472f] to-[#e2603f] px-7 py-3.5 text-[14px] font-semibold text-white shadow-lg shadow-[#d4472f]/30 transition-all hover:from-[#bf3d27] hover:to-[#d4472f] hover:shadow-xl active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4472f]"
          >
            <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 skew-x-12 bg-white/25 transition-transform duration-700 group-hover:translate-x-[600%]" />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
            Find food near me
          </button>
        </form>

        <div className="hero-rise mt-5 flex flex-wrap items-center justify-center gap-2 [animation-delay:320ms]">
          <span className="text-[12px] font-semibold text-neutral-500 dark:text-neutral-400">Popular:</span>
          {quick.map((q) => (
            <a
              key={q}
              href={`/search?q=${encodeURIComponent(q)}`}
              className="rounded-full border border-neutral-300/70 bg-white/60 px-3.5 py-1 text-[12px] font-medium text-neutral-700 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-[#237a57] hover:bg-white hover:text-[#237a57] active:scale-95 dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-300 dark:hover:border-emerald-400 dark:hover:bg-neutral-900 dark:hover:text-emerald-400"
            >
              {q}
            </a>
          ))}
        </div>

        {/* ---------- browse buttons ---------- */}
        <div className="hero-rise mt-8 flex flex-col items-stretch justify-center gap-3 [animation-delay:360ms] sm:flex-row sm:items-center">
          <Link
            href="/restaurantlist"
            className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#237a57] px-7 py-3.5 text-[14px] font-semibold text-white shadow-lg shadow-[#237a57]/25 transition-all hover:-translate-y-0.5 hover:bg-[#1b6a49] hover:shadow-xl active:scale-95 dark:bg-emerald-500 dark:text-neutral-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
          >
            <span aria-hidden>🍽️</span> Browse restaurants
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </Link>
          <Link
            href="/menulist"
            className="group inline-flex items-center justify-center gap-2.5 rounded-full border border-[#237a57]/30 bg-white/70 px-7 py-3.5 text-[14px] font-semibold text-[#237a57] backdrop-blur transition-all hover:-translate-y-0.5 hover:border-[#237a57] hover:bg-white hover:shadow-lg active:scale-95 dark:border-emerald-400/30 dark:bg-neutral-900/60 dark:text-emerald-400 dark:hover:border-emerald-400 dark:hover:bg-neutral-900"
          >
            <span aria-hidden>🥗</span> Browse menu
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* ---------- bento showcase ---------- */}
        <div className="mt-14 grid gap-4 md:grid-cols-3 md:grid-rows-2">
          {/* big photo card */}
          <Reveal from="left" className="md:col-span-2 md:row-span-2">
          <div className="group relative h-full min-h-[320px] overflow-hidden rounded-[28px] bg-gradient-to-br from-[#237a57] via-[#1d6849] to-[#164d38] shadow-xl shadow-[#1b2b24]/10 ring-1 ring-black/5 md:min-h-[480px] dark:shadow-none dark:ring-white/10">
            {/* fallback art, visible whenever the photo is missing */}
            <span aria-hidden className="absolute inset-0 grid place-items-center text-[120px] opacity-30 transition-transform duration-700 group-hover:scale-110 sm:text-[160px]">🥗</span>
            {!imageFailed && (
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                priority
                sizes="(min-width: 768px) 66vw, 100vw"
                onError={() => setImageFailed(true)}
                onLoad={() => setImageLoaded(true)}
                className={`object-cover transition-all duration-700 group-hover:scale-105 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
              />
            )}
            {/* loading shimmer until the photo is ready */}
            {!imageLoaded && !imageFailed && (
              <span aria-hidden className="absolute inset-0 overflow-hidden bg-white/5">
                <span className="hero-shine absolute inset-y-0 -left-1/2 w-1/2 skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              </span>
            )}
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />

            <div className="hero-float absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-2 text-[12px] font-bold text-[#1b2b24] shadow-lg backdrop-blur-md sm:right-5 sm:top-5 dark:bg-neutral-900/90 dark:text-white">
              <span aria-hidden>🔥</span> Popular tonight
            </div>

            <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
              <div className="w-full max-w-sm rounded-2xl bg-white/95 p-4 shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 dark:bg-neutral-900/90 dark:ring-1 dark:ring-white/10 dark:hover:ring-emerald-400/30">
                <p className="text-[18px] font-bold text-[#1b2b24] dark:text-white">Made here. Loved here.</p>
                <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">Harvest chicken bowl · Maple Kitchen</p>
                <div className="mt-3 flex items-center gap-3 text-[13px] text-neutral-800 dark:text-neutral-200">
                  <span className="rounded-full bg-[#e3efe4] px-3 py-1 font-semibold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">4.9 ★</span>
                  <span>At your door in 20–30 min</span>
                </div>
              </div>
            </div>
          </div>

          </Reveal>

          {/* rating card */}
          <Reveal from="right" delay={120}>
          <div className="group relative h-full overflow-hidden rounded-[28px] bg-[#1b2b24] p-6 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:bg-neutral-900 dark:ring-1 dark:ring-white/10 dark:hover:ring-emerald-400/40">
            <span aria-hidden className="absolute -right-8 -top-8 size-32 rounded-full bg-[#237a57]/40 blur-2xl transition-transform duration-500 group-hover:scale-150" />
            <div className="relative flex items-end gap-2">
              <p className="text-[52px] font-extrabold leading-none tracking-tight">4.9</p>
              <p className="pb-1.5 text-[22px] text-[#f2a900]" aria-hidden>★</p>
            </div>
            <p className="relative mt-2 text-[13px] text-white/80">★ 4.9 from our neighbors</p>
            <div className="relative mt-5 flex items-center justify-between gap-3">
              <div className="flex -space-x-2.5" aria-hidden="true">
                {faces.map(([t, g]) => (
                  <span key={t} className={`grid size-9 place-items-center rounded-full bg-gradient-to-br ${g} text-[11px] font-bold text-white ring-2 ring-[#1b2b24] dark:ring-neutral-900`}>{t}</span>
                ))}
              </div>
              <p className="text-[12px] font-semibold text-emerald-300">120+ local kitchens</p>
            </div>
          </div>

          </Reveal>

          {/* delivery card */}
          <Reveal from="right" delay={240}>
          <div className="h-full rounded-[28px] border border-neutral-200 bg-white p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:border-emerald-400/40">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">Delivery time</p>
              <span className="flex items-center gap-1.5 rounded-full bg-[#e3efe4] px-2.5 py-1 text-[11px] font-bold text-[#237a57] dark:bg-emerald-400/10 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-[#237a57] motion-safe:animate-pulse dark:bg-emerald-400" /> Courier nearby
              </span>
            </div>
            <p className="mt-3 text-[30px] font-extrabold tracking-tight text-[#1b2b24] dark:text-white">20–30 min</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div className="hero-bar h-full w-[62%] rounded-full bg-gradient-to-r from-[#237a57] to-[#2fae7b]" />
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>Kitchen</span><span>On the way</span><span>Your door</span>
            </div>
          </div>
          </Reveal>
        </div>
      </div>
    </section>

    {/* crossing ribbons: two tilted bands scrolling in opposite directions + rotating badge */}
    <div aria-hidden className="relative w-full overflow-hidden bg-[#f3ecdd] py-16 transition-colors sm:py-20 md:py-28 dark:bg-neutral-950">
      <div className="group relative mx-auto h-[190px] w-full sm:h-[230px] md:h-[300px]">
        {/* ribbon A (green) */}
        <div className="absolute inset-x-[-8%] top-1/2 z-0 -translate-y-1/2 -rotate-3 overflow-hidden bg-[#237a57] py-4 shadow-xl sm:py-5 md:py-7 dark:bg-emerald-900 dark:ring-1 dark:ring-emerald-400/20">
          <div className="hero-marquee flex w-max items-center gap-8 whitespace-nowrap text-[20px] font-extrabold tracking-tight text-white group-hover:[animation-play-state:paused] sm:gap-10 sm:text-[26px] md:gap-14 md:text-[34px]">
            {[...tickerA, ...tickerA, ...tickerA, ...tickerA].map(([e, t], i) => (
              <span key={i} className="flex items-center gap-8 sm:gap-10 md:gap-14">
                <span className="flex items-center gap-3"><span className="hero-spin">{e}</span>{t}</span>
                <span className="text-white/40">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* ribbon B (dark / red), crossing on top, reversed direction */}
        <div className="absolute inset-x-[-8%] top-1/2 z-10 -translate-y-1/2 rotate-3 overflow-hidden bg-[#1b2b24] py-4 shadow-2xl sm:py-5 md:py-7 dark:bg-[#d4472f] dark:ring-1 dark:ring-white/10">
          <div className="hero-marquee-rev flex w-max items-center gap-8 whitespace-nowrap text-[20px] font-extrabold tracking-tight text-white group-hover:[animation-play-state:paused] sm:gap-10 sm:text-[26px] md:gap-14 md:text-[34px]">
            {[...tickerB, ...tickerB, ...tickerB, ...tickerB].map(([e, t], i) => (
              <span key={i} className="flex items-center gap-8 sm:gap-10 md:gap-14">
                <span className="flex items-center gap-3"><span className="hero-spin [animation-direction:reverse]">{e}</span>{t}</span>
                <span className="text-[#f2a900]">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* rotating circular badge */}
        <div className="absolute right-4 top-1/2 z-20 hidden size-28 -translate-y-1/2 place-items-center rounded-full bg-white shadow-2xl ring-4 ring-[#f3ecdd] sm:grid md:right-14 md:size-36 dark:bg-neutral-900 dark:ring-neutral-950">
          <svg viewBox="0 0 120 120" className="hero-spin-slow absolute inset-0 size-full text-[#1b2b24] dark:text-white">
            <defs><path id="hero-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
            <text fill="currentColor" fontSize="11.5" fontWeight="800" letterSpacing="2.6">
              <textPath href="#hero-circle">FRESH • LOCAL • FAST • FRESH • LOCAL • FAST •</textPath>
            </text>
          </svg>
          <span className="text-[34px] md:text-[44px]">🍴</span>
        </div>
      </div>
    </div>

      <FoodBrowse />
      <HowItWorks />
    </div>
  );
}