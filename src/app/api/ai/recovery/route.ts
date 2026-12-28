import { GeminiProvider } from "@/lib/ai/provider";
import { NextResponse } from "next/server";
import { z } from "zod";

const recoverySchema = z.object({
  missedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reasonCategory: z.string().min(2).max(80),
  explanation: z.string().max(2000).optional(),
  pendingTasks: z.array(z.record(z.string(), z.unknown())).max(500),
  completedTasks: z.array(z.record(z.string(), z.unknown())).max(500),
  targetDeadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dailyMinutes: z.number().int().min(15).max(720),
  completionRate: z.number().min(0).max(1),
});

export async function POST(request: Request) {
  const parsed = recoverySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid recovery input" }, { status: 400 });
  try {
    const result = await new GeminiProvider().generateRecovery(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI service unavailable";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
