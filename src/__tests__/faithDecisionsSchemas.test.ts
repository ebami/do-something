import { describe, it, expect } from "vitest";
import { FaithDecisionsContentSchema } from "@/lib/schemas";

/* ------------------------------------------------------------------ */
/*  Valid sample faith decisions content                                */
/* ------------------------------------------------------------------ */

function makeValidContent(overrides: Record<string, unknown> = {}) {
  return {
    id: "search-jr-081-faith-decisions",
    ageBand: "13-17",
    gameType: "faith-decisions",
    route: "/games/search-jr/faith-decisions/s-081",
    title: "Feet in Action",
    lessonTitle: "Feet",
    lessonRef: "S_081",
    scripture: ["Matthew 25:31-40", "James 2:15-18"],
    keyVerse: "And they went forth... — Mark 16:20",
    summary: "Faith should move us to action.",
    scoring: { mode: "mastery", maxScore: 20 },
    startNodeId: "n1",
    nodes: [
      {
        id: "n1",
        title: "Node One",
        promptText: "What do you do?",
        verseRefs: ["Mark 16:20"],
        options: [
          { id: "a", label: "Option A", nextNodeId: "n2", consequenceText: "Good.", scoreDelta: 2 },
          { id: "b", label: "Option B", nextNodeId: "n3", consequenceText: "Okay.", scoreDelta: 0 },
        ],
      },
      {
        id: "n2",
        title: "Node Two",
        promptText: "Next step?",
        verseRefs: ["James 2:17"],
        options: [
          { id: "c", label: "Option C", nextNodeId: "n4", consequenceText: "Great.", scoreDelta: 2 },
          { id: "d", label: "Option D", nextNodeId: "n4", consequenceText: "Hmm.", scoreDelta: 0 },
        ],
      },
      {
        id: "n3",
        title: "Node Three",
        promptText: "Another scenario.",
        verseRefs: ["James 2:18"],
        options: [
          { id: "e", label: "Option E", nextNodeId: "n4", consequenceText: "Nice.", scoreDelta: 1 },
          { id: "f", label: "Option F", nextNodeId: "n5", consequenceText: "Meh.", scoreDelta: 0 },
        ],
      },
      {
        id: "n4",
        title: "Node Four",
        promptText: "Keep going?",
        verseRefs: ["Romans 10:15"],
        options: [
          { id: "g", label: "Option G", nextNodeId: "n6", consequenceText: "Yep.", scoreDelta: 2 },
          { id: "h", label: "Option H", nextNodeId: "n6", consequenceText: "Ok.", scoreDelta: 1 },
        ],
      },
      {
        id: "n5",
        title: "Node Five",
        promptText: "Reflect.",
        verseRefs: ["Isaiah 6:8"],
        options: [
          { id: "i", label: "Option I", nextNodeId: "n6", consequenceText: "Yes.", scoreDelta: 1 },
          { id: "j", label: "Option J", nextNodeId: "n7", consequenceText: "No.", scoreDelta: 0 },
        ],
      },
      {
        id: "n6",
        title: "Node Six",
        promptText: "Almost there.",
        verseRefs: ["Matthew 28:19"],
        options: [
          { id: "k", label: "Option K", nextNodeId: "n8", consequenceText: "Strong.", scoreDelta: 2 },
          { id: "l", label: "Option L", nextNodeId: "n8", consequenceText: "Weak.", scoreDelta: 0 },
        ],
      },
      {
        id: "n7",
        title: "Node Seven",
        promptText: "Side path.",
        verseRefs: ["1 Peter 3:15"],
        options: [
          { id: "m", label: "Option M", nextNodeId: "n8", consequenceText: "Fine.", scoreDelta: 1 },
          { id: "nn", label: "Option N", nextNodeId: "n9", consequenceText: "Hmm.", scoreDelta: 0 },
        ],
      },
      {
        id: "n8",
        title: "Node Eight",
        promptText: "Penultimate.",
        verseRefs: ["Matthew 5:16"],
        options: [
          { id: "o", label: "Option O", nextNodeId: "n10", consequenceText: "Good.", scoreDelta: 2 },
          { id: "p", label: "Option P", nextNodeId: "n10", consequenceText: "Ok.", scoreDelta: 1 },
        ],
      },
      {
        id: "n9",
        title: "Node Nine",
        promptText: "Alternate ending approach.",
        verseRefs: ["Revelation 3:15"],
        options: [
          { id: "q", label: "Option Q", nextNodeId: "n10", consequenceText: "Alright.", scoreDelta: 1 },
          { id: "r", label: "Option R", nextNodeId: "n11", consequenceText: "Hmm.", scoreDelta: 0 },
        ],
      },
      {
        id: "n10",
        title: "Ending A",
        promptText: "You've reached the end. Reflect on your journey.",
        verseRefs: ["Mark 16:20"],
        options: [
          { id: "s", label: "Commit to action", consequenceText: "Well done.", scoreDelta: 2 },
          { id: "t", label: "Think about it", consequenceText: "Still growing.", scoreDelta: 0 },
        ],
        isEnding: true,
      },
      {
        id: "n11",
        title: "Ending B",
        promptText: "The journey ends here. What will you do next?",
        verseRefs: ["James 2:17"],
        options: [
          { id: "u", label: "Act now", consequenceText: "Go.", scoreDelta: 2 },
          { id: "v", label: "Wait", consequenceText: "Delay.", scoreDelta: 0 },
        ],
        isEnding: true,
      },
    ],
    reflectionPrompts: ["Which was hardest?"],
    ...overrides,
  };
}

describe("FaithDecisionsContentSchema", () => {
  it("accepts valid content", () => {
    const result = FaithDecisionsContentSchema.safeParse(makeValidContent());
    expect(result.success).toBe(true);
  });

  it("rejects gameType other than faith-decisions", () => {
    const result = FaithDecisionsContentSchema.safeParse(
      makeValidContent({ gameType: "wrong-type" })
    );
    expect(result.success).toBe(false);
  });

  it("rejects missing startNodeId", () => {
    const data = makeValidContent();
    // @ts-expect-error intentionally invalid
    delete data.startNodeId;
    const result = FaithDecisionsContentSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it("rejects startNodeId referencing non-existent node", () => {
    const result = FaithDecisionsContentSchema.safeParse(
      makeValidContent({ startNodeId: "non-existent" })
    );
    expect(result.success).toBe(false);
  });

  it("rejects fewer than 10 nodes", () => {
    const result = FaithDecisionsContentSchema.safeParse(
      makeValidContent({
        nodes: [
          {
            id: "n1",
            title: "Only node",
            promptText: "Too few.",
            verseRefs: ["Matt 1:1"],
            options: [
              { id: "a", label: "A", consequenceText: "X", scoreDelta: 0 },
              { id: "b", label: "B", consequenceText: "Y", scoreDelta: 0 },
            ],
            isEnding: true,
          },
        ],
      })
    );
    expect(result.success).toBe(false);
  });

  it("rejects nodes without at least one ending", () => {
    const content = makeValidContent();
    // Remove isEnding from all nodes
    const nodes = content.nodes.map((n: Record<string, unknown>) => ({
      ...n,
      isEnding: undefined,
    }));
    // Ensure all have nextNodeIds so they're valid non-ending nodes
    const result = FaithDecisionsContentSchema.safeParse(
      makeValidContent({ nodes })
    );
    expect(result.success).toBe(false);
  });

  it("rejects a node with fewer than 2 options", () => {
    const content = makeValidContent();
    content.nodes[0].options = [
      { id: "a", label: "Only one", nextNodeId: "n2", consequenceText: "X", scoreDelta: 0 },
    ];
    const result = FaithDecisionsContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects a node with more than 4 options", () => {
    const content = makeValidContent();
    content.nodes[0].options = [
      { id: "a", label: "A", nextNodeId: "n2", consequenceText: "X", scoreDelta: 0 },
      { id: "b", label: "B", nextNodeId: "n2", consequenceText: "X", scoreDelta: 0 },
      { id: "c", label: "C", nextNodeId: "n2", consequenceText: "X", scoreDelta: 0 },
      { id: "d", label: "D", nextNodeId: "n2", consequenceText: "X", scoreDelta: 0 },
      { id: "e", label: "E", nextNodeId: "n2", consequenceText: "X", scoreDelta: 0 },
    ];
    const result = FaithDecisionsContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects a node with no verse references", () => {
    const content = makeValidContent();
    content.nodes[0].verseRefs = [];
    const result = FaithDecisionsContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects option nextNodeId referencing non-existent node", () => {
    const content = makeValidContent();
    content.nodes[0].options[0].nextNodeId = "non-existent";
    const result = FaithDecisionsContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("rejects non-ending nodes without any option with nextNodeId", () => {
    const content = makeValidContent();
    // Make a non-ending node with no nextNodeId on any option
    content.nodes[0].options = [
      { id: "a", label: "A", consequenceText: "X", scoreDelta: 0 },
      { id: "b", label: "B", consequenceText: "Y", scoreDelta: 0 },
    ];
    const result = FaithDecisionsContentSchema.safeParse(content);
    expect(result.success).toBe(false);
  });

  it("accepts optional fields (reflectionPrompts, scoreDelta, reflectionTag)", () => {
    const content = makeValidContent();
    // Remove optional fields
    content.nodes[0].options[0].scoreDelta = undefined;
    content.nodes[0].options[0].reflectionTag = undefined;
    content.reflectionPrompts = undefined;
    const result = FaithDecisionsContentSchema.safeParse(content);
    expect(result.success).toBe(true);
  });
});
