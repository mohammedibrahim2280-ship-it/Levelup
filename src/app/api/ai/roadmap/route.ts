import { GeminiProvider } from "@/lib/ai/provider";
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
  try {
    const result = await new GeminiProvider().generateRoadmap(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI service unavailable";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
