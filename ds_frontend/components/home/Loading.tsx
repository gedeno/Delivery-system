// app/(...)/loading.tsx — shown automatically by Next.js while the home page loads
const bar = "rounded-full bg-neutral-200 dark:bg-neutral-800";

export default function Loading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" className="min-h-screen w-full bg-[#f3ecdd] dark:bg-neutral-950">
      <style>{`
        @keyframes ld-bar{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
        .ld-bar{animation:ld-bar 1.1s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.ld-bar{animation:none}}
      `}</style>

      {/* top progress bar */}
      <div className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-[#237a57]/15">
        <div className="ld-bar h-full w-1/2 bg-gradient-to-r from-[#237a57] via-[#2fae7b] to-[#f2a900]" />
      </div>

      <div className="w-full px-5 pb-14 pt-12 sm:px-8 md:pt-20 lg:px-12 xl:px-16 motion-safe:animate-pulse">
        <div className="flex flex-col items-center">
          <div className={`h-7 w-64 ${bar}`} />
          <div className="mt-6 h-14 w-full max-w-3xl rounded-2xl bg-neutral-200 dark:bg-neutral-800 sm:h-20" />
          <div className="mt-3 h-14 w-full max-w-2xl rounded-2xl bg-neutral-200 dark:bg-neutral-800 sm:h-20" />
          <div className={`mt-6 h-4 w-full max-w-md ${bar}`} />
          <div className="mt-10 h-20 w-full rounded-3xl bg-white dark:bg-neutral-900 md:rounded-full" />
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3 md:grid-rows-2">
          <div className="min-h-[320px] rounded-[28px] bg-neutral-200 dark:bg-neutral-800 md:col-span-2 md:row-span-2 md:min-h-[480px]" />
          <div className="h-48 rounded-[28px] bg-neutral-300/70 dark:bg-neutral-800" />
          <div className="h-48 rounded-[28px] bg-white dark:bg-neutral-900" />
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-3xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
              <div className="aspect-[4/3] bg-neutral-200 dark:bg-neutral-800" />
              <div className="space-y-3 p-4">
                <div className={`h-4 w-2/3 ${bar}`} />
                <div className={`h-3 w-1/2 ${bar}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}