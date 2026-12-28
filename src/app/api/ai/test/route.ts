import { getConfiguredProvider } from "@/lib/ai/runtime";
import { NextResponse } from "next/server";

export async function POST() {
  const { provider, mode } = await getConfiguredProvider();
  if (!provider) {
    return NextResponse.json({
      connected: false,
      mode,
      message: mode === "rule" ? "AI is disabled; rule-based features remain available" : "AI provider configuration is incomplete",
    });
  }
  const result = await provider.checkConnection();
  return NextResponse.json({ ...result, mode });
}
