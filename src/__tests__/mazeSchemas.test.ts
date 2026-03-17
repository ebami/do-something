import { describe, it, expect } from "vitest";
import { RightChoiceMazeContentSchema } from "@/lib/schemas";

/* ------------------------------------------------------------------ */
/*  Valid sample maze content                                          */
/* ------------------------------------------------------------------ */

const validMazeContent = {
  id: "pp-19c-right-choice-maze",
  ageBand: "6-8",
  gameType: "right-choice-maze",
  route: "/games/primary/right-choice-maze/pp-19c",
  title: "Choose the Helping Path",
  lessonTitle: "Doing Special Things",
  lessonRef: "PP_19c",
  scripture: ["Matthew 25:31-46"],
  keyVerse: "Choose you this day whom ye will serve. — Joshua 24:15",
  summary: "Helpful choices lead the way.",
  startNodeId: "n1",
  nodes: [
    {
      id: "n1",
      mapX: 0,
      mapY: 0,
      promptText: "Mrs. Johnson needs help. What should Sammy do?",
      options: [
        {
          id: "help",
          label: "Help her",
          isCorrect: true,
          nextNodeId: "n2",
          feedbackText: "Yes. Helping others pleases Jesus.",
        },
        {
          id: "leave",
          label: "Walk away",
          isCorrect: false,
          feedbackText: "Try again. The lesson shows Sammy helping.",
        },
      ],
    },
    {
      id: "n2",
      mapX: 1,
      mapY: 1,
      promptText: "A new kid sits alone. What should Sammy do?",
      options: [
        {
          id: "sit",
          label: "Sit with them",
          isCorrect: true,
          feedbackText: "Great! You made a friend.",
        },
        {
          id: "ignore",
          label: "Ignore them",
          isCorrect: false,
          feedbackText: "That kid looks lonely. Try again!",
        },
      ],
      isGoal: true,
    },
  ],
  scoring: {
    mode: "stars",
    maxStars: 3,
    hintPenalty: 0,
    timeBonus: false,
  },
};

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe("RightChoiceMazeContentSchema", () => {
  it("validates a correct maze content pack", () => {
    const result = RightChoiceMazeContentSchema.safeParse(validMazeContent);
    expect(result.success).toBe(true);
  });

  it("rejects content with wrong gameType", () => {
    const bad = { ...validMazeContent, gameType: "verse-builder" };
    const result = RightChoiceMazeContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with missing scripture", () => {
    const bad = { ...validMazeContent, scripture: [] };
    const result = RightChoiceMazeContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with missing startNodeId", () => {
    const bad = { ...validMazeContent, startNodeId: "" };
    const result = RightChoiceMazeContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with no nodes", () => {
    const bad = { ...validMazeContent, nodes: [] };
    const result = RightChoiceMazeContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content where startNodeId references a non-existent node", () => {
    const bad = { ...validMazeContent, startNodeId: "nonexistent" };
    const result = RightChoiceMazeContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content where a correct option nextNodeId references non-existent node", () => {
    const bad = {
      ...validMazeContent,
      nodes: [
        {
          id: "n1",
          mapX: 0,
          mapY: 0,
          promptText: "Test",
          options: [
            {
              id: "a",
              label: "A",
              isCorrect: true,
              nextNodeId: "nonexistent",
              feedbackText: "ok",
            },
            {
              id: "b",
              label: "B",
              isCorrect: false,
              feedbackText: "no",
            },
          ],
        },
        {
          id: "n2",
          mapX: 1,
          mapY: 0,
          promptText: "Goal",
          options: [
            {
              id: "c",
              label: "Done",
              isCorrect: true,
              feedbackText: "yay",
            },
            {
              id: "d",
              label: "Nope",
              isCorrect: false,
              feedbackText: "no",
            },
          ],
          isGoal: true,
        },
      ],
    };
    const result = RightChoiceMazeContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with no goal node", () => {
    const bad = {
      ...validMazeContent,
      nodes: validMazeContent.nodes.map((n) => ({
        ...n,
        isGoal: undefined,
      })),
    };
    const result = RightChoiceMazeContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects a node with fewer than 2 options", () => {
    const bad = {
      ...validMazeContent,
      nodes: [
        {
          id: "n1",
          mapX: 0,
          mapY: 0,
          promptText: "Only one option",
          options: [
            {
              id: "a",
              label: "Only choice",
              isCorrect: true,
              feedbackText: "ok",
            },
          ],
          isGoal: true,
        },
      ],
    };
    const result = RightChoiceMazeContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects content with missing id", () => {
    const bad = { ...validMazeContent, id: "" };
    const result = RightChoiceMazeContentSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("allows optional fields to be omitted", () => {
    const minimal = {
      id: "test-maze",
      ageBand: "6-8",
      gameType: "right-choice-maze",
      route: "/games/primary/right-choice-maze/test",
      title: "Test Maze",
      lessonTitle: "Test Lesson",
      scripture: ["Gen 1:1"],
      summary: "A test.",
      startNodeId: "n1",
      nodes: [
        {
          id: "n1",
          mapX: 0,
          mapY: 0,
          promptText: "Question?",
          options: [
            {
              id: "a",
              label: "Yes",
              isCorrect: true,
              feedbackText: "Correct!",
            },
            {
              id: "b",
              label: "No",
              isCorrect: false,
              feedbackText: "Try again.",
            },
          ],
          isGoal: true,
        },
      ],
    };
    const result = RightChoiceMazeContentSchema.safeParse(minimal);
    expect(result.success).toBe(true);
  });
});
