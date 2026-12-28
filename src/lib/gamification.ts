export const XP_REWARD = {
  task: 20,
  difficultTask: 40,
  milestone: 150,
  weeklyObjective: 75,
  fullDay: 30,
  streak7: 100,
} as const;

export function xpRequiredForLevel(level: number): number {
  if (level < 1) return 0;
  return 100 * level * (level + 1) / 2;
}

export function levelFromXp(totalXp: number): number {
  let level = 1;
  while (xpRequiredForLevel(level + 1) <= totalXp) level++;
  return level;
}

export function xpUntilNextLevel(totalXp: number): number {
  const level = levelFromXp(totalXp);
  return xpRequiredForLevel(level + 1) - totalXp;
}
