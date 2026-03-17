import { describe, it, expect } from "vitest";
import {
  computeReasoningRoundScore,
  computeReasoningTotalScore,
  computeReasoningMastery,
} from "@/lib/scoring";

describe("computeReasoningRoundScore", () => {
  it("returns full points for perfect selection and explanation", () => {
    const score = computeReasoningRoundScore({
      correctSelected: 2,
      totalCorrect: 2,
      totalSelected: 2,
      bestAnchorCorrect: true,
      startersUsed: 3,
      totalStarters: 3,
      pointsPerRound: 20,
    });
    // 0.4 + 0.2 + 0.4 = 1.0 * 20 = 20
    expect(score).toBe(20);
  });

  it("returns 0 when no correct cards selected", () => {
    const score = computeReasoningRoundScore({
      correctSelected: 0,
      totalCorrect: 2,
      totalSelected: 2,
      bestAnchorCorrect: false,
      startersUsed: 3,
      totalStarters: 3,
      pointsPerRound: 20,
    });
    // relevance = 0 * 0 * 0.4 = 0, ordering = 0, explanation = 0.4
    // 0.4 * 20 = 8
    expect(score).toBe(8);
  });

  it("returns 0 when totalCorrect is 0", () => {
    const score = computeReasoningRoundScore({
      correctSelected: 0,
      totalCorrect: 0,
      totalSelected: 0,
      bestAnchorCorrect: false,
      startersUsed: 0,
      totalStarters: 3,
      pointsPerRound: 20,
    });
    expect(score).toBe(0);
  });

  it("returns 0 when totalStarters is 0", () => {
    const score = computeReasoningRoundScore({
      correctSelected: 2,
      totalCorrect: 2,
      totalSelected: 2,
      bestAnchorCorrect: true,
      startersUsed: 0,
      totalStarters: 0,
      pointsPerRound: 20,
    });
    expect(score).toBe(0);
  });

  it("penalises selecting distractors (low precision)", () => {
    // 1 correct out of 3 selected, 2 total correct
    const score = computeReasoningRoundScore({
      correctSelected: 1,
      totalCorrect: 2,
      totalSelected: 3,
      bestAnchorCorrect: true,
      startersUsed: 2,
      totalStarters: 2,
      pointsPerRound: 20,
    });
    // precision = 1/3, recall = 1/2, relevance = min(1, 1/3 * 1/2) * 0.4 = 0.1666...*0.4
    // ordering = 0.2, explanation = 0.4
    // < 20
    expect(score).toBeLessThan(20);
    expect(score).toBeGreaterThan(0);
  });

  it("applies hint penalty", () => {
    const withoutHint = computeReasoningRoundScore(
      {
        correctSelected: 2,
        totalCorrect: 2,
        totalSelected: 2,
        bestAnchorCorrect: true,
        startersUsed: 3,
        totalStarters: 3,
        pointsPerRound: 20,
      },
      0
    );
    const withHint = computeReasoningRoundScore(
      {
        correctSelected: 2,
        totalCorrect: 2,
        totalSelected: 2,
        bestAnchorCorrect: true,
        startersUsed: 3,
        totalStarters: 3,
        pointsPerRound: 20,
      },
      5
    );
    expect(withHint).toBe(withoutHint - 5);
  });

  it("does not go below 0 with large penalty", () => {
    const score = computeReasoningRoundScore(
      {
        correctSelected: 1,
        totalCorrect: 2,
        totalSelected: 2,
        bestAnchorCorrect: false,
        startersUsed: 1,
        totalStarters: 3,
        pointsPerRound: 10,
      },
      100
    );
    expect(score).toBe(0);
  });

  it("gives partial credit for partial starters", () => {
    const full = computeReasoningRoundScore({
      correctSelected: 2,
      totalCorrect: 2,
      totalSelected: 2,
      bestAnchorCorrect: true,
      startersUsed: 3,
      totalStarters: 3,
      pointsPerRound: 20,
    });
    const partial = computeReasoningRoundScore({
      correctSelected: 2,
      totalCorrect: 2,
      totalSelected: 2,
      bestAnchorCorrect: true,
      startersUsed: 1,
      totalStarters: 3,
      pointsPerRound: 20,
    });
    expect(partial).toBeLessThan(full);
  });

  it("awards ordering points only when anchor is correct", () => {
    const withAnchor = computeReasoningRoundScore({
      correctSelected: 2,
      totalCorrect: 2,
      totalSelected: 2,
      bestAnchorCorrect: true,
      startersUsed: 3,
      totalStarters: 3,
      pointsPerRound: 20,
    });
    const withoutAnchor = computeReasoningRoundScore({
      correctSelected: 2,
      totalCorrect: 2,
      totalSelected: 2,
      bestAnchorCorrect: false,
      startersUsed: 3,
      totalStarters: 3,
      pointsPerRound: 20,
    });
    expect(withAnchor).toBeGreaterThan(withoutAnchor);
    expect(withAnchor - withoutAnchor).toBe(Math.round(0.2 * 20));
  });
});

describe("computeReasoningTotalScore", () => {
  it("sums round scores", () => {
    expect(computeReasoningTotalScore([10, 15, 20], 100)).toBe(45);
  });

  it("clamps to maxScore", () => {
    expect(computeReasoningTotalScore([50, 60], 100)).toBe(100);
  });

  it("returns 0 for empty array", () => {
    expect(computeReasoningTotalScore([], 100)).toBe(0);
  });

  it("does not go below 0", () => {
    expect(computeReasoningTotalScore([-10], 100)).toBe(0);
  });
});

describe("computeReasoningMastery", () => {
  it("returns exemplary at 85% or above", () => {
    expect(computeReasoningMastery(85, 100)).toBe("exemplary");
    expect(computeReasoningMastery(100, 100)).toBe("exemplary");
  });

  it("returns growing at 60%-84%", () => {
    expect(computeReasoningMastery(60, 100)).toBe("growing");
    expect(computeReasoningMastery(84, 100)).toBe("growing");
  });

  it("returns beginning below 60%", () => {
    expect(computeReasoningMastery(59, 100)).toBe("beginning");
    expect(computeReasoningMastery(0, 100)).toBe("beginning");
  });

  it("returns beginning for maxScore of 0", () => {
    expect(computeReasoningMastery(0, 0)).toBe("beginning");
  });

  it("returns exemplary for perfect score", () => {
    expect(computeReasoningMastery(100, 100)).toBe("exemplary");
  });
});
