import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import FaithDecisionsTeacherPanel from "@/components/faith-decisions/FaithDecisionsTeacherPanel";
import type { FaithDecisionsContent } from "@/lib/types";

const mockContent: FaithDecisionsContent = {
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
  startNodeId: "n1",
  nodes: [
    {
      id: "n1",
      title: "Node One",
      promptText: "What do you do?",
      verseRefs: ["Mark 16:20"],
      options: [
        { id: "a", label: "Option A", nextNodeId: "n2", consequenceText: "Good.", scoreDelta: 2, reflectionTag: "witness" },
        { id: "b", label: "Option B", nextNodeId: "n2", consequenceText: "Okay.", scoreDelta: 0 },
      ],
    },
    {
      id: "n2",
      title: "Node Two",
      promptText: "Second scenario.",
      verseRefs: ["James 2:17"],
      options: [
        { id: "c", label: "Option C", consequenceText: "End.", scoreDelta: 2 },
        { id: "d", label: "Option D", consequenceText: "Also end.", scoreDelta: 0 },
      ],
      isEnding: true,
    },
  ],
  reflectionPrompts: ["Which was hardest?"],
  teacherNotes: ["Use this for discussion."],
  scoring: { mode: "mastery", maxScore: 20 },
};

describe("FaithDecisionsTeacherPanel", () => {
  it("renders the teacher mode header", () => {
    render(<FaithDecisionsTeacherPanel content={mockContent} />);
    expect(screen.getByText(/Teacher Mode/)).toBeInTheDocument();
  });

  it("renders content ID and game type", () => {
    render(<FaithDecisionsTeacherPanel content={mockContent} />);
    expect(
      screen.getByText("search-jr-081-faith-decisions")
    ).toBeInTheDocument();
    expect(screen.getByText("faith-decisions")).toBeInTheDocument();
  });

  it("renders scripture references", () => {
    render(<FaithDecisionsTeacherPanel content={mockContent} />);
    expect(screen.getByText("Matthew 25:31-40")).toBeInTheDocument();
    expect(screen.getByText("James 2:15-18")).toBeInTheDocument();
  });

  it("renders key verse", () => {
    render(<FaithDecisionsTeacherPanel content={mockContent} />);
    expect(screen.getByText(/And they went forth/)).toBeInTheDocument();
  });

  it("renders all nodes in the decision tree", () => {
    render(<FaithDecisionsTeacherPanel content={mockContent} />);
    expect(screen.getByText(/\[n1\] Node One/)).toBeInTheDocument();
    expect(screen.getByText(/\[n2\] Node Two/)).toBeInTheDocument();
  });

  it("shows ENDING badge for ending nodes", () => {
    render(<FaithDecisionsTeacherPanel content={mockContent} />);
    expect(screen.getByText("ENDING")).toBeInTheDocument();
  });

  it("shows CURRENT badge for current node", () => {
    render(
      <FaithDecisionsTeacherPanel content={mockContent} currentNodeId="n1" />
    );
    expect(screen.getByText("CURRENT")).toBeInTheDocument();
  });

  it("shows VISITED badge for visited nodes", () => {
    render(
      <FaithDecisionsTeacherPanel
        content={mockContent}
        visitedNodeIds={["n1"]}
      />
    );
    expect(screen.getByText("VISITED")).toBeInTheDocument();
  });

  it("renders all option details with score deltas", () => {
    render(<FaithDecisionsTeacherPanel content={mockContent} />);
    expect(screen.getByText(/\[a\]/)).toBeInTheDocument();
    expect(screen.getByText(/\[b\]/)).toBeInTheDocument();
  });

  it("renders teacher notes", () => {
    render(<FaithDecisionsTeacherPanel content={mockContent} />);
    expect(
      screen.getByText("Use this for discussion.")
    ).toBeInTheDocument();
  });

  it("renders reflection prompts", () => {
    render(<FaithDecisionsTeacherPanel content={mockContent} />);
    expect(screen.getByText("Which was hardest?")).toBeInTheDocument();
  });
});
