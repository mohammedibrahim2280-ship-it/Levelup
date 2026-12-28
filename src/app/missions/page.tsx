"use client";

import { AppShell } from "@/components/app-shell";
import { BookOpen, BriefcaseBusiness, Plus } from "lucide-react";
import Link from "next/link";

export default function MissionsPage() {
  const missions = [
    { title: "Master React Development", category: "Learning", progress: 64, days: "18 days", icon: BookOpen, color: "text-[#9ba4ff] bg-[#7e8cff]/15" },
    { title: "Launch Portfolio Website", category: "Career", progress: 38, days: "31 days", icon: BriefcaseBusiness, color: "text-[#68d7a5] bg-[#68d7a5]/15" },
  ];
  return <AppShell><div className="flex items-end justify-between"><div><p className="text-sm text-[#858c9b]">2 active missions</p><h1 className="mt-1 text-2xl font-bold">My missions</h1></div><Link href="/roadmap" className="flex h-11 items-center gap-2 rounded-xl bg-[#f4ff8b] px-4 text-sm font-bold text-[#171920]"><Plus size={17} />New mission</Link></div><div className="mt-6 grid gap-4 lg:grid-cols-2">{missions.map((mission) => { const Icon = mission.icon; return <div key={mission.title} className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5"><div className="flex items-start justify-between"><div className={`grid h-11 w-11 place-items-center rounded-xl ${mission.color}`}><Icon size={20} /></div><span className="rounded-full border border-white/[0.07] px-2.5 py-1 text-[10px] font-bold text-[#858c9b]">{mission.category}</span></div><h2 className="mt-5 text-lg font-bold">{mission.title}</h2><p className="mt-1 text-xs text-[#7d8492]">{mission.days} remaining</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-[#292d37]"><div className="h-full rounded-full bg-[#7e8cff]" style={{ width: `${mission.progress}%` }} /></div><div className="mt-2 flex justify-between text-xs text-[#858c9b]"><span>{mission.progress}% complete</span><span>View roadmap</span></div></div>; })}</div></AppShell>;
}
