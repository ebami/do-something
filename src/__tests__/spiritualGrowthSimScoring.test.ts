import { describe, it, expect } from "vitest";
import {
  computeGrowthSimScore,
  computeGrowthSimMastery,
  interpretAttributeLevel,
} from "@/lib/scoring";

/* ------------------------------------------------------------------ */
/*  computeGrowthSimScore                                               */
/* ------------------------------------------------------------------ */

describe("computeGrowthSimScore", () => {
  it("returns mid-range score when no change from start values", () => {
    const startValues = { faith: 5, compassion: 5, readiness: 5 };
    const snapshots = [{ faith: 5, compassion: 5, readiness: 5 }];
    const score = computeGrowthSimScore(snapshots, startValues, 100);
    // No growth → normalized to 0.5 of maxScore
    expect(score).toBe(50);
  });

  it("returns higher score when attributes grow", () => {
    const startValues = { faith: 5, compassion: 5, readiness: 5 };
    const snapshots = [
      { faith: 5, compassion: 5, readiness: 5 },
      { faith: 8, compassion: 7, readiness: 6 },
    ];
    const score = computeGrowthSimScore(snapshots, startValues, 100);
    expect(score).toBeGreaterThan(50);
  });

  it("returns lower score when attributes decline", () => {
    const startValues = { faith: 5, compassion: 5, readiness: 5 };
    const snapshots = [
      { faith: 5, compassion: 5, readiness: 5 },
      { faith: 2, compassion: 3, readiness: 2 },
    ];
    const score = computeGrowthSimScore(snapshots, startValues, 100);
    expect(score).toBeLessThan(50);
  });

  it("returns 0 when no snapshots provided", () => {
    const startValues = { faith: 5, compassion: 5, readiness: 5 };
    const score = computeGrowthSimScore([], startValues, 100);
    expect(score).toBe(0);
  });

  it("clamps score to maxScore", () => {
    const startValues = { faith: 0 };
    const snapshots = [{ faith: 10 }];
    const score = computeGrowthSimScore(snapshots, startValues, 50);
    expect(score).toBeLessThanOrEqual(50);
    expect(score).toBeGreaterThanOrEqual(0);
  });

  it("clamps score to minimum of 0", () => {
    const startValues = { faith: 10, compassion: 10, readiness: 10 };
    const snapshots = [{ faith: 0, compassion: 0, readiness: 0 }];
    const score = computeGrowthSimScore(snapshots, startValues, 100);
    expect(score).toBeGreaterThanOrEqual(0);
  });
});

/* ------------------------------------------------------------------ */
/*  computeGrowthSimMastery                                             */
/* ------------------------------------------------------------------ */

describe("computeGrowthSimMastery", () => {
  it("returns exemplary for high scores", () => {
    expect(computeGrowthSimMastery(80, 100)).toBe("exemplary");
    expect(computeGrowthSimMastery(100, 100)).toBe("exemplary");
  });

  it("returns growing for mid-range scores", () => {
    expect(computeGrowthSimMastery(50, 100)).toBe("growing");
    expect(computeGrowthSimMastery(60, 100)).toBe("growing");
  });

  it("returns beginning for low scores", () => {
    expect(computeGrowthSimMastery(20, 100)).toBe("beginning");
    expect(computeGrowthSimMastery(0, 100)).toBe("beginning");
  });

  it("returns beginning when maxScore is 0", () => {
    expect(computeGrowthSimMastery(0, 0)).toBe("beginning");
  });
});

/* ------------------------------------------------------------------ */
/*  interpretAttributeLevel                                             */
/* ------------------------------------------------------------------ */

describe("interpretAttributeLevel", () => {
  it("returns strong when value is at or above 70%", () => {
    expect(interpretAttributeLevel(7, 10)).toBe("strong");
    expect(interpretAttributeLevel(10, 10)).toBe("strong");
  });

  it("returns steady for mid-range values", () => {
    expect(interpretAttributeLevel(5, 10)).toBe("steady");
    expect(interpretAttributeLevel(4, 10)).toBe("steady");
  });

  it("returns needs-attention for low values", () => {
    expect(interpretAttributeLevel(2, 10)).toBe("needs-attention");
    expect(interpretAttributeLevel(0, 10)).toBe("needs-attention");
  });

  it("returns needs-attention when max is 0", () => {
    expect(interpretAttributeLevel(0, 0)).toBe("needs-attention");
  });
});
