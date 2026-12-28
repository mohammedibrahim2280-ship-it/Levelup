"use client";

import { AppShell } from "@/components/app-shell";
import { ArrowLeft, ArrowRight, CalendarDays, LoaderCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function RoadmapPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);
  const [title, setTitle] = useState("Master React Development");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Learning new skills");
  const [currentLevel, setCurrentLevel] = useState("Beginner");
  const [deadline, setDeadline] = useState("");
  const [dailyMinutes, setDailyMinutes] = useState(60);
  const [daysPerWeek, setDaysPerWeek] = useState(5);
  const [difficulty, setDifficulty] = useState("Balanced");
  const [commitments, setCommitments] = useState("");
  const [instructions, setInstructions] = useState("");
  const [error, setError] = useState("");

  function generate(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    fetch("/api/ai/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: description || `Build a realistic plan for ${title}`,
        category,
        currentLevel,
        targetOutcome: `Successfully achieve ${title}`,
        targetDeadline: deadline || new Date(Date.now() + 35 * 86400000).toISOString().slice(0, 10),
        dailyMinutes,
        daysPerWeek,
        commitments,
        difficulty,
        instructions,
      }),
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Roadmap generation failed");
        const supabase = createClient();
        const { data: auth } = await supabase.auth.getUser();
        if (auth.user) {
          const { data: goal } = await supabase.from("goals").insert({
            user_id: auth.user.id,
            title,
            description,
            category,
            current_level: currentLevel,
            target_outcome: `Successfully achieve ${title}`,
            target_deadline: deadline || null,
          }).select("id").single();
          if (goal) {
            await supabase.from("roadmaps").insert({
              goal_id: goal.id,
              roadmap_data: result,
              ai_generated: true,
            });
          }
        }
        setCreated(true);
      })
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Roadmap generation failed"))
      .finally(() => {
      setLoading(false);
      });
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center gap-3">
          <Link href="/" className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.07] text-[#8d94a2]"><ArrowLeft size={18} /></Link>
          <div><p className="text-xs text-[#7d8492]">Mission setup</p><h1 className="mt-1 text-2xl font-bold">Create a new roadmap</h1></div>
        </div>

        {created ? (
          <div className="overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#11141c]">
            <div className="border-b border-white/[0.06] p-5">
              <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f4ff8b] text-[#171920]"><Sparkles size={18} /></div><div><p className="text-lg font-bold">Roadmap generated</p><p className="text-xs text-[#858c9b]">AI draft · ready for review</p></div></div>
            </div>
            <div className="grid gap-5 p-5 lg:grid-cols-[0.7fr_1.3fr]">
              <div className="space-y-3">
                {[
                  ["Foundation", "Week 1", "3 milestones"],
                  ["Core patterns", "Week 2", "5 milestones"],
                  ["Project build", "Weeks 3-4", "4 milestones"],
                  ["Review & polish", "Week 5", "Buffer week"],
                ].map(([name, time, detail], index) => (
                  <div key={name} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#171a23] p-3">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#7e8cff]/15 text-xs font-bold text-[#9ba4ff]">{index + 1}</span>
                    <div className="flex-1"><p className="text-sm font-semibold">{name}</p><p className="mt-1 text-xs text-[#7d8492]">{detail}</p></div>
                    <span className="text-xs text-[#8d94a2]">{time}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-[#171a23] p-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#858c9b]">Starting assessment</p>
                <p className="mt-3 text-sm leading-6 text-[#b3b8c4]">The plan balances 60–90 minute sessions with revision and buffer time. Two missed days can be absorbed without changing the 35-day deadline.</p>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {[["35", "days"], ["14", "hours/week"], ["12", "milestones"]].map(([value, label]) => <div key={label} className="rounded-xl bg-black/15 p-3 text-center"><p className="text-xl font-bold">{value}</p><p className="mt-1 text-xs text-[#7d8492]">{label}</p></div>)}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 border-t border-white/[0.06] p-5 sm:flex-row sm:justify-end">
              <button onClick={() => setCreated(false)} className="h-11 rounded-xl border border-white/[0.08] px-4 text-sm font-semibold text-[#adb3bf]">Edit inputs</button>
              <Link href="/missions" className="flex h-11 items-center justify-center rounded-xl bg-[#f4ff8b] px-5 text-sm font-bold text-[#171920]">Activate mission <ArrowRight className="ml-2" size={16} /></Link>
            </div>
          </div>
        ) : (
          <form onSubmit={generate} className="overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#11141c]">
            <div className="flex border-b border-white/[0.06] px-5">
              {[1, 2, 3].map((number) => <button type="button" key={number} onClick={() => setStep(number)} className={`relative h-14 px-4 text-sm ${step === number ? "font-bold text-[#f4ff8b]" : "text-[#7d8492]"}`}>Step {number}{step === number && <span className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[#f4ff8b]" />}</button>)}
            </div>
            <div className="p-5 md:p-6">
              {error && <p className="mb-4 rounded-xl border border-red-400/20 bg-red-400/[0.05] px-4 py-3 text-sm text-red-300">{error}</p>}
              {step === 1 && <div className="grid gap-5 md:grid-cols-2">
                <label className="md:col-span-2 text-sm font-semibold">Goal title<input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm outline-none focus:border-[#f4ff8b]/50" /></label>
                <label className="md:col-span-2 text-sm font-semibold">Description<textarea required value={description} onChange={(event) => setDescription(event.target.value)} className="mt-2 min-h-24 w-full resize-none rounded-xl border border-white/[0.08] bg-[#171a23] px-4 py-3 text-sm outline-none focus:border-[#f4ff8b]/50" placeholder="What success looks like..." /></label>
                <label className="text-sm font-semibold">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm outline-none"><option>Learning new skills</option><option>Career</option><option>Health</option><option>Business</option></select></label>
                <label className="text-sm font-semibold">Current level<select value={currentLevel} onChange={(event) => setCurrentLevel(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm outline-none"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
              </div>}
              {step === 2 && <div className="grid gap-5 md:grid-cols-2">
                <label className="text-sm font-semibold">Target deadline<span className="mt-2 flex h-12 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#171a23] px-4"><CalendarDays size={16} /><input type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></span></label>
                <label className="text-sm font-semibold">Available time per day<select value={dailyMinutes} onChange={(event) => setDailyMinutes(Number(event.target.value))} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm outline-none"><option value={60}>60 minutes</option><option value={90}>90 minutes</option><option value={120}>120 minutes</option></select></label>
                <label className="text-sm font-semibold">Days per week<select value={daysPerWeek} onChange={(event) => setDaysPerWeek(Number(event.target.value))} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm outline-none"><option value={5}>5 days</option><option value={6}>6 days</option><option value={7}>7 days</option></select></label>
                <label className="text-sm font-semibold">Preferred difficulty<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm outline-none"><option>Balanced</option><option>Intensive</option><option>Gentle</option></select></label>
              </div>}
              {step === 3 && <div className="space-y-5">
                <label className="block text-sm font-semibold">Existing commitments<textarea value={commitments} onChange={(event) => setCommitments(event.target.value)} className="mt-2 min-h-20 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 py-3 text-sm outline-none" placeholder="Work, classes, family, travel..." /></label>
                <label className="block text-sm font-semibold">Additional instructions<textarea value={instructions} onChange={(event) => setInstructions(event.target.value)} className="mt-2 min-h-20 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 py-3 text-sm outline-none" placeholder="Specific resources, goals or constraints..." /></label>
              </div>}
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.06] p-5">
              <button type="button" disabled={step === 1} onClick={() => setStep(step - 1)} className="h-11 rounded-xl border border-white/[0.08] px-4 text-sm disabled:opacity-40">Back</button>
              {step < 3 ? <button type="button" onClick={() => setStep(step + 1)} className="flex h-11 items-center rounded-xl bg-[#f4ff8b] px-5 text-sm font-bold text-[#171920]">Continue <ArrowRight className="ml-2" size={16} /></button> :
                <button type="submit" disabled={loading} className="flex h-11 items-center rounded-xl bg-[#f4ff8b] px-5 text-sm font-bold text-[#171920] disabled:opacity-60">{loading ? <LoaderCircle className="mr-2 animate-spin" size={16} /> : <Sparkles className="mr-2" size={16} />}{loading ? "Generating..." : "Generate roadmap"}</button>}
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
