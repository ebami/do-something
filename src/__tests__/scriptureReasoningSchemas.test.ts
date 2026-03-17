import { describe, it, expect } from "vitest";
import { ScriptureReasoningContentSchema } from "@/lib/schemas";

/* ------------------------------------------------------------------ */
/*  Valid sample scripture reasoning content                            */
/* ------------------------------------------------------------------ */

function makeValidContent(overrides: Record<string, unknown> = {}) {
  return {
    id: "search-jr-081-scripture-reasoning",
    ageBand: "13-17",
    gameType: "scripture-reasoning",
    route: "/games/search-jr/scripture-reasoning/s-081",
    title: "Reason from the Word",
    lessonTitle: "Feet / The Church Triumphant",
    scripture: ["Matthew 25:31-40", "James 2:15-18"],
    keyVerse: "They overcame him by the blood of the Lamb — Revelation 12:11",
    summary: "Choose Scripture that best supports the truth.",
    scoring: { mode: "mastery", maxScore: 100, hintPenalty: 5 },
    rounds: [
      {
        id: "faith-and-works",
        promptText: "Which verses best support faith seen in action?",
        verseCards: [
          { id: "james", reference: "James 2:15-18", excerpt: "faith without works is dead", isCorrect: true },
          { id: "matt25", reference: "Matthew 25:40", excerpt: "ye have done it unto me", isCorrect: true },
          { id: "rev12", reference: "Revelation 12:11", excerpt: "overcame him", isCorrect: false },
        ],
        minCorrectSelections: 2,
        modelAnswer: "James 2 teaches that faith must be accompanied by works.",
        sentenceStarters: ["These verses show that...", "One reason is..."],
      },
    ],
    ...overrides,
  };
}

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe("ScriptureReasoningContentSchema", () => {
  it("accepts valid content", () => {
    const result = ScriptureReasoningContentSchema.safeParse(makeValidContent());
    expect(result.success).toBe(true);
  });

  it("rejects gameType other than scripture-reasoning", () => {
    const result = ScriptureReasoningContentSchema.safeParse(
      makeValidContent({ gameType: "wrong-type" })
    );
    expect(result.success).toBe(false);
  });

  it("rejects empty rounds array", () => {
    const result = ScriptureReasoningContentSchema.safeParse(
      makeValidContent({ rounds: [] })
    );
    expect(result.success).toBe(false);
  });

  it("rejects rounds with fewer than 3 verse cards", () => {
    const content = makeValidContent();
    (content.rounds as Array<Record<string, unknown>>)[0].verseCards = [
      { id: "a", reference: "Gen 1:1", excerpt: "In the beginning", isCorrect: true },
      { id: "b", reference: "Gen 1:2", excerpt: "And the earth", isCorrect: false },
    ];
    const result = ScriptureReasoningContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects round with no distractor verse cards", () => {
    const content = makeValidContent();
    (content.rounds as Array<Record<string, unknown>>)[0].verseCards = [
      { id: "a", reference: "Gen 1:1", excerpt: "text", isCorrect: true },
      { id: "b", reference: "Gen 1:2", excerpt: "text", isCorrect: true },
      { id: "c", reference: "Gen 1:3", excerpt: "text", isCorrect: true },
    ];
    const result = ScriptureReasoningContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects round where minCorrectSelections exceeds correct cards", () => {
    const content = makeValidContent();
    (content.rounds as Array<Record<string, unknown>>)[0].minCorrectSelections = 5;
    const result = ScriptureReasoningContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects round with empty modelAnswer", () => {
    const content = makeValidContent();
    (content.rounds as Array<Record<string, unknown>>)[0].modelAnswer = "";
    const result = ScriptureReasoningContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects round with empty sentenceStarters", () => {
    const content = makeValidContent();
    (content.rounds as Array<Record<string, unknown>>)[0].sentenceStarters = [];
    const result = ScriptureReasoningContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects duplicate round ids", () => {
    const content = makeValidContent();
    const round = (content.rounds as Array<Record<string, unknown>>)[0];
    content.rounds = [round, { ...round }];
    const result = ScriptureReasoningContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects missing scripture", () => {
    const result = ScriptureReasoningContentSchema.safeParse(
      makeValidContent({ scripture: [] })
    );
    expect(result.success).toBe(false);
  });

  it("accepts content with optional note on verse cards", () => {
    const content = makeValidContent();
    const verseCards = (content.rounds as Array<Record<string, unknown>>)[0].verseCards as Array<Record<string, unknown>>;
    verseCards[0].note = "Directly teaches the point.";
    const result = ScriptureReasoningContentSchema.safeParse(content);
    expect(result.success).toBe(true);
  });

  it("accepts multiple rounds with unique ids", () => {
    const content = makeValidContent();
    const round1 = (content.rounds as Array<Record<string, unknown>>)[0];
    const round2 = {
      ...round1,
      id: "second-round",
      verseCards: [
        { id: "x", reference: "Rev 12:11", excerpt: "overcame", isCorrect: true },
        { id: "y", reference: "Matt 25:34", excerpt: "inherit", isCorrect: true },
        { id: "z", reference: "James 2:17", excerpt: "dead", isCorrect: false },
      ],
    };
    content.rounds = [round1, round2];
    const result = ScriptureReasoningContentSchema.safeParse(content);
    expect(result.success).toBe(true);
  });

  it("allows optional fields to be omitted", () => {
    const minimal = {
      id: "test-minimal",
      ageBand: "13-17",
      gameType: "scripture-reasoning",
      route: "/games/search-jr/scripture-reasoning/test",
      title: "Test",
      lessonTitle: "Test Lesson",
      scripture: ["Gen 1:1"],
      summary: "A test.",
      rounds: [
        {
          id: "r1",
          promptText: "Which verse?",
          verseCards: [
            { id: "a", reference: "Gen 1:1", excerpt: "In the beginning", isCorrect: true },
            { id: "b", reference: "Gen 1:2", excerpt: "void", isCorrect: true },
            { id: "c", reference: "Gen 1:3", excerpt: "light", isCorrect: false },
          ],
          minCorrectSelections: 1,
          modelAnswer: "Gen 1:1 is foundational.",
          sentenceStarters: ["This shows that..."],
        },
      ],
    };
    const result = ScriptureReasoningContentSchema.safeParse(minimal);
    expect(result.success).toBe(true);
  });
});
