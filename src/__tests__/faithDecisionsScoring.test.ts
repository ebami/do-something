import { describe, it, expect } from "vitest";
import {
  computeFaithDecisionsScore,
  computeFaithDecisionsMastery,
} from "@/lib/scoring";

describe("computeFaithDecisionsScore", () => {
  it("returns sum of positive deltas clamped to maxScore", () => {
    expect(computeFaithDecisionsScore([2, 2, 2, 2, 2], 20)).toBe(10);
  });

  it("returns 0 for all-zero deltas", () => {
    expect(computeFaithDecisionsScore([0, 0, 0], 20)).toBe(0);
  });

  it("clamps to maxScore when deltas exceed it", () => {
    expect(computeFaithDecisionsScore([10, 10, 10], 20)).toBe(20);
  });

  it("clamps to 0 when deltas are negative", () => {
    // This shouldn't normally happen in game, but function should be safe
    expect(computeFaithDecisionsScore([-5, -5], 20)).toBe(0);
  });

  it("returns 0 for empty deltas array", () => {
    expect(computeFaithDecisionsScore([], 20)).toBe(0);
  });

  it("handles mixed positive and zero deltas", () => {
    expect(computeFaithDecisionsScore([2, 0, 2, 1, 0], 20)).toBe(5);
  });
});

describe("computeFaithDecisionsMastery", () => {
  it("returns exemplary at 80% or above", () => {
    expect(computeFaithDecisionsMastery(16, 20)).toBe("exemplary");
    expect(computeFaithDecisionsMastery(20, 20)).toBe("exemplary");
  });

  it("returns growing at 50%-79%", () => {
    expect(computeFaithDecisionsMastery(10, 20)).toBe("growing");
    expect(computeFaithDecisionsMastery(15, 20)).toBe("growing");
  });

  it("returns beginning below 50%", () => {
    expect(computeFaithDecisionsMastery(9, 20)).toBe("beginning");
    expect(computeFaithDecisionsMastery(0, 20)).toBe("beginning");
  });

  it("returns beginning for maxScore of 0", () => {
    expect(computeFaithDecisionsMastery(0, 0)).toBe("beginning");
  });

  it("returns exemplary for perfect score", () => {
    expect(computeFaithDecisionsMastery(20, 20)).toBe("exemplary");
  });
});
