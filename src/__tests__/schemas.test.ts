import { describe, it, expect } from "vitest";
import { VerseBuilderContentSchema } from "@/lib/schemas";

/* ------------------------------------------------------------------ */
/*  Valid sample content                                               */
/* ------------------------------------------------------------------ */

const validContent = {
  id: "pp-19c-verse-builder",
  ageBand: "6-8",
  gameType: "verse-builder",
  route: "/games/primary/verse-builder/pp-19c",
  title: "Choose This Day",
  lessonTitle: "Doing Special Things",
  lessonRef: "PP_19c",
  unitRef: "Unit-19",
  scripture: ["Matthew 25:31-46"],
  keyVerse: "Choose you this day whom ye will serve. — Joshua 24:15",
  summary: "We choose whether we will serve Jesus.",
  verse: {
    text: "Choose you this day whom ye will serve.",
    reference: "Joshua 24:15",
    chunksEasy: ["Choose you", "this day", "whom ye", "will serve."],
    chunksStandard: [
      "Choose",
      "you",
      "this",
      "day",
      "whom",
      "ye",
      "will",
      "serve.",
    ],
    lockedChunkIndexes: [0],
  },
  scoring: {
    mode: "stars",
    maxStars: 3,
    hintPenalty: 1,
    timeBonus: false,
  },
};

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe("VerseBuilderContentSchema", () => {
  it("validates a correct content pack", () => {
    const result = VerseBuilderContentSchema.safeParse(validContent);
    expect(result.success).toBe(true);
  });

  it("rejects content with missing verse text", () => {
    const bad = {
      ...validContent,
      verse: { ...validContent.verse, text: "" },
    };
    const result = VerseBuilderContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with missing scripture", () => {
    const bad = { ...validContent, scripture: [] };
    const result = VerseBuilderContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with wrong gameType", () => {
    const bad = { ...validContent, gameType: "story-match" };
    const result = VerseBuilderContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with too few easy chunks", () => {
    const bad = {
      ...validContent,
      verse: { ...validContent.verse, chunksEasy: ["only one"] },
    };
    const result = VerseBuilderContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with too few standard chunks", () => {
    const bad = {
      ...validContent,
      verse: { ...validContent.verse, chunksStandard: ["one"] },
    };
    const result = VerseBuilderContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with missing id", () => {
    const bad = { ...validContent, id: "" };
    const result = VerseBuilderContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("allows optional fields to be omitted", () => {
    const minimal = {
      id: "test-minimal",
      ageBand: "6-8",
      gameType: "verse-builder",
      route: "/games/primary/verse-builder/test",
      title: "Test",
      lessonTitle: "Test Lesson",
      scripture: ["Gen 1:1"],
      summary: "A test.",
      verse: {
        text: "In the beginning.",
        reference: "Genesis 1:1",
        chunksEasy: ["In the", "beginning."],
        chunksStandard: ["In", "the", "beginning."],
      },
    };
    const result = VerseBuilderContentSchema.safeParse(minimal);
    expect(result.success).toBe(true);
  });
});
