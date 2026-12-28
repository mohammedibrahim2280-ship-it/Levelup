"use client";

import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();
  const [reminders, setReminders] = useState(true);
  const [weekly, setWeekly] = useState(true);
  const [fullName, setFullName] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: profile } = await supabase.from("profiles").select("full_name,timezone").eq("id", data.user.id).single();
      if (profile) {
        setFullName(profile.full_name ?? "");
        setTimezone(profile.timezone ?? "UTC");
      }
    });
  }, []);

  async function saveProfile() {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setStatus("Sign in to save profile settings.");
      return;
    }
    const { error } = await supabase.from("profiles").update({ full_name: fullName, timezone }).eq("id", data.user.id);
    setStatus(error ? error.message : "Profile saved.");
  }

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/auth/login");
  }

  return <AppShell><div><p className="text-sm text-[#858c9b]">Account and preferences</p><h1 className="mt-1 text-2xl font-bold">Settings</h1></div><div className="mt-6 max-w-3xl space-y-4"><div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5"><p className="font-bold">Profile</p><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-xs text-[#858c9b]">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/[0.07] bg-[#171a23] px-3 text-sm text-white outline-none" /></label><label className="text-xs text-[#858c9b]">Timezone<select value={timezone} onChange={(event) => setTimezone(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/[0.07] bg-[#171a23] px-3 text-sm text-white outline-none"><option value="Asia/Kolkata">Asia/Kolkata</option><option value="UTC">UTC</option></select></label></div><div className="mt-4 flex items-center gap-3"><button onClick={saveProfile} className="h-10 rounded-xl bg-[#f4ff8b] px-4 text-sm font-bold text-[#171920]">Save profile</button>{status && <span className="text-xs text-[#858c9b]">{status}</span>}</div></div><div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5"><p className="font-bold">Notifications</p>{[[reminders,setReminders,"Daily mission reminders"],[weekly,setWeekly,"Weekly progress summaries"]].map(([value,setter,label]) => <button key={String(label)} onClick={() => (setter as (value:boolean)=>void)(!(value as boolean))} className="mt-4 flex w-full items-center justify-between text-sm"><span>{String(label)}</span><span className={`relative h-6 w-11 rounded-full transition ${value ? "bg-[#f4ff8b]" : "bg-[#292d37]"}`}><span className={`absolute top-1 h-4 w-4 rounded-full transition ${value ? "left-6 bg-[#171920]" : "left-1 bg-[#858c9b]"}`} /></span></button>)}</div><button onClick={signOut} className="h-11 rounded-xl border border-red-400/20 px-4 text-sm text-red-300">Sign out</button></div></AppShell>;
}
