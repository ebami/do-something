import { describe, it, expect } from "vitest";
import {
  computeMasteryRoundScore,
  computeOrderScore,
  computeShortAnswerScore,
  computeScriptureMasteryTotal,
  computeScriptureMasteryLabel,
  aggregateCategoryMastery,
} from "@/lib/scoring";

/* ------------------------------------------------------------------ */
/*  computeMasteryRoundScore                                            */
/* ------------------------------------------------------------------ */

describe("computeMasteryRoundScore", () => {
  it("returns full points for perfect selection", () => {
    const score = computeMasteryRoundScore("verse-clue", 3, 3, 15);
    expect(score).toBe(15);
  });

  it("returns partial points for partial correct selections", () => {
    const score = computeMasteryRoundScore("verse-clue", 1, 3, 15);
    expect(score).toBe(5);
  });

  it("returns 0 when totalExpected is 0", () => {
    const score = computeMasteryRoundScore("match", 0, 0, 15);
    expect(score).toBe(0);
  });

  it("applies hint penalty", () => {
    const withoutPenalty = computeMasteryRoundScore("verse-clue", 3, 3, 15, 0);
    const withPenalty = computeMasteryRoundScore("verse-clue", 3, 3, 15, 5);
    expect(withPenalty).toBe(withoutPenalty - 5);
  });

  it("clamps to 0 when penalty exceeds raw score", () => {
    const score = computeMasteryRoundScore("verse-clue", 1, 3, 15, 100);
    expect(score).toBe(0);
  });
});

/* ------------------------------------------------------------------ */
/*  computeOrderScore                                                   */
/* ------------------------------------------------------------------ */

describe("computeOrderScore", () => {
  it("returns full points for exact order", () => {
    const score = computeOrderScore(
      ["a", "b", "c", "d"],
      ["a", "b", "c", "d"],
      20
    );
    expect(score).toBe(20);
  });

  it("returns 0 for completely wrong order", () => {
    const score = computeOrderScore(
      ["d", "c", "b", "a"],
      ["a", "b", "c", "d"],
      20
    );
    expect(score).toBe(0);
  });

  it("returns partial for partially correct order", () => {
    // a correct, b wrong, c wrong, d correct
    const score = computeOrderScore(
      ["a", "c", "b", "d"],
      ["a", "b", "c", "d"],
      20
    );
    // 2/4 correct = 0.5 * 20 = 10
    expect(score).toBe(10);
  });

  it("returns 0 when correctOrder is empty", () => {
    const score = computeOrderScore([], [], 20);
    expect(score).toBe(0);
  });

  it("applies hint penalty", () => {
    const score = computeOrderScore(
      ["a", "b", "c", "d"],
      ["a", "b", "c", "d"],
      20,
      5
    );
    expect(score).toBe(15);
  });
});

/* ------------------------------------------------------------------ */
/*  computeShortAnswerScore                                             */
/* ------------------------------------------------------------------ */

describe("computeShortAnswerScore", () => {
  it("returns full points when all keywords match", () => {
    const score = computeShortAnswerScore(
      "Service to the least of these is service to Christ",
      "service|least of these|Christ",
      15
    );
    expect(score).toBe(15);
  });

  it("returns partial points for partial keyword matches", () => {
    const score = computeShortAnswerScore(
      "We should serve Christ",
      "service|least of these|Christ",
      15
    );
    // Only "Christ" matches = 1/3 * 15 = 5
    expect(score).toBe(5);
  });

  it("returns 0 when no keywords match", () => {
    const score = computeShortAnswerScore(
      "Nothing relevant here",
      "service|least of these|Christ",
      15
    );
    expect(score).toBe(0);
  });

  it("is case-insensitive", () => {
    const score = computeShortAnswerScore(
      "SERVICE to the LEAST OF THESE is service to CHRIST",
      "service|least of these|Christ",
      15
    );
    expect(score).toBe(15);
  });

  it("returns 0 when expectedAnswer is empty", () => {
    const score = computeShortAnswerScore("Some text", "", 15);
    expect(score).toBe(0);
  });

  it("applies hint penalty", () => {
    const score = computeShortAnswerScore(
      "Service to the least of these is service to Christ",
      "service|least of these|Christ",
      15,
      5
    );
    expect(score).toBe(10);
  });
});

/* ------------------------------------------------------------------ */
/*  computeScriptureMasteryTotal                                        */
/* ------------------------------------------------------------------ */

describe("computeScriptureMasteryTotal", () => {
  it("sums round scores", () => {
    const total = computeScriptureMasteryTotal([10, 15, 20], 150);
    expect(total).toBe(45);
  });

  it("clamps to maxScore", () => {
    const total = computeScriptureMasteryTotal([100, 100, 100], 150);
    expect(total).toBe(150);
  });

  it("clamps to 0 for negative sum", () => {
    const total = computeScriptureMasteryTotal([-5, -10], 150);
    expect(total).toBe(0);
  });

  it("handles empty array", () => {
    const total = computeScriptureMasteryTotal([], 150);
    expect(total).toBe(0);
  });
});

/* ------------------------------------------------------------------ */
/*  computeScriptureMasteryLabel                                        */
/* ------------------------------------------------------------------ */

describe("computeScriptureMasteryLabel", () => {
  it("returns exemplary at 80%+", () => {
    expect(computeScriptureMasteryLabel(120, 150)).toBe("exemplary");
  });

  it("returns growing at 50-79%", () => {
    expect(computeScriptureMasteryLabel(75, 150)).toBe("growing");
  });

  it("returns beginning below 50%", () => {
    expect(computeScriptureMasteryLabel(30, 150)).toBe("beginning");
  });

  it("returns beginning when maxScore is 0", () => {
    expect(computeScriptureMasteryLabel(0, 0)).toBe("beginning");
  });

  it("returns exemplary at exactly 80%", () => {
    expect(computeScriptureMasteryLabel(80, 100)).toBe("exemplary");
  });

  it("returns growing at exactly 50%", () => {
    expect(computeScriptureMasteryLabel(50, 100)).toBe("growing");
  });
});

/* ------------------------------------------------------------------ */
/*  aggregateCategoryMastery                                            */
/* ------------------------------------------------------------------ */

describe("aggregateCategoryMastery", () => {
  it("aggregates scores by category", () => {
    const result = aggregateCategoryMastery(
      ["witness", "readiness", "witness"],
      [10, 15, 5],
      [15, 15, 15]
    );
    expect(result).toEqual({
      witness: { earned: 15, possible: 30, percentage: 50 },
      readiness: { earned: 15, possible: 15, percentage: 100 },
    });
  });

  it("handles single category", () => {
    const result = aggregateCategoryMastery(
      ["church", "church"],
      [10, 10],
      [15, 15]
    );
    expect(result).toEqual({
      church: { earned: 20, possible: 30, percentage: 67 },
    });
  });

  it("handles empty arrays", () => {
    const result = aggregateCategoryMastery([], [], []);
    expect(result).toEqual({});
  });

  it("returns 0% when possible is 0", () => {
    const result = aggregateCategoryMastery(["test"], [0], [0]);
    expect(result).toEqual({
      test: { earned: 0, possible: 0, percentage: 0 },
    });
  });
});
