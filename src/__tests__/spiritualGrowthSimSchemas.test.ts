import { describe, it, expect } from "vitest";
import { SpiritualGrowthSimContentSchema } from "@/lib/schemas";

/* ------------------------------------------------------------------ */
/*  Valid sample spiritual growth sim content                           */
/* ------------------------------------------------------------------ */

function makeValidContent(overrides: Record<string, unknown> = {}) {
  return {
    id: "search-sr-081-spiritual-growth-sim",
    ageBand: "18+",
    gameType: "spiritual-growth-simulator",
    route: "/games/search-sr/spiritual-growth-sim/sr-081",
    title: "Walk Worthily",
    lessonTitle: "Feet / The Church Triumphant",
    scripture: ["Matthew 25:31-40", "James 2:15-18", "Revelation 21:7"],
    keyVerse: "He that overcometh shall inherit all things — Revelation 21:7",
    summary: "Daily choices shape spiritual growth.",
    scoring: { mode: "mastery", maxScore: 100, hintPenalty: 0 },
    attributes: [
      { id: "faith", label: "Faith", start: 5, min: 0, max: 10 },
      { id: "compassion", label: "Compassion", start: 5, min: 0, max: 10 },
      { id: "readiness", label: "Readiness", start: 5, min: 0, max: 10 },
    ],
    events: makeEvents(),
    debriefPrompts: [
      "Which priorities shaped your week?",
      "Where did comfort compete with obedience?",
      "What would you change?",
    ],
    ...overrides,
  };
}

function makeEvents() {
  return Array.from({ length: 8 }, (_, i) => ({
    id: `event-${i + 1}`,
    day: (i % 7) + 1,
    title: `Event ${i + 1}`,
    promptText: `Prompt for event ${i + 1}.`,
    verseRefs: ["Matthew 25:40"],
    options: [
      {
        id: `opt-${i + 1}-a`,
        label: "Positive choice",
        attributeEffects: { faith: 1, compassion: 1 },
        resultText: "Positive outcome.",
      },
      {
        id: `opt-${i + 1}-b`,
        label: "Negative choice",
        attributeEffects: { faith: -1 },
        resultText: "Negative outcome.",
      },
    ],
  }));
}

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe("SpiritualGrowthSimContentSchema", () => {
  it("accepts valid content", () => {
    const result = SpiritualGrowthSimContentSchema.safeParse(makeValidContent());
    expect(result.success).toBe(true);
  });

  it("rejects gameType other than spiritual-growth-simulator", () => {
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ gameType: "wrong-type" })
    );
    expect(result.success).toBe(false);
  });

  it("rejects empty attributes array", () => {
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ attributes: [] })
    );
    expect(result.success).toBe(false);
  });

  it("rejects too few events (< 7)", () => {
    const shortEvents = makeEvents().slice(0, 5);
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ events: shortEvents })
    );
    expect(result.success).toBe(false);
  });

  it("rejects too many events (> 12)", () => {
    const manyEvents = Array.from({ length: 15 }, (_, i) => ({
      id: `event-${i + 1}`,
      day: (i % 7) + 1,
      title: `Event ${i + 1}`,
      promptText: `Prompt for event ${i + 1}.`,
      verseRefs: ["Matthew 25:40"],
      options: [
        {
          id: `opt-${i + 1}-a`,
          label: "Choice A",
          attributeEffects: { faith: 1 },
          resultText: "A result.",
        },
        {
          id: `opt-${i + 1}-b`,
          label: "Choice B",
          attributeEffects: { faith: -1 },
          resultText: "B result.",
        },
      ],
    }));
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ events: manyEvents })
    );
    expect(result.success).toBe(false);
  });

  it("rejects empty debriefPrompts", () => {
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ debriefPrompts: [] })
    );
    expect(result.success).toBe(false);
  });

  it("rejects attributeEffects referencing nonexistent attribute ids", () => {
    const events = makeEvents();
    (events[0].options[0] as Record<string, unknown>).attributeEffects = { nonexistent: 2 };
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ events })
    );
    expect(result.success).toBe(false);
  });

  it("rejects attribute where start is outside min/max range", () => {
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({
        attributes: [
          { id: "faith", label: "Faith", start: 15, min: 0, max: 10 },
        ],
      })
    );
    expect(result.success).toBe(false);
  });

  it("rejects attribute where min > max", () => {
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({
        attributes: [
          { id: "faith", label: "Faith", start: 5, min: 10, max: 5 },
        ],
      })
    );
    expect(result.success).toBe(false);
  });

  it("rejects duplicate event ids", () => {
    const events = makeEvents();
    events[1].id = events[0].id; // duplicate
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ events })
    );
    expect(result.success).toBe(false);
  });

  it("rejects events with fewer than 2 options", () => {
    const events = makeEvents();
    events[0].options = [events[0].options[0]]; // only 1 option
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ events })
    );
    expect(result.success).toBe(false);
  });

  it("rejects event with empty verseRefs", () => {
    const events = makeEvents();
    events[0].verseRefs = [];
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ events })
    );
    expect(result.success).toBe(false);
  });

  it("rejects missing scripture array", () => {
    const result = SpiritualGrowthSimContentSchema.safeParse(
      makeValidContent({ scripture: [] })
    );
    expect(result.success).toBe(false);
  });
});
