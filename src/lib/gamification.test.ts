import { describe, expect, it } from "vitest";
import { levelFromXp, xpRequiredForLevel, xpUntilNextLevel } from "./gamification";

describe("gamification", () => {
  it("starts at level one below 300 XP", () => {
    expect(levelFromXp(299)).toBe(1);
  });

  it("levels up at cumulative thresholds", () => {
    expect(levelFromXp(xpRequiredForLevel(2))).toBe(2);
    expect(levelFromXp(xpRequiredForLevel(5))).toBe(5);
  });

  it("calculates XP remaining to the next level", () => {
    expect(xpUntilNextLevel(250)).toBe(50);
  });
});
