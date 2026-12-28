"use client";

import { AppShell } from "@/components/app-shell";
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function AnalyticsPage() {
  const data = [{ day: "Mon", xp: 140 }, { day: "Tue", xp: 220 }, { day: "Wed", xp: 180 }, { day: "Thu", xp: 280 }, { day: "Fri", xp: 230 }, { day: "Sat", xp: 320 }, { day: "Sun", xp: 260 }];
  return <AppShell><div><p className="text-sm text-[#858c9b]">Last 7 days</p><h1 className="mt-1 text-2xl font-bold">Progress analytics</h1></div><div className="mt-6 grid gap-4 sm:grid-cols-3">{[["84%", "Weekly consistency"],["14h 20m", "Time invested"],["1,630", "XP earned"]].map(([value,label]) => <div key={label} className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5"><p className="text-xs text-[#858c9b]">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div>)}</div><div className="mt-4 rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5"><p className="font-bold">XP activity</p><div className="mt-5 h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid stroke="#242832" vertical={false} /><XAxis dataKey="day" stroke="#777e8d" fontSize={12} tickLine={false} axisLine={false} /><YAxis stroke="#777e8d" fontSize={12} tickLine={false} axisLine={false} /><Tooltip contentStyle={{ background: "#171a23", border: "1px solid #292d37", borderRadius: 12 }} /><Bar dataKey="xp" fill="#f4ff8b" radius={[6,6,0,0]} /></BarChart></ResponsiveContainer></div></div></AppShell>;
}
