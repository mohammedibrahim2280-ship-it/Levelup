import { AppShell } from "@/components/app-shell";
import { Award, Flame, Footprints, Target, Trophy, Zap } from "lucide-react";

export default function AchievementsPage() {
  const achievements = [
    { name: "First Step", detail: "Complete your first task", icon: Footprints, unlocked: true },
    { name: "Week Warrior", detail: "Maintain a 7-day streak", icon: Flame, unlocked: true },
    { name: "Mission Ready", detail: "Complete 10 tasks", icon: Target, unlocked: true },
    { name: "XP Collector", detail: "Earn 5,000 lifetime XP", icon: Zap, unlocked: false },
    { name: "Momentum", detail: "Complete 5 tasks in one day", icon: Trophy, unlocked: false },
    { name: "High Achiever", detail: "Complete 50 missions", icon: Award, unlocked: false },
  ];
  return <AppShell><div><p className="text-sm text-[#858c9b]">3 of 6 unlocked</p><h1 className="mt-1 text-2xl font-bold">Achievements</h1></div><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{achievements.map((item) => { const Icon = item.icon; return <div key={item.name} className={`rounded-[22px] border p-5 ${item.unlocked ? "border-[#f4ff8b]/10 bg-[#11141c]" : "border-white/[0.05] bg-[#0d1016] opacity-55"}`}><div className={`grid h-12 w-12 place-items-center rounded-2xl ${item.unlocked ? "bg-[#f4ff8b] text-[#171920]" : "bg-[#252a35] text-[#858c9b]"}`}><Icon size={21} /></div><h2 className="mt-4 font-bold">{item.name}</h2><p className="mt-1 text-xs text-[#858c9b]">{item.detail}</p></div>; })}</div></AppShell>;
}
