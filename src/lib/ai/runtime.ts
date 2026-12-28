import { createServerSupabaseClient } from "@/lib/supabase/server";
import { decryptSecret } from "./secrets";
import { GeminiProvider, LocalAIProvider, type AIProvider } from "./provider";

export async function getConfiguredProvider(): Promise<{ provider: AIProvider | null; mode: string }> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { provider: null, mode: "rule" };
  const { data } = await supabase.from("ai_configurations").select("mode,encrypted_gemini_key,local_base_url,local_model").eq("user_id", user.id).maybeSingle();
  const mode = data?.mode ?? "rule";

  if (mode === "free" && process.env.GEMINI_API_KEY) {
    return { provider: new GeminiProvider(process.env.GEMINI_API_KEY), mode };
  }
  if (mode === "gemini" && data?.encrypted_gemini_key) {
    try {
      return { provider: new GeminiProvider(decryptSecret(data.encrypted_gemini_key)), mode };
    } catch {
      return { provider: null, mode };
    }
  }
  if (mode === "local" && data?.local_base_url) {
    return { provider: new LocalAIProvider(data.local_base_url, data.local_model ?? "local-model"), mode };
  }
  return { provider: null, mode };
}
