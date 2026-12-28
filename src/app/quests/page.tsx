"use client";

import { AppShell } from "@/components/app-shell";
import { Check, Clock3 } from "lucide-react";
import { useState } from "react";

export default function QuestsPage() {
  const [done, setDone] = useState<number[]>([1]);
  const quests = [
    { id: 1, title: "Complete React pattern exercise", time: "45 min", xp: 40, priority: "High" },
    { id: 2, title: "Review progress analytics chapter", time: "30 min", xp: 20, priority: "Medium" },
    { id: 3, title: "Plan next sprint priorities", time: "25 min", xp: 20, priority: "Medium" },
  ];
  return <AppShell><div><p className="text-sm text-[#858c9b]">{done.length} of {quests.length} completed</p><h1 className="mt-1 text-2xl font-bold">Daily quests</h1></div><div className="mt-6 space-y-3">{quests.map((quest) => { const complete = done.includes(quest.id); return <button key={quest.id} onClick={() => setDone((current) => complete ? current.filter((id) => id !== quest.id) : [...current, quest.id])} className={`flex w-full items-center gap-4 rounded-[18px] border p-4 text-left ${complete ? "border-white/[0.04] bg-white/[0.025]" : "border-white/[0.07] bg-[#11141c]"}`}><span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${complete ? "bg-[#f4ff8b] text-[#171920]" : "border border-white/[0.08] text-[#858c9b]"}`}>{complete ? <Check size={18} strokeWidth={3} /> : <Clock3 size={18} />}</span><span className="flex-1"><span className={`block text-sm font-semibold ${complete ? "text-[#777e8d] line-through" : ""}`}>{quest.title}</span><span className="mt-1 block text-xs text-[#7d8492]">{quest.time} · {quest.priority} priority</span></span><span className="rounded-lg bg-[#f4ff8b]/10 px-2.5 py-1 text-xs font-bold text-[#f4ff8b]">+{quest.xp} XP</span></button>; })}</div></AppShell>;
}
