import { describe, it, expect } from "vitest";
import { computeStars } from "@/lib/scoring";

describe("computeStars", () => {
  it("returns 3 stars for 0 hints", () => {
    expect(computeStars(0)).toBe(3);
  });

  it("returns 2 stars for 1 hint", () => {
    expect(computeStars(1)).toBe(2);
  });

  it("returns 2 stars for 2 hints", () => {
    expect(computeStars(2)).toBe(2);
  });

  it("returns 1 star for 3 hints", () => {
    expect(computeStars(3)).toBe(1);
  });

  it("returns 1 star for many hints", () => {
    expect(computeStars(10)).toBe(1);
  });
});
