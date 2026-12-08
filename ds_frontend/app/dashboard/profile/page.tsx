"use client";
 
// components/OwnerProfilePage.tsx
import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import {
  AlertCircle,
  Bell,
  CalendarDays,
  CheckCircle2,
  Circle,
  KeyRound,
  LifeBuoy,
  LogOut,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Input from "@/components/Ui/Input";
import Button from "@/components/Ui/Button";
import { UserData } from "@/app/lib/Userdata";
 
/* ---------- types ---------- */
 
export interface OwnerProfile {
  full_name: string;
  email: string;
  phone: string;
}
 
export interface NotificationPrefs {
  new_orders: boolean;
  order_updates: boolean;
  weekly_summary: boolean;
  tips_and_news: boolean;
}
 
type Props = {
  /** Current owner details (replace the mock with your API data). */
  user?: OwnerProfile;
  restaurantCount?: number;
  memberSince?: string; // e.g. "March 2025"
  prefs?: NotificationPrefs;
  /** Each handler is optional. Throw an error inside one to show the "couldn't save" message. */
  onSaveProfile?: (profile: OwnerProfile) => void | Promise<void>;
  onChangePassword?: (current: string, next: string) => void | Promise<void>;
  onSavePrefs?: (prefs: NotificationPrefs) => void | Promise<void>;
  onSignOut?: () => void | Promise<void>;
};
 
/* ---------- mock data (used until you pass real data) ---------- */
 
const mockUser: OwnerProfile = {
  full_name: "Alex Morgan",
  email: "alex@maplekitchen.com",
  phone: "(555) 120-4471",
};
 
const mockPrefs: NotificationPrefs = {
  new_orders: true,
  order_updates: true,
  weekly_summary: false,
  tips_and_news: false,
};
 
const prefRows: { key: keyof NotificationPrefs; label: string; hint: string }[] = [
  { key: "new_orders", label: "New orders", hint: "Get alerted the moment a customer places an order." },
  { key: "order_updates", label: "Order updates", hint: "Cancellations, courier pickups and delivery confirmations." },
  { key: "weekly_summary", label: "Weekly summary", hint: "A Monday email with last week’s revenue and top dishes." },
  { key: "tips_and_news", label: "Tips & news", hint: "Occasional product updates and ideas to grow your kitchen." },
];
 
/* ---------- helpers ---------- */
 
type Flow = { submitted: boolean; saving: boolean; done: boolean; failed: boolean };
const idle: Flow = { submitted: false, saving: false, done: false, failed: false };
 
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
 
/* ---------- style tokens (UI only) ---------- */
 
const panel =
  "group overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-[0_1px_2px_rgba(27,43,36,.04),0_12px_32px_-16px_rgba(27,43,36,.18)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#237a57]/30 hover:shadow-[0_24px_48px_-20px_rgba(27,43,36,.30)] focus-within:border-[#237a57]/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:border-emerald-400/30 dark:hover:shadow-none dark:focus-within:border-emerald-400/50";
const body = "p-5 sm:p-8";
const footerBar =
  "flex flex-col-reverse gap-3 border-t border-neutral-100 bg-neutral-50/70 px-5 py-4 transition-colors duration-300 group-hover:bg-[#f1f7f3] sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:border-neutral-800 dark:bg-neutral-950/40 dark:group-hover:bg-emerald-400/5";
const footerHint = "text-[12px] text-neutral-500 dark:text-neutral-400";
const btnFx =
  "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const rise = "animate-[fadeUp_.6s_ease-out_backwards] motion-reduce:animate-none";
 
/** Runs one section's save: validates, shows saving/done/failed, and never double-submits. */
async function runFlow(
  setFlow: Dispatch<SetStateAction<Flow>>,
  valid: boolean,
  task: () => void | Promise<void>,
  onDone?: () => void
) {
  setFlow((f) => ({ ...f, submitted: true }));
  if (!valid) {
    setFlow((f) => ({ ...f, done: false }));
    return;
  }
  setFlow((f) => ({ ...f, saving: true, failed: false }));
  try {
    await task();
    setFlow((f) => ({ ...f, done: true }));
    onDone?.();
  } catch {
    setFlow((f) => ({ ...f, failed: true, done: false }));
  } finally {
    setFlow((f) => ({ ...f, saving: false }));
  }
}
 
const clearNotice = (setFlow: Dispatch<SetStateAction<Flow>>) =>
  setFlow((f) => ({ ...f, done: false, failed: false }));
 
/* ---------- small UI pieces ---------- */
 
function SectionHead({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex items-start gap-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#e3f1ea] text-[#237a57] transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-[#237a57] group-hover:text-white motion-reduce:transition-none motion-reduce:group-hover:transform-none dark:bg-emerald-400/10 dark:text-emerald-400 dark:group-hover:bg-emerald-400 dark:group-hover:text-neutral-950">
        <Icon size={20} aria-hidden />
      </span>
      <div className="min-w-0">
        <h2 className="text-[17px] font-semibold tracking-tight text-[#1b2b24] dark:text-white">{title}</h2>
        <p className="mt-0.5 text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">{text}</p>
      </div>
    </div>
  );
}
 
function Notice({ kind, title, text }: { kind: "ok" | "error"; title: string; text?: string }) {
  const ok = kind === "ok";
  return (
    <div
      role={ok ? "status" : "alert"}
      className={`mt-6 flex gap-3 rounded-2xl border p-4 transition-transform duration-200 hover:scale-[1.01] motion-reduce:hover:transform-none ${
        ok
          ? "border-[#237a57]/20 bg-[#e6f0ea] dark:border-emerald-400/20 dark:bg-emerald-400/10"
          : "border-[#d4472f]/20 bg-[#fdeee6] dark:border-[#d4472f]/30 dark:bg-[#d4472f]/15"
      }`}
    >
      {ok ? (
        <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-[#237a57] dark:text-emerald-400" />
      ) : (
        <AlertCircle size={18} aria-hidden className="mt-0.5 shrink-0 text-[#d4472f] dark:text-[#ff8a73]" />
      )}
      <div>
        <p className="text-[13px] font-semibold text-[#1b2b24] dark:text-white">{title}</p>
        {text && <p className="mt-0.5 text-[12px] text-neutral-600 dark:text-neutral-400">{text}</p>}
      </div>
    </div>
  );
}
 
function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-all duration-300 hover:scale-110 hover:shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#237a57] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:transform-none dark:focus-visible:ring-emerald-400 dark:focus-visible:ring-offset-neutral-900 ${
        checked ? "bg-[#237a57] hover:bg-[#1d6a4c] dark:bg-emerald-500 dark:hover:bg-emerald-400" : "bg-neutral-300 hover:bg-neutral-400 dark:bg-neutral-700 dark:hover:bg-neutral-600"
      }`}
    >
      <span
        className={`inline-block size-5 rounded-full bg-white shadow-md transition-transform duration-300 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}
 
/* ---------- main component ---------- */
 
export default function OwnerProfilePage({
  user = mockUser,
  restaurantCount = 2,
  memberSince = "March 2025",
  prefs = mockPrefs,
  onSaveProfile,
  onChangePassword,
  onSavePrefs,
  onSignOut,
}: Props) {
  /* personal details */
  const [profile, setProfile] = useState<OwnerProfile>(user);
  const [saved, setSaved] = useState<OwnerProfile>(user); // what the header card shows
  const [pFlow, setPFlow] = useState<Flow>(idle);
 
  const pErrors: Partial<Record<keyof OwnerProfile, string>> = {};
  if (profile.full_name.trim().length < 2) pErrors.full_name = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(profile.email)) pErrors.email = "Enter a valid email address.";
  if (profile.phone.replace(/\D/g, "").length < 10) pErrors.phone = "Enter a valid phone number.";
  const shownP = pFlow.submitted ? pErrors : {};
 
  const setField = (key: keyof OwnerProfile) => (e: { target: { value: string } }) => {
    clearNotice(setPFlow);
    setProfile((p) => ({ ...p, [key]: e.target.value }));
  };
 
  function saveProfile(e: FormEvent) {
    e.preventDefault();
    const clean: OwnerProfile = {
      full_name: profile.full_name.trim(),
      email: profile.email.trim(),
      phone: profile.phone.trim(),
    };
    runFlow(setPFlow, Object.keys(pErrors).length === 0, () => onSaveProfile?.(clean), () => setSaved(clean));
  }
 
  /* password */
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [wFlow, setWFlow] = useState<Flow>(idle);
 
  const rules = [
    { ok: pw.next.length >= 8, label: "At least 8 characters" },
    { ok: /[A-Za-z]/.test(pw.next) && /\d/.test(pw.next), label: "A letter and a number" },
    { ok: pw.next !== "" && pw.next === pw.confirm, label: "Both passwords match" },
  ];
 
  const wErrors: Partial<Record<keyof typeof pw, string>> = {};
  if (!pw.current) wErrors.current = "Enter your current password.";
  if (!rules[0].ok || !rules[1].ok) wErrors.next = "Use at least 8 characters, with a letter and a number.";
  else if (pw.next === pw.current) wErrors.next = "Choose a different password than your current one.";
  if (!rules[2].ok) wErrors.confirm = "The two passwords don’t match.";
  const shownW = wFlow.submitted ? wErrors : {};
 
  const setPwField = (key: keyof typeof pw) => (e: { target: { value: string } }) => {
    clearNotice(setWFlow);
    setPw((p) => ({ ...p, [key]: e.target.value }));
  };
  const users = UserData()
  function savePassword(e: FormEvent) {
    e.preventDefault();
    runFlow(
      setWFlow,
      Object.keys(wErrors).length === 0,
      () => onChangePassword?.(pw.current, pw.next),
      () => {
        setPw({ current: "", next: "", confirm: "" });
        setWFlow((f) => ({ ...f, submitted: false }));
      }
    );
  }
 
  /* notification preferences */
  const [prefState, setPrefState] = useState<NotificationPrefs>(prefs);
  const [nFlow, setNFlow] = useState<Flow>(idle);
 
  const togglePref = (key: keyof NotificationPrefs) => {
    clearNotice(setNFlow);
    setPrefState((p) => ({ ...p, [key]: !p[key] }));
  };
 
  /* sign out */
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    setSigningOut(true);
    try {
      await onSignOut?.();
    } finally {
      setSigningOut(false);
    }
  }
  const Inti = `${users?.first_name?.[0] ?? ""}${users?.last_name?.[0] ?? ""}`;
 
  return (
    <div className="min-h-screen w-full bg-[#f6f4ee] px-4 py-6 text-[#1b2b24] transition-colors sm:px-8 lg:px-10 dark:bg-neutral-950 dark:text-white">
      <div className={`w-full ${rise}`}>
        {/* Heading */}
        <header>
          <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">Profile</h1>
          <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            Manage your personal details, password and how we keep you in the loop.
          </p>
        </header>

        {/* ---------- identity hero ---------- */}
        <section className={`${panel} mt-6`}>
          <div className="relative h-32 overflow-hidden bg-gradient-to-br from-[#2d8a63] via-[#1d6849] to-[#123d2c] sm:h-40 dark:from-emerald-800 dark:via-emerald-900 dark:to-neutral-900">
            <span
              aria-hidden
              className="absolute inset-0 opacity-60 transition-opacity duration-500 group-hover:opacity-90"
              style={{
                backgroundImage: "radial-gradient(rgba(255,255,255,.16) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <span aria-hidden className="absolute -right-16 -top-20 size-64 rounded-full bg-[#f2a900]/25 blur-3xl transition-transform duration-700 group-hover:-translate-x-10 group-hover:translate-y-4 motion-reduce:transition-none dark:bg-amber-400/10" />
            <span aria-hidden className="absolute -bottom-24 left-1/4 size-56 rounded-full bg-white/10 blur-3xl transition-transform duration-700 group-hover:translate-x-16 motion-reduce:transition-none" />
          </div>

          <div className="flex flex-col gap-6 px-5 pb-6 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end">
              <div
                aria-hidden
                className="grid size-24 shrink-0 cursor-default place-items-center rounded-3xl bg-gradient-to-br from-[#b07a2c] to-[#8a5a1f] text-[30px] font-bold text-white shadow-lg ring-4 ring-white transition-all duration-300 hover:rotate-3 hover:scale-105 hover:shadow-xl hover:ring-8 hover:ring-[#e3f1ea] motion-reduce:transition-none motion-reduce:hover:transform-none sm:size-28 sm:text-[34px] dark:ring-neutral-900 dark:hover:ring-emerald-400/20"
              >
                {Inti}
              </div>
              <div className="min-w-0 pb-1">
                <h2 className="truncate text-[22px] font-bold tracking-tight sm:text-[26px]">{`${users?.first_name} ${users?.last_name} `}</h2>
                <p className="mt-0.5 truncate text-[13px] text-neutral-500 dark:text-neutral-400">{users?.email}</p>
                <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#e3f1ea] px-3 py-1.5 text-[12px] font-semibold text-[#237a57] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d3e9dd] hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:bg-emerald-400/10 dark:text-emerald-400 dark:hover:bg-emerald-400/20">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#237a57] opacity-75 motion-reduce:animate-none dark:bg-emerald-400" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-[#237a57] dark:bg-emerald-400" />
                  </span>
                  {users?.role}
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:w-auto lg:min-w-[360px]">
              <div className="flex cursor-default items-center gap-3 rounded-2xl border border-neutral-200/80 bg-[#faf8f4] px-4 py-3 transition-all duration-300 hover:-translate-y-1 hover:border-[#237a57]/40 hover:bg-white hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-emerald-400/40 dark:hover:bg-neutral-900 dark:hover:shadow-none">
                <span className="grid size-9 place-items-center rounded-xl bg-white text-[#237a57] shadow-sm transition-transform duration-300 group-hover:scale-100 dark:bg-neutral-900 dark:text-emerald-400">
                  <Store size={17} aria-hidden />
                </span>
                <div>
                  <dd className="font-mono text-[18px] font-semibold leading-none tabular-nums">{restaurantCount}</dd>
                  <dt className="mt-1 text-[12px] text-neutral-500 dark:text-neutral-400">Restaurants</dt>
                </div>
              </div>
              <div className="flex cursor-default items-center gap-3 rounded-2xl border border-neutral-200/80 bg-[#faf8f4] px-4 py-3 transition-all duration-300 hover:-translate-y-1 hover:border-[#237a57]/40 hover:bg-white hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-emerald-400/40 dark:hover:bg-neutral-900 dark:hover:shadow-none">
                <span className="grid size-9 place-items-center rounded-xl bg-white text-[#237a57] shadow-sm dark:bg-neutral-900 dark:text-emerald-400">
                  <CalendarDays size={17} aria-hidden />
                </span>
                <div>
                  <dd className="text-[14px] font-semibold leading-none">{memberSince}</dd>
                  <dt className="mt-1 text-[12px] text-neutral-500 dark:text-neutral-400">Member since</dt>
                </div>
              </div>
            </dl>
          </div>
        </section>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_340px] 2xl:grid-cols-[1fr_380px]">
          {/* ---------- main: forms ---------- */}
          <div className="min-w-0 space-y-6">
            {/* Personal details */}
            <form onSubmit={saveProfile} noValidate className={panel}>
              <div className={body}>
                <SectionHead icon={UserRound} title="Personal details" text="This is how your name and contact details appear to your team." />
                <div className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                  <Input
                    label="First name"
                    name="full_name"
                    className="sm:col-span-1"
                    autoComplete="name"
                    value={users?.first_name}
                    onChange={setField("full_name")}
                    error={shownP.full_name}
                  />
                  <Input
                    label="Last name"
                    name="full_name"
                    className="sm:col-span-1"
                    autoComplete="name"
                    value={users?.last_name}
                    onChange={setField("full_name")}
                    error={shownP.full_name}
                  />
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={users?.email}
                    onChange={setField("email")}
                    error={shownP.email}
                  />
                  <Input
                    label="Phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={users?.phone}
                    onChange={setField("phone")}
                    error={shownP.phone}
                  />
                </div>
                <div aria-live="polite">
                  {pFlow.done && <Notice kind="ok" title="Details saved" text="Your profile is up to date." />}
                  {pFlow.failed && <Notice kind="error" title="We couldn’t save your details" text="Check your connection and try again." />}
                </div>
              </div>
              <div className={footerBar}>
                <p className={footerHint}>Changes apply to your whole account.</p>
                <Button type="submit" disabled={pFlow.saving} className={`w-full sm:w-auto ${btnFx}`}>
                  {pFlow.saving ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </form>

            {/* Password */}
            <form onSubmit={savePassword} noValidate className={panel}>
              <div className={body}>
                <SectionHead icon={KeyRound} title="Change password" text="Choose a strong password you don’t use on other sites." />
                <div className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                  <Input
                    label="Current password"
                    name="current_password"
                    type="password"
                    className="sm:col-span-2"
                    autoComplete="current-password"
                    value={pw.current}
                    onChange={setPwField("current")}
                    error={shownW.current}
                  />
                  <Input
                    label="New password"
                    name="new_password"
                    type="password"
                    autoComplete="new-password"
                    value={pw.next}
                    onChange={setPwField("next")}
                    error={shownW.next}
                  />
                  <Input
                    label="Confirm new password"
                    name="confirm_password"
                    type="password"
                    autoComplete="new-password"
                    value={pw.confirm}
                    onChange={setPwField("confirm")}
                    error={shownW.confirm}
                  />
                </div>

                {/* strength meter + checklist */}
                <div className="mt-6 rounded-2xl bg-[#faf8f4] p-4 transition-colors duration-300 hover:bg-[#f1f7f3] dark:bg-neutral-950 dark:hover:bg-emerald-400/5">
                  <div className="flex gap-1.5" aria-hidden>
                    {rules.map((r, i) => (
                      <span
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                          i < rules.filter((x) => x.ok).length
                            ? "bg-[#237a57] dark:bg-emerald-400"
                            : "bg-neutral-200 dark:bg-neutral-800"
                        }`}
                      />
                    ))}
                  </div>
                  <ul className="mt-3 grid gap-2 text-[12px] sm:grid-cols-3">
                    {rules.map((r) => (
                      <li key={r.label} className={`flex items-center gap-2 transition-all duration-300 hover:translate-x-0.5 motion-reduce:hover:translate-x-0 ${r.ok ? "font-medium text-[#237a57] dark:text-emerald-400" : "text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200"}`}>
                        {r.ok ? <CheckCircle2 size={14} aria-hidden /> : <Circle size={14} aria-hidden />}
                        {r.label}
                      </li>
                    ))}
                  </ul>
                </div>

                <div aria-live="polite">
                  {wFlow.done && <Notice kind="ok" title="Password updated" text="Use your new password next time you sign in." />}
                  {wFlow.failed && (
                    <Notice kind="error" title="We couldn’t update your password" text="Check your current password and try again." />
                  )}
                </div>
              </div>
              <div className={footerBar}>
                <p className={footerHint}>Use at least 8 characters with a letter and a number.</p>
                <Button type="submit" disabled={wFlow.saving} className={`w-full sm:w-auto ${btnFx}`}>
                  {wFlow.saving ? "Updating…" : "Update password"}
                </Button>
              </div>
            </form>

            {/* Notifications */}
            <section className={panel}>
              <div className={body}>
                <SectionHead icon={Bell} title="Notifications" text="Pick which updates reach you." />
                <ul className="mt-5 divide-y divide-neutral-100 dark:divide-neutral-800">
                  {prefRows.map((row) => (
                    <li key={row.key} className="-mx-3 flex items-center justify-between gap-4 rounded-xl px-3 py-4 transition-all duration-200 hover:bg-[#f1f7f3] hover:shadow-sm dark:hover:bg-emerald-400/5">
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold">{row.label}</p>
                        <p className="mt-0.5 text-[12px] leading-relaxed text-neutral-500 dark:text-neutral-400">{row.hint}</p>
                      </div>
                      <Switch checked={prefState[row.key]} onChange={() => togglePref(row.key)} label={row.label} />
                    </li>
                  ))}
                </ul>
                <div aria-live="polite">
                  {nFlow.done && <Notice kind="ok" title="Preferences saved" />}
                  {nFlow.failed && <Notice kind="error" title="We couldn’t save your preferences" text="Try again in a moment." />}
                </div>
              </div>
              <div className={footerBar}>
                <p className={footerHint}>Turn a switch on or off, then save.</p>
                <Button
                  type="button"
                  disabled={nFlow.saving}
                  className={`w-full sm:w-auto ${btnFx}`}
                  onClick={() => runFlow(setNFlow, true, () => onSavePrefs?.(prefState))}
                >
                  {nFlow.saving ? "Saving…" : "Save preferences"}
                </Button>
              </div>
            </section>
          </div>

          {/* ---------- side: support + sign out ---------- */}
          <aside className="space-y-6 lg:sticky lg:top-6">
            <section className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#237a57] to-[#164d38] p-6 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:from-emerald-900 dark:to-neutral-900 dark:shadow-none dark:ring-1 dark:ring-emerald-400/10 dark:hover:ring-emerald-400/30">
              <span aria-hidden className="absolute -right-10 -top-12 size-40 rounded-full bg-white/10 blur-2xl transition-transform duration-700 group-hover:scale-150 motion-reduce:transition-none" />
              <span aria-hidden className="absolute -bottom-14 -left-8 size-36 rounded-full bg-[#f2a900]/25 blur-3xl transition-transform duration-700 group-hover:translate-x-10 motion-reduce:transition-none" />
              <div className="relative">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/15 backdrop-blur-sm transition-all duration-300 group-hover:rotate-12 group-hover:scale-110 group-hover:bg-white/25 motion-reduce:transition-none">
                  <LifeBuoy size={20} aria-hidden />
                </span>
                <h3 className="mt-4 text-[17px] font-semibold tracking-tight">Good food. Good neighbors.</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/80">Need a hand with your account? Our local support team is here.</p>
                <Button variant="light" href="/support" className={`mt-4 ${btnFx}`}>
                  Contact support ↗
                </Button>
              </div>
            </section>

            <section className={`${panel} p-5 hover:border-[#d4472f]/30 sm:p-6 dark:hover:border-[#ff8a73]/30`}>
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#fdeee6] text-[#d4472f] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#d4472f] group-hover:text-white motion-reduce:transition-none motion-reduce:group-hover:transform-none dark:bg-[#d4472f]/15 dark:text-[#ff8a73] dark:group-hover:bg-[#d4472f] dark:group-hover:text-white">
                  <LogOut size={19} aria-hidden />
                </span>
                <div>
                  <h2 className="text-[16px] font-semibold tracking-tight">Sign out</h2>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-neutral-500 dark:text-neutral-400">You’ll need to sign in again to manage your restaurants.</p>
                </div>
              </div>
              <Button type="button" variant="outline" disabled={signingOut} onClick={signOut} className={`mt-5 w-full ${btnFx}`}>
                <LogOut size={14} aria-hidden /> {signingOut ? "Signing out…" : "Sign out"}
              </Button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}