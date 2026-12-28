"use client";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { LoaderCircle, Zap } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the app.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          router.push("/");
          return;
        }
        setError("Account created. Check your email to confirm it before signing in.");
        return;
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      router.push("/");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not sign in");
    } finally {
      setLoading(false);
    }
  }

  async function signUp() {
    setMode("signup");
    setError("");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#090b10] px-4 text-white">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-[22px] border border-white/[0.07] bg-[#11141c] p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f4ff8b] text-[#111318]"><Zap size={19} fill="currentColor" /></span>
          <div><p className="text-xl font-bold">LevelUp</p><p className="text-xs text-[#858c9b]">{mode === "signin" ? "Sign in to continue" : "Create your free account"}</p></div>
        </div>
        {!isSupabaseConfigured() && (
          <div className="mt-5 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-3 py-3 text-xs leading-5 text-amber-100">
            Supabase setup is required for account creation and sign-in. Add <span className="font-mono">NEXT_PUBLIC_SUPABASE_URL</span> and <span className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</span> to <span className="font-mono">.env.local</span>, then restart the server.
          </div>
        )}
        <div className="mt-5 grid grid-cols-2 rounded-xl bg-[#171a23] p-1">
          <button type="button" onClick={() => { setMode("signin"); setError(""); }} className={`h-9 rounded-lg text-sm font-semibold transition ${mode === "signin" ? "bg-[#252a35] text-white" : "text-[#858c9b]"}`}>Sign in</button>
          <button type="button" onClick={signUp} className={`h-9 rounded-lg text-sm font-semibold transition ${mode === "signup" ? "bg-[#f4ff8b] text-[#171920]" : "text-[#858c9b]"}`}>Create account</button>
        </div>
        <label className="mt-6 block text-xs text-[#858c9b]">Email
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm text-white outline-none focus:border-[#f4ff8b]/50" />
        </label>
        <label className="mt-4 block text-xs text-[#858c9b]">Password
          <input type="password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm text-white outline-none focus:border-[#f4ff8b]/50" />
        </label>
        {error && <p className="mt-4 rounded-xl bg-white/[0.04] px-3 py-2 text-xs text-[#c7ccd6]">{error}</p>}
        <button disabled={loading} className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#f4ff8b] text-sm font-bold text-[#171920] disabled:opacity-60">
          {loading && <LoaderCircle className="mr-2 animate-spin" size={16} />}<span>{mode === "signin" ? "Sign in" : "Create account"}</span>
        </button>
      </form>
    </main>
  );
}
