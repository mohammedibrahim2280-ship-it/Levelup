"use client";

import { createClient } from "@/lib/supabase/client";
import { LoaderCircle, Zap } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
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
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (signUpError) throw signUpError;
      setError("Check your email to confirm your account.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#090b10] px-4 text-white">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-[22px] border border-white/[0.07] bg-[#11141c] p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f4ff8b] text-[#111318]"><Zap size={19} fill="currentColor" /></span>
          <div><p className="text-xl font-bold">LevelUp</p><p className="text-xs text-[#858c9b]">Sign in to continue</p></div>
        </div>
        <label className="mt-6 block text-xs text-[#858c9b]">Email
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm text-white outline-none focus:border-[#f4ff8b]/50" />
        </label>
        <label className="mt-4 block text-xs text-[#858c9b]">Password
          <input type="password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/[0.08] bg-[#171a23] px-4 text-sm text-white outline-none focus:border-[#f4ff8b]/50" />
        </label>
        {error && <p className="mt-4 rounded-xl bg-white/[0.04] px-3 py-2 text-xs text-[#c7ccd6]">{error}</p>}
        <button disabled={loading} className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#f4ff8b] text-sm font-bold text-[#171920] disabled:opacity-60">
          {loading && <LoaderCircle className="mr-2 animate-spin" size={16} />}Sign in
        </button>
        <button type="button" disabled={loading} onClick={signUp} className="mt-3 h-11 w-full rounded-xl border border-white/[0.08] text-sm text-[#adb3bf]">Create account</button>
      </form>
    </main>
  );
}
