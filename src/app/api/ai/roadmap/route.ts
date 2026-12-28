import { getConfiguredProvider } from "@/lib/ai/runtime";
import { NextResponse } from "next/server";
import { z } from "zod";

const roadmapSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(3000),
  category: z.string().min(2).max(80),
  currentLevel: z.string().min(2).max(80),
  targetOutcome: z.string().min(3).max(1200),
  targetDeadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dailyMinutes: z.number().int().min(15).max(720),
  daysPerWeek: z.number().int().min(1).max(7),
  commitments: z.string().max(2000),
  difficulty: z.string().min(2).max(40),
  instructions: z.string().max(3000),
});

export async function POST(request: Request) {
  const parsed = roadmapSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid roadmap input" }, { status: 400 });
  const { provider, mode } = await getConfiguredProvider();
  if (!provider) {
    const { title, targetDeadline, dailyMinutes, daysPerWeek } = parsed.data;
    return NextResponse.json({
      source: "rule-based",
      title,
      summary: "A balanced plan generated locally from your available time and deadline.",
      milestones: [
        { name: "Foundation", sequence: 1, detail: "Build consistency with short, focused sessions." },
        { name: "Core practice", sequence: 2, detail: "Complete guided exercises and review weak areas." },
        { name: "Application", sequence: 3, detail: "Use the skill in a practical project." },
        { name: "Review", sequence: 4, detail: "Assess progress and reserve a final buffer." },
      ],
      schedule: { dailyMinutes, daysPerWeek, targetDeadline },
      notice: mode === "rule" ? "Rule-based roadmap used because AI is disabled." : "Rule-based roadmap used because the selected AI provider is unavailable.",
    });
  }
  try {
    return NextResponse.json({ ...(await provider.generateRoadmap(parsed.data) as object), source: "ai" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI service unavailable";
    return NextResponse.json({
      source: "rule-based",
      title: parsed.data.title,
      summary: "A balanced fallback roadmap generated locally.",
      schedule: { dailyMinutes: parsed.data.dailyMinutes, daysPerWeek: parsed.data.daysPerWeek, targetDeadline: parsed.data.targetDeadline },
      notice: `${message} Rule-based planning was used instead.`,
    }, { status: 200 });
  }
}
