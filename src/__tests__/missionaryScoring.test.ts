import { describe, it, expect } from "vitest";
import { computeMissionaryScore, computeMissionaryStars } from "@/lib/scoring";

describe("computeMissionaryScore", () => {
  it("returns max score when all missions completed with no hints", () => {
    expect(computeMissionaryScore(5, 5, 0, 120, 5)).toBe(120);
  });

  it("returns partial score for partial completion", () => {
    // 3/5 missions = 72, no hints
    expect(computeMissionaryScore(3, 5, 0, 120, 5)).toBe(72);
  });

  it("subtracts hint penalty from score", () => {
    // 5/5 missions = 120, 2 hints * 5 penalty = 10
    expect(computeMissionaryScore(5, 5, 2, 120, 5)).toBe(110);
  });

  it("never returns below 0", () => {
    expect(computeMissionaryScore(1, 5, 100, 120, 5)).toBe(0);
  });

  it("returns 0 for 0 total locations", () => {
    expect(computeMissionaryScore(0, 0, 0, 120, 5)).toBe(0);
  });

  it("returns 0 for 0 completions", () => {
    expect(computeMissionaryScore(0, 5, 0, 120, 5)).toBe(0);
  });
});

describe("computeMissionaryStars", () => {
  it("returns 3 stars for all missions completed with no hints", () => {
    expect(computeMissionaryStars(5, 5, 0)).toBe(3);
  });

  it("returns 2 stars for all missions completed with 1 hint", () => {
    expect(computeMissionaryStars(5, 5, 1)).toBe(2);
  });

  it("returns 2 stars for all missions completed with 2 hints", () => {
    expect(computeMissionaryStars(5, 5, 2)).toBe(2);
  });

  it("returns 1 star for all missions completed with 3+ hints", () => {
    expect(computeMissionaryStars(5, 5, 3)).toBe(1);
  });

  it("returns 1 star for partial completion even with 0 hints", () => {
    expect(computeMissionaryStars(3, 5, 0)).toBe(1);
  });

  it("returns 1 star for partial completion with hints", () => {
    expect(computeMissionaryStars(2, 5, 4)).toBe(1);
  });
});
