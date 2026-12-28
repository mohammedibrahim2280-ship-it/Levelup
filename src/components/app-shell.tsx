"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  ChevronRight,
  Compass,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  Target,
  Zap,
  X,
} from "lucide-react";
import { useState } from "react";

const desktopNav = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "My Missions", href: "/missions", icon: Target },
  { name: "Daily Quests", href: "/quests", icon: Zap },
  { name: "Roadmaps", href: "/roadmap", icon: Compass },
  { name: "Recovery Center", href: "/recovery", icon: Sparkles },
  { name: "Achievements", href: "/achievements", icon: Award },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

const mobileNav = [
  { name: "Home", href: "/", icon: LayoutDashboard },
  { name: "Missions", href: "/missions", icon: Target },
  { name: "Quests", href: "/quests", icon: Zap },
  { name: "Progress", href: "/analytics", icon: BarChart3 },
  { name: "Profile", href: "/settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#090b10] text-[#f4f6fb]">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[248px] border-r border-white/[0.06] bg-[#0d1017] px-4 py-5 transition-transform md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-12 items-center justify-between px-2">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#f4ff8b] text-[#111318] shadow-[0_0_24px_rgba(244,255,139,0.12)]">
              <Zap size={19} fill="currentColor" />
            </div>
            <span className="text-[19px] font-bold tracking-tight">LevelUp</span>
          </Link>
          <button className="rounded-lg p-2 text-zinc-400 md:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="mt-7 space-y-1">
          {desktopNav.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`group flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition ${
                  active
                    ? "bg-[#1a1e27] text-white"
                    : "text-[#858b98] hover:bg-white/[0.035] hover:text-[#dfe3ec]"
                }`}
              >
                <Icon size={18} className={active ? "text-[#f4ff8b]" : "text-[#747b89]"} />
                <span>{item.name}</span>
                {active && <ChevronRight className="ml-auto text-[#606775]" size={15} />}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-5 left-4 right-4">
          <div className="rounded-2xl border border-white/[0.07] bg-[#12151d] p-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#7c86ff] to-[#9c67ff] text-xs font-bold">MA</div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Mohammed</p>
                <p className="mt-0.5 text-xs text-[#7d8492]">Level 12 · Explorer</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {open && <button className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={() => setOpen(false)} aria-label="Close overlay" />}

      <div className="md:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/[0.055] bg-[#090b10]/90 px-4 backdrop-blur-xl md:px-8">
          <button className="rounded-xl border border-white/[0.07] p-2.5 text-zinc-300 md:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={19} />
          </button>
          <div className="hidden items-center gap-2 text-sm text-[#737a88] md:flex">
            <BookOpen size={16} />
            <span>Today</span>
            <span className="text-[#343946]">/</span>
            <span className="text-[#cbd0da]">Today</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/[0.07] bg-[#10131a] text-[#9ba1ad] transition hover:text-white" aria-label="Notifications">
              <Bell size={18} />
              <span className="absolute right-[9px] top-[8px] h-1.5 w-1.5 rounded-full bg-[#f4ff8b]" />
            </button>
            <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#7c86ff] to-[#9c67ff] text-xs font-bold md:hidden">MA</div>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 pb-24 pt-6 md:px-8 md:pb-10 lg:px-10">{children}</main>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 grid h-[70px] grid-cols-5 border-t border-white/[0.07] bg-[#0d1017]/95 px-2 backdrop-blur-xl md:hidden">
        {mobileNav.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.name} href={item.href} className={`flex flex-col items-center justify-center gap-1 text-[10px] ${active ? "text-[#f4ff8b]" : "text-[#7d8492]"}`}>
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
