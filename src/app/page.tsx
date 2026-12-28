"use client";

import { AppShell } from "@/components/app-shell";
import { ArrowRight, BookOpen, BriefcaseBusiness, Check, ChevronRight, Clock3, Flame, Plus, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const initialTasks = [
  { id: 1, title: "Complete React pattern exercise", meta: "Coursework · 45 min", xp: 40, done: true },
  { id: 2, title: "Review progress analytics chapter", meta: "Study · 30 min", xp: 20, done: false },
  { id: 3, title: "Plan next sprint priorities", meta: "Career · 25 min", xp: 20, done: false },
];

export default function DashboardPage() {
  const [tasks, setTasks] = useState(initialTasks);
  const completed = tasks.filter((task) => task.done).length;
  const percentage = Math.round((completed / tasks.length) * 100);

  function toggleTask(id: number) {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <section className="flex items-end justify-between">
          <div>
            <p className="text-sm font-medium text-[#858c9b]">Good morning, Mohammed</p>
            <h1 className="mt-1 text-[28px] font-bold tracking-tight md:text-[32px]">Ready for today&apos;s quests?</h1>
          </div>
          <Link href="/roadmap" className="hidden h-11 items-center gap-2 rounded-xl bg-[#f4ff8b] px-4 text-sm font-bold text-[#15171b] sm:flex">
            <Plus size={17} /> New mission
          </Link>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
          <div className="relative overflow-hidden rounded-[22px] border border-white/[0.07] bg-[linear-gradient(135deg,#171a24_0%,#11141c_100%)] p-5 md:p-6">
            <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#727cff]/10 blur-3xl" />
            <div className="relative flex h-full flex-col justify-between gap-7">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8d94a4]">Player level</p>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-[42px] font-bold leading-none">12</span>
                    <span className="rounded-full border border-[#f4ff8b]/20 bg-[#f4ff8b]/10 px-2.5 py-1 text-xs font-bold text-[#f4ff8b]">Explorer</span>
                  </div>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-2xl border border-[#f4ff8b]/10 bg-[#f4ff8b]/10 text-[#f4ff8b]"><Trophy size={22} /></div>
              </div>
              <div>
                <div className="mb-2 flex justify-between text-xs"><span className="text-[#949baa]">2,840 XP</span><span className="text-[#747b89]">3,200 XP</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-[#252a35]"><div className="h-full w-[78%] rounded-full bg-[#f4ff8b]" /></div>
                <p className="mt-2 text-xs text-[#747b89]">360 XP until Level 13</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 xl:grid-cols-1">
            <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-4 xl:flex xl:items-center xl:justify-between">
              <p className="text-xs text-[#858c9b] xl:text-sm">Active streak</p>
              <div className="mt-2 flex items-center gap-2 text-2xl font-bold"><Flame className="hidden text-[#ff9f68] xl:block" size={20} fill="#ff9f68" />9 <span className="text-xs font-medium text-[#858c9b]">days</span></div>
            </div>
            <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-4 xl:flex xl:items-center xl:justify-between">
              <div><p className="text-xs text-[#858c9b] xl:text-sm">Today&apos;s progress</p><div className="mt-2 text-2xl font-bold">{percentage}%</div></div>
            </div>
            <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-4 xl:flex xl:items-center xl:justify-between">
              <div><p className="text-xs text-[#858c9b] xl:text-sm">XP earned</p><div className="mt-2 text-2xl font-bold">+320</div></div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5">
            <div className="flex items-center justify-between">
              <div><p className="text-lg font-bold">Today&apos;s quests</p><p className="mt-1 text-xs text-[#7d8492]">{completed} of {tasks.length} completed</p></div>
              <Link href="/quests" className="text-xs font-semibold text-[#aeb4c1] hover:text-white">View all</Link>
            </div>
            <div className="mt-4 space-y-2">
              {tasks.map((task) => (
                <button key={task.id} onClick={() => toggleTask(task.id)} className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${task.done ? "border-white/[0.045] bg-white/[0.025]" : "border-white/[0.07] bg-[#171a23] hover:border-white/[0.12]"}`}>
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${task.done ? "bg-[#f4ff8b] text-[#171920]" : "border border-white/[0.09] text-[#7d8492]"}`}>{task.done ? <Check size={17} strokeWidth={3} /> : <Clock3 size={16} />}</span>
                  <span className="min-w-0 flex-1"><span className={`block truncate text-sm font-semibold ${task.done ? "text-[#777e8d] line-through" : "text-[#edf0f7]"}`}>{task.title}</span><span className="mt-1 block text-xs text-[#737a88]">{task.meta}</span></span>
                  <span className="rounded-lg bg-[#f4ff8b]/10 px-2 py-1 text-xs font-bold text-[#f4ff8b]">+{task.xp} XP</span>
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#11141c]">
            <div className="border-b border-white/[0.06] p-5"><p className="text-lg font-bold">Active missions</p></div>
            <div className="p-4">
              <div className="rounded-2xl border border-white/[0.06] bg-[#171a23] p-4">
                <div className="flex items-start justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#7e8cff]/15 text-[#9ba4ff]"><BookOpen size={19} /></div><span className="rounded-full bg-[#f4ff8b]/10 px-2.5 py-1 text-[10px] font-bold text-[#f4ff8b]">ON TRACK</span></div>
                <p className="mt-4 font-semibold">Master React Development</p><p className="mt-1 text-xs text-[#7d8492]">18 days remaining</p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#292d37]"><div className="h-full w-[64%] rounded-full bg-[#7e8cff]" /></div>
                <div className="mt-2 flex justify-between text-xs"><span className="text-[#7d8492]">64% complete</span><span className="text-[#aeb4c1]">12 / 19 tasks</span></div>
              </div>
              <Link href="/missions" className="mt-3 flex h-10 items-center justify-center gap-1 text-xs font-semibold text-[#939aa8] hover:text-white">Manage missions <ArrowRight size={14} /></Link>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[22px] border border-[#f4ff8b]/10 bg-[linear-gradient(135deg,rgba(244,255,139,0.07),rgba(244,255,139,0.025))] p-5">
            <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f4ff8b] text-[#171920]"><Sparkles size={18} /></div><div><p className="text-sm font-bold">AI daily recommendation</p><p className="mt-2 text-sm leading-6 text-[#a8aeba]">Your React review is 28% behind schedule. Finish the analytics chapter now, then keep today&apos;s remaining session light.</p><Link href="/recovery" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#f4ff8b]">Open recovery coach <ChevronRight size={14} /></Link></div></div>
          </div>
          <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5">
            <div className="flex items-center justify-between"><div><p className="text-sm font-bold">Next milestone</p><p className="mt-1 text-xs text-[#7d8492]">Complete 3 remaining quests</p></div><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#68d7a5]/10 text-[#68d7a5]"><BriefcaseBusiness size={18} /></div></div>
            <div className="mt-5 flex items-center gap-3"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#292d37]"><div className="h-full w-[72%] rounded-full bg-[#68d7a5]" /></div><span className="text-xs font-bold">72%</span></div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
