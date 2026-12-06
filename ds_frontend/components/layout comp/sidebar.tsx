"use client";

// components/Sidebar.tsx  — slide-in drawer, opened from the Header
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import type { ReactNode } from "react";

import {
  ArrowUpRight,
  Bot,
  ClipboardList,
  CreditCard,
  Home,
  LayoutDashboard,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Truck,
  User,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from "lucide-react";
import { UserData } from "@/app/lib/Userdata";



type NavItem = { label: string; href: string; icon: ReactNode; badge?: string };

// shown at the top of the menu for every user
const home: NavItem = { label: "Home", href: "/", icon: <Home className="h-5 w-5" /> };

// AI assistant: shown for every user, right under Home
const chatbot: NavItem = { label: "AI Assistant", href: "/chatbot", icon: <Bot className="h-5 w-5" />, badge: "AI" };

const customer: NavItem[] = [
  home,
  chatbot,
  { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: "Restaurants", href: "/restaurantlist", icon: <Store className="h-5 w-5" /> },
  { label: "My Orders", href: "/dashboard/customer/orders", icon: <ShoppingBag className="h-5 w-5" /> },
  { label: "Cart", href: "/cart", icon: <ShoppingCart className="h-5 w-5" /> },
  { label: "Profile", href: "/dashboard/profile", icon: <User className="h-5 w-5" /> },
];

const delivery: NavItem[] = [
  home,
  chatbot,
  { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: "My Deliveries", href: "/dashboard/delivery/orders", icon: <Truck className="h-5 w-5" /> },
  { label: "Earnings", href: "/dashboard/delivery/earnings", icon: <Wallet className="h-5 w-5" /> },
  { label: "Profile", href: "/dashboard/delivery/profile", icon: <User className="h-5 w-5" /> },
];

const owner: NavItem[] = [
  home,
  chatbot,
  { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: "My Restaurants", href: "/dashboard/owner/Myrestaurant", icon: <Store className="h-5 w-5" /> },
  { label: "Orders", href: "/dashboard/owner/order", icon: <ClipboardList className="h-5 w-5" /> },
  { label: "Profile", href: "/dashboard/profile", icon: <User className="h-5 w-5" /> },
];

const admin: NavItem[] = [
  home,
  chatbot,
  { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: "Users", href: "/dashboard/admin/users", icon: <Users className="h-5 w-5" /> },
  { label: "Restaurants", href: "/dashboard/admin/restaurants", icon: <Store className="h-5 w-5" /> },
  { label: "Menu Items", href: "/dashboard/admin/menu-items", icon: <UtensilsCrossed className="h-5 w-5" /> },
  { label: "Orders", href: "/dashboard/admin/orders", icon: <ClipboardList className="h-5 w-5" /> },
  { label: "Payments", href: "/dashboard/admin/payments", icon: <CreditCard className="h-5 w-5" /> },
  { label: "Reviews", href: "/dashboard/admin/reviews", icon: <Star className="h-5 w-5" /> },
  { label: "Settings", href: "/dashboard/admin/settings", icon: <Settings className="h-5 w-5" /> },
];


type SidebarProps = {
  
  open: boolean;
  onClose: () => void;
};

function Sidebar({ open, onClose }: SidebarProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
 
  const user = UserData()
  const is_superuser = user?.is_superuser

   const navItems = is_superuser? admin
  :user?.role === "owner" ? owner
  : user?.role === "delivery" ? delivery
  : customer;
  

   

const activeHref = [...navItems] // copy, so the menu order isn't changed
  .filter((i) => pathname === i.href || pathname.startsWith(i.href + "/"))
  .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  // Esc to close, lock page scroll, and move focus into the drawer while it's open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

    return (
    <>
      <style>{`
        @keyframes sb-in{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
        .sb-in{animation:sb-in .35s cubic-bezier(.2,.7,.2,1) both}
        @media (prefers-reduced-motion:reduce){.sb-in{animation:none}}
      `}</style>

      {/* backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 dark:bg-black/60 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* drawer */}
      <aside
        id="app-sidebar"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
        className={`fixed inset-y-0 left-0 z-[70] flex w-72 max-w-[85vw] flex-col gap-2 overflow-y-auto border-r border-neutral-200 bg-white p-4 shadow-xl transition-[transform,visibility] duration-200 ease-out dark:border-neutral-800 dark:bg-neutral-950 ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <p className="px-2 py-3 text-[20px] font-bold tracking-tight text-[#297451] dark:text-emerald-400">
            Basil &amp; Block.
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-xl p-2 text-neutral-700 transition-all hover:rotate-90 hover:bg-black/5 active:scale-90 dark:text-neutral-300 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          {user?.role}
        </p>

        <nav aria-label="Dashboard" className="flex flex-col gap-1">
          {navItems.map((item, i) => {
            const on = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={on ? "page" : undefined}
                style={{ animationDelay: open ? `${i * 40}ms` : undefined }}
                className={`group relative flex min-h-12 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-all duration-200 hover:translate-x-1 active:scale-[0.98] ${open ? "sb-in" : ""} ${
                  on
                    ? "bg-[#fbe6e1] text-[#d4472f] before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-[#d4472f] dark:bg-[#d4472f]/15 dark:text-[#ff8a73] dark:before:bg-[#ff8a73]"
                    : "text-[#1b2b24] hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10"
                }`}
              >
                <span aria-hidden className="transition-transform duration-200 group-hover:scale-110">{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="relative rounded-full bg-[#237a57] px-2 py-0.5 text-[9px] font-bold tracking-wide text-white dark:bg-emerald-400 dark:text-neutral-950">
                    <span aria-hidden className="absolute inset-0 rounded-full bg-[#237a57] opacity-40 motion-safe:animate-ping dark:bg-emerald-400" />
                    <span className="relative">{item.badge}</span>
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl bg-[#e6f0ea] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:bg-emerald-400/10 dark:hover:shadow-none">
          <p className="text-[13px] font-bold text-neutral-900 dark:text-neutral-100">
            Good food. Good neighbors.
          </p>
          <p className="mt-2 text-[11px] text-neutral-600 dark:text-neutral-400">
            Need a hand? Our local support team is here.
          </p>
          <Link
            href="/support"
            onClick={onClose}
            className="group/s mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#297451] hover:underline dark:text-emerald-400"
          >
            Contact support <ArrowUpRight size={12} aria-hidden className="transition-transform group-hover/s:-translate-y-0.5 group-hover/s:translate-x-0.5" />
          </Link>
        </div>
      </aside>
    </>
  );
}
export default function Sidebarpage(props: SidebarProps) {
  return (
    <Suspense fallback={null}>
      <Sidebar {...props} />
    </Suspense>
  );
}