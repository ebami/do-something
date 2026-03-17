import { describe, it, expect } from "vitest";
import { MissionaryQuestContentSchema } from "@/lib/schemas";

/* ------------------------------------------------------------------ */
/*  Valid sample missionary quest content                              */
/* ------------------------------------------------------------------ */

const validQuestContent = {
  id: "answer-081-missionary-quest",
  ageBand: "9-12",
  gameType: "missionary-quest",
  route: "/games/answer/missionary-quest/a-081",
  title: "Mission in Our Town",
  lessonTitle: "Hometown Missionaries",
  lessonRef: "A_081",
  scripture: ["Matthew 25:31-40", "James 2:15-18"],
  keyVerse:
    "How beautiful upon the mountains are the feet of him that bringeth good tidings. — Isaiah 52:7",
  summary: "Our feet can serve God right where we live.",
  locations: [
    {
      id: "neighbor-house",
      name: "Ariel's House",
      description: "A friend cannot get to Sunday school.",
      npcName: "Ariel",
      task: {
        id: "offer-ride",
        type: "choice",
        promptText:
          "What is the best way to help Ariel come to Sunday school?",
        verseRefs: ["Matthew 25:40"],
        options: [
          { id: "ride", label: "Offer a ride", isCorrect: true },
          { id: "ignore", label: "Do nothing", isCorrect: false },
        ],
        resolutionText: "Practical help can open a way for someone.",
      },
    },
    {
      id: "elderly-home",
      name: "Mrs. Henderson's House",
      description: "An elderly neighbor is lonely.",
      unlockedBy: ["neighbor-house"],
      npcName: "Mrs. Henderson",
      task: {
        id: "visit-elderly",
        type: "choice",
        promptText: "How can you serve Mrs. Henderson?",
        verseRefs: ["Matthew 25:36"],
        options: [
          { id: "visit", label: "Visit her", isCorrect: true },
          { id: "wave", label: "Just wave", isCorrect: false },
        ],
        resolutionText: "Visiting the lonely shows God's love.",
      },
    },
    {
      id: "park",
      name: "City Park",
      description: "A kid is sitting alone.",
      unlockedBy: ["neighbor-house"],
      npcName: "Marcus",
      task: {
        id: "encourage-kid",
        type: "choice",
        promptText: "Marcus is alone. What should you do?",
        verseRefs: ["James 2:15-16"],
        options: [
          { id: "invite", label: "Invite him to play", isCorrect: true },
          { id: "walk-by", label: "Walk by", isCorrect: false },
        ],
        resolutionText: "Reaching out shows God's love in action.",
      },
    },
    {
      id: "food-pantry",
      name: "Community Food Pantry",
      description: "The pantry needs volunteers.",
      unlockedBy: ["elderly-home", "park"],
      npcName: "Pastor Williams",
      task: {
        id: "serve-pantry",
        type: "choice",
        promptText: "Can you help sort food for families in need?",
        verseRefs: ["James 2:17", "Matthew 25:35"],
        options: [
          { id: "help", label: "Yes, I want to help!", isCorrect: true },
          { id: "busy", label: "Too busy", isCorrect: false },
        ],
        resolutionText: "When we feed the hungry, we serve Jesus.",
      },
    },
  ],
  scoring: {
    mode: "points",
    maxScore: 120,
    hintPenalty: 5,
    timeBonus: false,
  },
};

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe("MissionaryQuestContentSchema", () => {
  it("validates a correct quest content pack", () => {
    const result = MissionaryQuestContentSchema.safeParse(validQuestContent);
    expect(result.success).toBe(true);
  });

  it("rejects content with wrong gameType", () => {
    const bad = { ...validQuestContent, gameType: "verse-builder" };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with missing scripture", () => {
    const bad = { ...validQuestContent, scripture: [] };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with fewer than 4 locations", () => {
    const bad = {
      ...validQuestContent,
      locations: validQuestContent.locations.slice(0, 3),
    };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with more than 6 locations", () => {
    const extras = Array.from({ length: 4 }, (_, i) => ({
      id: `extra-${i}`,
      name: `Extra ${i}`,
      description: "Test",
      task: {
        id: `task-extra-${i}`,
        type: "choice" as const,
        promptText: "Test?",
        verseRefs: ["Gen 1:1"],
        options: [
          { id: "a", label: "Yes", isCorrect: true },
          { id: "b", label: "No", isCorrect: false },
        ],
        resolutionText: "Test.",
      },
    }));
    const bad = {
      ...validQuestContent,
      locations: [...validQuestContent.locations, ...extras],
    };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content where unlockedBy references a non-existent location", () => {
    const bad = {
      ...validQuestContent,
      locations: validQuestContent.locations.map((loc) =>
        loc.id === "elderly-home"
          ? { ...loc, unlockedBy: ["nonexistent"] }
          : loc
      ),
    };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content where a location unlocks itself", () => {
    const bad = {
      ...validQuestContent,
      locations: validQuestContent.locations.map((loc) =>
        loc.id === "elderly-home"
          ? { ...loc, unlockedBy: ["elderly-home"] }
          : loc
      ),
    };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with choice task having fewer than 2 options", () => {
    const bad = {
      ...validQuestContent,
      locations: validQuestContent.locations.map((loc) =>
        loc.id === "neighbor-house"
          ? {
              ...loc,
              task: {
                ...loc.task,
                options: [{ id: "a", label: "Only one", isCorrect: true }],
              },
            }
          : loc
      ),
    };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with choice task having no correct option", () => {
    const bad = {
      ...validQuestContent,
      locations: validQuestContent.locations.map((loc) =>
        loc.id === "neighbor-house"
          ? {
              ...loc,
              task: {
                ...loc.task,
                options: [
                  { id: "a", label: "Wrong", isCorrect: false },
                  { id: "b", label: "Also wrong", isCorrect: false },
                ],
              },
            }
          : loc
      ),
    };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with missing id", () => {
    const bad = { ...validQuestContent, id: "" };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with a task having empty verseRefs", () => {
    const bad = {
      ...validQuestContent,
      locations: validQuestContent.locations.map((loc) =>
        loc.id === "neighbor-house"
          ? { ...loc, task: { ...loc.task, verseRefs: [] } }
          : loc
      ),
    };
    const result = MissionaryQuestContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("allows optional fields to be omitted", () => {
    const minimal = {
      id: "test-quest",
      ageBand: "9-12",
      gameType: "missionary-quest",
      route: "/games/answer/missionary-quest/test",
      title: "Test Quest",
      lessonTitle: "Test Lesson",
      scripture: ["Gen 1:1"],
      summary: "A test.",
      locations: [
        {
          id: "loc1",
          name: "Place 1",
          description: "Desc",
          task: {
            id: "t1",
            type: "choice",
            promptText: "Q?",
            verseRefs: ["Gen 1:1"],
            options: [
              { id: "a", label: "Yes", isCorrect: true },
              { id: "b", label: "No", isCorrect: false },
            ],
            resolutionText: "Good.",
          },
        },
        {
          id: "loc2",
          name: "Place 2",
          description: "Desc",
          task: {
            id: "t2",
            type: "choice",
            promptText: "Q?",
            verseRefs: ["Gen 1:1"],
            options: [
              { id: "a", label: "Yes", isCorrect: true },
              { id: "b", label: "No", isCorrect: false },
            ],
            resolutionText: "Good.",
          },
        },
        {
          id: "loc3",
          name: "Place 3",
          description: "Desc",
          task: {
            id: "t3",
            type: "choice",
            promptText: "Q?",
            verseRefs: ["Gen 1:1"],
            options: [
              { id: "a", label: "Yes", isCorrect: true },
              { id: "b", label: "No", isCorrect: false },
            ],
            resolutionText: "Good.",
          },
        },
        {
          id: "loc4",
          name: "Place 4",
          description: "Desc",
          task: {
            id: "t4",
            type: "choice",
            promptText: "Q?",
            verseRefs: ["Gen 1:1"],
            options: [
              { id: "a", label: "Yes", isCorrect: true },
              { id: "b", label: "No", isCorrect: false },
            ],
            resolutionText: "Good.",
          },
        },
      ],
    };
    const result = MissionaryQuestContentSchema.safeParse(minimal);
    expect(result.success).toBe(true);
  });
});
