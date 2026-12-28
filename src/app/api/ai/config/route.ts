import { encryptSecret } from "@/lib/ai/secrets";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const configSchema = z.object({
  mode: z.enum(["rule", "free", "gemini", "local"]),
  geminiApiKey: z.string().min(20).max(500).optional(),
  localBaseUrl: z.string().url().max(500).optional(),
  localModel: z.string().min(1).max(200).optional(),
});

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await supabase.from("ai_configurations").select("mode,key_hint,local_base_url,local_model,updated_at").eq("user_id", user.id).maybeSingle();
  return NextResponse.json({
    mode: data?.mode ?? "rule",
    keyHint: data?.key_hint ?? null,
    localBaseUrl: data?.local_base_url ?? "",
    localModel: data?.local_model ?? "local-model",
    freeAvailable: Boolean(process.env.GEMINI_API_KEY),
  });
}

export async function POST(request: Request) {
  const parsed = configSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid AI configuration" }, { status: 400 });
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { mode, geminiApiKey, localBaseUrl, localModel } = parsed.data;
  const existing = await supabase.from("ai_configurations").select("encrypted_gemini_key").eq("user_id", user.id).maybeSingle();
  let encryptedKey = existing.data?.encrypted_gemini_key as string | null;

  if (mode === "gemini" && geminiApiKey) {
    try {
      encryptedKey = encryptSecret(geminiApiKey);
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : "Could not secure API key" }, { status: 500 });
    }
  }

  const hint = geminiApiKey ? `${geminiApiKey.slice(0, 4)}...${geminiApiKey.slice(-4)}` : undefined;
  const update: Record<string, unknown> = {
    user_id: user.id,
    mode,
    local_base_url: localBaseUrl ?? null,
    local_model: localModel ?? "local-model",
    updated_at: new Date().toISOString(),
  };
  if (geminiApiKey) {
    update.encrypted_gemini_key = encryptedKey;
    update.key_hint = hint;
  }

  const { error } = await supabase.from("ai_configurations").upsert(update);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase.from("ai_configurations").update({
    mode: "rule",
    encrypted_gemini_key: null,
    key_hint: null,
  }).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

