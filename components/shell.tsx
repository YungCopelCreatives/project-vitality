"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePreferences } from "@/lib/hooks";
import { startReminderLoop } from "@/lib/reminders";
import { isNative, scheduleNativeReminders } from "@/lib/native";
import { BarChart3, BedDouble, BookOpen, ChevronsLeft, Dumbbell, HeartPulse, House, Ruler, Salad, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/util";
import { Logo } from "./logo";
import { useAuth } from "./auth";

const PRIMARY: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/training", label: "Training", icon: Dumbbell },
  { href: "/nutrition", label: "Nutrition", icon: Salad },
  { href: "/performance", label: "Performance", icon: HeartPulse },
  { href: "/profile", label: "Profile", icon: UserRound },
];

const SECONDARY: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/body", label: "Body", icon: Ruler },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/recovery", label: "Recovery", icon: BedDouble },
  { href: "/learn", label: "Learn", icon: BookOpen },
];

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { mode } = useAuth();
  const immersive = path.startsWith("/training/session");
  const { prefs } = usePreferences();
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  useEffect(() => (isNative() ? undefined : startReminderLoop(() => (prefsRef.current.id ? prefsRef.current : null))), []);
  const reminderKey = JSON.stringify([prefsRef.current.id, prefsRef.current.notifications, prefsRef.current.reminder_times]);
  useEffect(() => {
    if (isNative() && prefsRef.current.id) void scheduleNativeReminders(prefsRef.current);
  }, [reminderKey]);

  return (
    <div className="min-h-dvh lg:flex">
      {/* Desktop sidebar */}
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-bg-2/60 px-3 py-6 transition-all lg:flex", collapsed ? "w-[84px]" : "w-[248px]")}>
        <div className={cn("mb-8 flex items-center px-2", collapsed ? "justify-center" : "justify-between")}>
          <Link href="/" aria-label="Home">
            <Logo size={36} wordmark={!collapsed} />
          </Link>
        </div>
        <nav aria-label="Main" className="flex flex-1 flex-col gap-1">
          {[...PRIMARY, ...SECONDARY].map((it, k) => (
            <div key={it.href}>
              {k === PRIMARY.length && <div className="my-3 border-t border-line" />}
              <Link
                href={it.href}
                title={collapsed ? it.label : undefined}
                className={cn(
                  "flex h-12 items-center gap-3 rounded-2xl px-3.5 text-[15px] font-medium transition",
                  collapsed && "justify-center px-0",
                  isActive(path, it.href) ? "bg-blue text-white shadow-[0_8px_24px_-12px_rgba(57,117,255,.9)]" : "text-ink-2 hover:bg-white/5 hover:text-ink",
                )}
              >
                <it.icon size={20} strokeWidth={1.75} />
                {!collapsed && it.label}
              </Link>
            </div>
          ))}
        </nav>
        {!collapsed && mode === "device" && (
          <p className="mx-2 mb-3 rounded-2xl border border-line p-3 text-xs leading-relaxed text-ink-3">Device mode: your data is stored only in this browser.</p>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="flex h-11 items-center justify-center gap-2 rounded-2xl text-sm text-ink-3 hover:bg-white/5 hover:text-ink" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <ChevronsLeft size={18} className={cn("transition", collapsed && "rotate-180")} />
          {!collapsed && "Collapse"}
        </button>
      </aside>

      <main className={cn("mx-auto w-full max-w-[1180px] flex-1 px-5 pt-[env(safe-area-inset-top)] lg:px-10 lg:py-10", !immersive && "pb-32 lg:pb-10")}>{children}</main>

      {/* Mobile bottom nav */}
      {!immersive && (
        <nav aria-label="Main" className="glass pb-safe fixed inset-x-0 bottom-0 z-50 border-x-0 border-b-0 bg-[#0d0e11]/80 lg:hidden">
          <ul className="mx-auto flex max-w-lg justify-around px-2 pt-2">
            {PRIMARY.map((it) => {
              const on = isActive(path, it.href);
              return (
                <li key={it.href} className="flex-1">
                  <Link href={it.href} aria-current={on ? "page" : undefined} className="flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl">
                    <span className={cn("grid h-8 w-12 place-items-center rounded-full transition", on ? "bg-blue/15 text-blue-hi" : "text-ink-3")}>
                      <it.icon size={22} strokeWidth={on ? 2.1 : 1.75} />
                    </span>
                    <span className={cn("text-[11px] font-medium", on ? "text-ink" : "text-ink-3")}>{it.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

export const QUICK_LINKS = SECONDARY;
