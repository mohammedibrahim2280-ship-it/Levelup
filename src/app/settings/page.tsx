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
  const [aiMode, setAiMode] = useState("rule");
  const [geminiKey, setGeminiKey] = useState("");
  const [keyHint, setKeyHint] = useState("");
  const [localUrl, setLocalUrl] = useState("");
  const [localModel, setLocalModel] = useState("local-model");
  const [freeAvailable, setFreeAvailable] = useState(false);
  const [aiStatus, setAiStatus] = useState("");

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
    fetch("/api/ai/config").then((response) => response.json()).then((config) => {
      setAiMode(config.mode ?? "rule");
      setKeyHint(config.keyHint ?? "");
      setLocalUrl(config.localBaseUrl ?? "");
      setLocalModel(config.localModel ?? "local-model");
      setFreeAvailable(Boolean(config.freeAvailable));
    });
  }, []);

  async function saveAiConfig() {
    setAiStatus("Saving...");
    const response = await fetch("/api/ai/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: aiMode,
        geminiApiKey: aiMode === "gemini" && geminiKey ? geminiKey : undefined,
        localBaseUrl: aiMode === "local" ? localUrl : undefined,
        localModel: aiMode === "local" ? localModel : undefined,
      }),
    });
    const result = await response.json();
    if (!response.ok) setAiStatus(result.error ?? "Could not save AI settings");
    else {
      setGeminiKey("");
      setAiStatus("AI settings saved.");
      const config = await fetch("/api/ai/config").then((item) => item.json());
      setKeyHint(config.keyHint ?? "");
    }
  }

  async function testAiConnection() {
    setAiStatus("Testing...");
    const response = await fetch("/api/ai/test", { method: "POST" });
    const result = await response.json();
    setAiStatus(result.message ?? (result.connected ? "Connected" : "Not connected"));
  }

  async function removeAiKey() {
    await fetch("/api/ai/config", { method: "DELETE" });
    setAiMode("rule");
    setGeminiKey("");
    setKeyHint("");
    setAiStatus("AI key removed.");
  }

  function exportData() {
    window.open("/api/account/export", "_blank", "noopener,noreferrer");
  }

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

  return (
    <AppShell>
      <div><p className="text-sm text-[#858c9b]">Account and preferences</p><h1 className="mt-1 text-2xl font-bold">Settings</h1></div>
      <div className="mt-6 max-w-3xl space-y-4">
        <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5">
          <p className="font-bold">Profile</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-[#858c9b]">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/[0.07] bg-[#171a23] px-3 text-sm text-white outline-none" /></label>
            <label className="text-xs text-[#858c9b]">Timezone<select value={timezone} onChange={(event) => setTimezone(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/[0.07] bg-[#171a23] px-3 text-sm text-white outline-none"><option value="Asia/Kolkata">Asia/Kolkata</option><option value="UTC">UTC</option></select></label>
          </div>
          <div className="mt-4 flex items-center gap-3"><button onClick={saveProfile} className="h-10 rounded-xl bg-[#f4ff8b] px-4 text-sm font-bold text-[#171920]">Save profile</button>{status && <span className="text-xs text-[#858c9b]">{status}</span>}</div>
        </div>

        <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5">
          <p className="font-bold">Notifications</p>
          {[[reminders,setReminders,"Daily mission reminders"],[weekly,setWeekly,"Weekly progress summaries"]].map(([value,setter,label]) => (
            <button key={String(label)} onClick={() => (setter as (value:boolean)=>void)(!(value as boolean))} className="mt-4 flex w-full items-center justify-between text-sm">
              <span>{String(label)}</span><span className={`relative h-6 w-11 rounded-full transition ${value ? "bg-[#f4ff8b]" : "bg-[#292d37]"}`}><span className={`absolute top-1 h-4 w-4 rounded-full transition ${value ? "left-6 bg-[#171920]" : "left-1 bg-[#858c9b]"}`} /></span>
            </button>
          ))}
        </div>

        <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5">
          <p className="font-bold">AI provider</p>
          <p className="mt-1 text-xs leading-5 text-[#858c9b]">Core features and recovery planning work without AI. AI usage is optional and can be changed at any time.</p>
          <label className="mt-4 block text-xs text-[#858c9b]">Provider
            <select value={aiMode} onChange={(event) => setAiMode(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/[0.07] bg-[#171a23] px-3 text-sm text-white outline-none">
              <option value="rule">Rule-based only (no AI)</option>
              <option value="free" disabled={!freeAvailable}>Free server AI{freeAvailable ? "" : " (not configured)"}</option>
              <option value="gemini">Google Gemini - bring your own key</option>
              <option value="local">Local compatible AI server</option>
            </select>
          </label>
          {aiMode === "gemini" && (
            <div className="mt-4 space-y-3">
              {keyHint && <p className="text-xs text-[#858c9b]">Saved key: <span className="font-mono text-[#c7ccd6]">{keyHint}</span></p>}
              <label className="block text-xs text-[#858c9b]">Gemini API key
                <input type="password" value={geminiKey} onChange={(event) => setGeminiKey(event.target.value)} placeholder={keyHint ? "Enter a replacement key" : "AIza..."} className="mt-2 h-11 w-full rounded-xl border border-white/[0.07] bg-[#171a23] px-3 text-sm text-white outline-none" />
              </label>
              {keyHint && <button type="button" onClick={removeAiKey} className="text-xs font-semibold text-red-300">Remove saved key</button>}
              <p className="text-xs leading-5 text-[#858c9b]">The key is encrypted on the server and is never included in frontend bundles.</p>
            </div>
          )}
          {aiMode === "local" && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs text-[#858c9b]">OpenAI-compatible base URL<input value={localUrl} onChange={(event) => setLocalUrl(event.target.value)} placeholder="http://localhost:11434" className="mt-2 h-11 w-full rounded-xl border border-white/[0.07] bg-[#171a23] px-3 text-sm text-white outline-none" /></label>
              <label className="text-xs text-[#858c9b]">Model name<input value={localModel} onChange={(event) => setLocalModel(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/[0.07] bg-[#171a23] px-3 text-sm text-white outline-none" /></label>
              <p className="sm:col-span-2 text-xs leading-5 text-[#858c9b]">Local AI requires compatible hardware and an OpenAI-compatible server, such as Ollama or LM Studio. It is not needed for core LevelUp features.</p>
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button onClick={saveAiConfig} className="h-10 rounded-xl bg-[#f4ff8b] px-4 text-sm font-bold text-[#171920]">Save AI settings</button>
            {aiMode !== "rule" && <button onClick={testAiConnection} className="h-10 rounded-xl border border-white/[0.08] px-4 text-sm text-[#c7ccd6]">Test connection</button>}
            {aiStatus && <span className="text-xs text-[#858c9b]">{aiStatus}</span>}
          </div>
        </div>

        <div className="rounded-[22px] border border-white/[0.07] bg-[#11141c] p-5">
          <p className="font-bold">Data and account</p>
          <p className="mt-1 text-xs text-[#858c9b]">Export your profile and private records as JSON.</p>
          <button onClick={exportData} className="mt-4 h-10 rounded-xl border border-white/[0.08] px-4 text-sm text-[#c7ccd6]">Export my data</button>
        </div>

        <button onClick={signOut} className="h-11 rounded-xl border border-red-400/20 px-4 text-sm text-red-300">Sign out</button>
      </div>
    </AppShell>
  );
}
