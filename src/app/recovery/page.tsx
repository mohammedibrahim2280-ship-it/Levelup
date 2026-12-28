"use client";

import { AppShell } from "@/components/app-shell";
import { ArrowRight, Check, HeartPulse, RefreshCw, Sparkles, Undo2 } from "lucide-react";
import { useState } from "react";

const reasons = ["Health problems", "College or work", "Unexpected responsibilities", "Lack of motivation", "Distractions", "Poor time management", "Task was too difficult", "Insufficient time"];

export default function RecoveryPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [planned, setPlanned] = useState(false);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl">
        <div className="mb-6"><p className="text-sm text-[#858c9b]">Missed day support</p><h1 className="mt-1 text-2xl font-bold">Recovery center</h1></div>
        {!planned ? (
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5 md:p-6">
              <div className="flex items-start gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#ff9f68]/10 text-[#ffb27e]"><HeartPulse size={20} /></div><div><p className="text-lg font-bold">Why couldn&apos;t you complete yesterday&apos;s plan?</p><p className="mt-1 text-sm text-[#858c9b]">Choose what fits best. There&apos;s no penalty for an honest answer.</p></div></div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {reasons.map((reason) => <button key={reason} onClick={() => setSelected(reason)} className={`flex h-12 items-center rounded-xl border px-4 text-left text-sm transition ${selected === reason ? "border-[#f4ff8b]/40 bg-[#f4ff8b]/10 text-[#f4ff8b]" : "border-white/[0.07] bg-[#171a23] text-[#b3b8c4] hover:border-white/[0.14]"}`}>{selected === reason && <Check className="mr-2" size={16} />}{reason}</button>)}
              </div>
              <label className="mt-5 block text-sm font-semibold text-[#c7ccd6]">Anything else to add? <span className="font-normal text-[#737a88]">(optional)</span><textarea className="mt-2 min-h-24 w-full resize-none rounded-xl border border-white/[0.07] bg-[#171a23] px-4 py-3 text-sm outline-none focus:border-[#f4ff8b]/40" placeholder="A little context helps your coach make a realistic adjustment." /></label>
              <button disabled={!selected} onClick={() => setPlanned(true)} className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#f4ff8b] text-sm font-bold text-[#171920] disabled:cursor-not-allowed disabled:opacity-40">Build my recovery plan <ArrowRight className="ml-2" size={17} /></button>
            </div>
            <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5">
              <p className="text-sm font-bold">Yesterday&apos;s impact</p>
              <div className="mt-4 space-y-3">{[["2", "tasks missed"],["65", "minutes moved"],["1", "milestone at risk"]].map(([value, label]) => <div key={label} className="flex items-center justify-between rounded-xl bg-[#171a23] p-3"><span className="text-xs text-[#858c9b]">{label}</span><span className="text-lg font-bold">{value}</span></div>)}</div>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#11141c]">
            <div className="border-b border-white/[0.06] p-5"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#68d7a5]/15 text-[#68d7a5]"><Sparkles size={18} /></div><div><p className="font-bold">Your recovery plan is ready</p><p className="mt-1 text-xs text-[#858c9b]">Your original deadline can be preserved.</p></div></div></div>
            <div className="grid gap-5 p-5 lg:grid-cols-2">
              <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-[#858c9b]">What changed</p><div className="mt-3 space-y-2">{["Moved analytics review to tomorrow morning","Split the React exercise into two 25-minute sessions","Removed one low-priority practice quiz","Reserved Friday evening as a buffer"].map((item) => <div key={item} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#171a23] p-3 text-sm text-[#b3b8c4]"><RefreshCw size={15} className="text-[#9ba4ff]" />{item}</div>)}</div></div>
              <div className="rounded-2xl border border-[#f4ff8b]/10 bg-[#f4ff8b]/[0.03] p-5"><p className="text-xs font-bold uppercase tracking-[0.15em] text-[#858c9b]">Coach&apos;s reasoning</p><p className="mt-3 text-sm leading-6 text-[#b3b8c4]">Based on your available time and strong completion pattern, this adjustment keeps the workload below your usual 90-minute average. The deadline remains realistic.</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-[#292d37]"><div className="h-full w-[82%] rounded-full bg-[#68d7a5]" /></div><p className="mt-2 text-xs text-[#858c9b]">82% deadline confidence</p></div>
            </div>
            <div className="flex flex-col gap-3 border-t border-white/[0.06] p-5 sm:flex-row sm:justify-end"><button onClick={() => setPlanned(false)} className="flex h-11 items-center justify-center rounded-xl border border-white/[0.08] px-4 text-sm"><Undo2 className="mr-2" size={16} />Undo adjustment</button><button onClick={() => setPlanned(false)} className="h-11 rounded-xl bg-[#f4ff8b] px-5 text-sm font-bold text-[#171920]">Apply new plan</button></div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
