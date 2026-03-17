import { describe, it, expect } from "vitest";
import { computeMazeStars } from "@/lib/scoring";

describe("computeMazeStars", () => {
  it("returns 3 stars for 0 mistakes and 0 teacher reveals", () => {
    expect(computeMazeStars(0, 0)).toBe(3);
  });

  it("returns 2 stars for mistakes but no teacher reveals", () => {
    expect(computeMazeStars(3, 0)).toBe(2);
  });

  it("returns 2 stars for 1 mistake and 0 reveals", () => {
    expect(computeMazeStars(1, 0)).toBe(2);
  });

  it("returns 1 star when teacher reveals are used", () => {
    expect(computeMazeStars(0, 1)).toBe(1);
  });

  it("returns 1 star when both mistakes and reveals are used", () => {
    expect(computeMazeStars(5, 2)).toBe(1);
  });
});
