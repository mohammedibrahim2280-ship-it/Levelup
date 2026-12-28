import { getConfiguredProvider } from "@/lib/ai/runtime";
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
  const { provider, mode } = await getConfiguredProvider();
  if (!provider) {
    return NextResponse.json({
      source: "rule-based",
      adjustments: ["Keep previously completed tasks unchanged", "Move missed tasks to the next available session", "Reduce optional low-priority work", "Reserve a buffer before the deadline"],
      summary: "Recovery plan generated locally from missed tasks and available time.",
      deadlinePreserved: true,
      notice: mode === "rule" ? "Rule-based recovery used because AI is disabled." : "Rule-based recovery used because the selected AI provider is unavailable.",
    });
  }
  try {
    return NextResponse.json({ ...(await provider.generateRecoveryPlan(parsed.data) as object), source: "ai" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI service unavailable";
    return NextResponse.json({
      source: "rule-based",
      adjustments: ["Keep previously completed tasks unchanged", "Move missed tasks to the next available session", "Reduce optional low-priority work", "Reserve a buffer before the deadline"],
      summary: "Recovery plan generated locally after the AI provider failed.",
      deadlinePreserved: true,
      notice: `${message} Rule-based recovery was used instead.`,
    });
  }
}
