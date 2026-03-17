import { describe, it, expect } from "vitest";
import { ScriptureMasteryContentSchema } from "@/lib/schemas";

/* ------------------------------------------------------------------ */
/*  Valid sample scripture mastery content                              */
/* ------------------------------------------------------------------ */

function makeValidContent(overrides: Record<string, unknown> = {}) {
  return {
    id: "search-sr-081-scripture-mastery",
    ageBand: "18+",
    gameType: "scripture-mastery",
    route: "/games/search-sr/scripture-mastery/sr-081",
    title: "Master the Lesson",
    lessonTitle: "Feet / The Church Triumphant",
    scripture: ["Matthew 25:31-40", "James 2:15-18"],
    keyVerse: "He that overcometh shall inherit all things — Revelation 21:7",
    summary: "Study, connect, and apply the lesson Scriptures.",
    scoring: { mode: "mastery", maxScore: 150, hintPenalty: 5 },
    rounds: [
      {
        id: "r1",
        roundType: "order",
        category: "readiness",
        promptText: "Order these ideas into a logical proof chain.",
        items: [
          { id: "hope", label: "Hope in Christ" },
          { id: "resurrection", label: "Resurrection promise" },
          { id: "readiness", label: "Readiness for His coming" },
          { id: "witness", label: "Active life and testimony" },
        ],
        explanation: "Hope in Christ and the resurrection produce readiness.",
      },
      {
        id: "r2",
        roundType: "verse-clue",
        category: "witness",
        promptText: "Which verse teaches that faith without works is dead?",
        items: [
          { id: "vc1", label: "James 2:17", isCorrect: true },
          { id: "vc2", label: "Romans 5:1", isCorrect: false },
          { id: "vc3", label: "James 2:15-16", isCorrect: true },
        ],
        explanation: "James 2:17 directly states that faith without works is dead.",
      },
      {
        id: "r3",
        roundType: "match",
        category: "church",
        promptText: "Match each concept with the correct reference.",
        items: [
          { id: "m1", label: "Caring for the least", matchKey: "Matthew 25:31-40" },
          { id: "m2", label: "Faith shown by works", matchKey: "James 2:15-18" },
        ],
        explanation: "Each concept connects to a specific passage.",
      },
      {
        id: "r4",
        roundType: "short-answer",
        category: "witness",
        promptText: "Explain how Matthew 25:31-40 connects service to Christ.",
        expectedAnswer: "service|least of these|Christ",
        explanation: "Jesus teaches that serving the least of these is the same as serving Him.",
      },
    ],
    ...overrides,
  };
}

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe("ScriptureMasteryContentSchema", () => {
  it("accepts valid content", () => {
    const result = ScriptureMasteryContentSchema.safeParse(makeValidContent());
    expect(result.success).toBe(true);
  });

  it("rejects gameType other than scripture-mastery", () => {
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({ gameType: "wrong-type" })
    );
    expect(result.success).toBe(false);
  });

  it("rejects empty rounds array", () => {
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({ rounds: [] })
    );
    expect(result.success).toBe(false);
  });

  it("rejects verse-clue round with fewer than 2 items", () => {
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({
        rounds: [
          {
            id: "r1",
            roundType: "verse-clue",
            category: "witness",
            promptText: "Which verse?",
            items: [{ id: "vc1", label: "James 2:17", isCorrect: true }],
            explanation: "Test.",
          },
        ],
      })
    );
    expect(result.success).toBe(false);
  });

  it("rejects match round with fewer than 2 items", () => {
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({
        rounds: [
          {
            id: "r1",
            roundType: "match",
            category: "church",
            promptText: "Match each concept.",
            items: [{ id: "m1", label: "Test", matchKey: "Test" }],
            explanation: "Test.",
          },
        ],
      })
    );
    expect(result.success).toBe(false);
  });

  it("rejects order round with fewer than 2 items", () => {
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({
        rounds: [
          {
            id: "r1",
            roundType: "order",
            category: "readiness",
            promptText: "Order these items.",
            items: [{ id: "i1", label: "Item" }],
            explanation: "Test.",
          },
        ],
      })
    );
    expect(result.success).toBe(false);
  });

  it("rejects short-answer round without expectedAnswer", () => {
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({
        rounds: [
          {
            id: "r1",
            roundType: "short-answer",
            category: "witness",
            promptText: "Explain this.",
            explanation: "Test.",
          },
        ],
      })
    );
    expect(result.success).toBe(false);
  });

  it("rejects duplicate round ids", () => {
    const base = makeValidContent();
    const duplicatedRounds = [
      ...base.rounds,
      { ...base.rounds[0] }, // same id "r1"
    ];
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({ rounds: duplicatedRounds })
    );
    expect(result.success).toBe(false);
  });

  it("rejects missing scripture array", () => {
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({ scripture: [] })
    );
    expect(result.success).toBe(false);
  });

  it("accepts content with optional fields", () => {
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({
        difficulty: "hard",
        teacherNotes: ["Note one", "Note two"],
      })
    );
    expect(result.success).toBe(true);
  });

  it("accepts content with verseRefs on rounds", () => {
    const base = makeValidContent();
    const roundsWithRefs = base.rounds.map((r) => ({
      ...r,
      verseRefs: ["Matthew 25:31-40"],
    }));
    const result = ScriptureMasteryContentSchema.safeParse(
      makeValidContent({ rounds: roundsWithRefs })
    );
    expect(result.success).toBe(true);
  });

  it("accepts minimal valid content", () => {
    const minimal = {
      id: "min-1",
      ageBand: "18+",
      gameType: "scripture-mastery",
      route: "/games/search-sr/scripture-mastery/min-1",
      title: "Minimal",
      lessonTitle: "Lesson",
      scripture: ["Genesis 1:1"],
      summary: "A minimal test.",
      rounds: [
        {
          id: "r1",
          roundType: "order",
          category: "basics",
          promptText: "Order these.",
          items: [
            { id: "a", label: "First" },
            { id: "b", label: "Second" },
          ],
          explanation: "Basic ordering.",
        },
      ],
    };
    const result = ScriptureMasteryContentSchema.safeParse(minimal);
    expect(result.success).toBe(true);
  });
});
