import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    account: { id: user.id, email: user.email, createdAt: user.created_at },
  };
  const simpleTables = [
    "profiles", "goals", "tasks", "daily_logs", "missed_day_reasons",
    "recovery_plans", "xp_transactions", "user_achievements",
    "streaks", "notifications",
  ] as const;
  for (const table of simpleTables) {
    const column = table === "profiles" ? "id" : "user_id";
    const { data: rows } = await supabase.from(table).select("*").eq(column, user.id);
    data[table] = rows ?? [];
  }
  const goals = data.goals as Array<{ id: string }> | undefined;
  const goalIds = goals?.map((goal) => goal.id) ?? [];
  if (goalIds.length) {
    const { data: roadmaps } = await supabase.from("roadmaps").select("*").in("goal_id", goalIds);
    const { data: milestones } = await supabase.from("milestones").select("*").in("goal_id", goalIds);
    data.roadmaps = roadmaps ?? [];
    data.milestones = milestones ?? [];
  } else {
    data.roadmaps = [];
    data.milestones = [];
  }

  const body = JSON.stringify(data, null, 2);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="levelup-export-${user.id}.json"`,
    },
  });
}
