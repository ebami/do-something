import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PathSummaryScreen from "@/components/faith-decisions/PathSummaryScreen";
import type { FaithDecisionsContent, FaithDecisionOption } from "@/lib/types";

const mockContent: FaithDecisionsContent = {
  id: "search-jr-081-faith-decisions",
  ageBand: "13-17",
  gameType: "faith-decisions",
  route: "/games/search-jr/faith-decisions/s-081",
  title: "Feet in Action",
  lessonTitle: "Feet",
  scripture: ["Matthew 25:31-40"],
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
        { id: "a", label: "Option A", consequenceText: "Good.", scoreDelta: 2, reflectionTag: "witness" },
        { id: "b", label: "Option B", consequenceText: "Okay.", scoreDelta: 0, reflectionTag: "silence" },
      ],
      isEnding: true,
    },
  ],
  reflectionPrompts: ["Which was hardest?", "What will you do?"],
  scoring: { mode: "mastery", maxScore: 20 },
};

const mockPath: { nodeId: string; option: FaithDecisionOption }[] = [
  {
    nodeId: "n1",
    option: {
      id: "a",
      label: "Option A",
      consequenceText: "Good.",
      scoreDelta: 2,
      reflectionTag: "witness",
    },
  },
];

describe("PathSummaryScreen", () => {
  it("renders Journey Complete heading", () => {
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText("Journey Complete")).toBeInTheDocument();
  });

  it("renders the score", () => {
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    // Score = 2, displayed inside a div as "<span>2</span> / 20 Points"
    const scoreDiv = screen.getByText((_content, element) => {
      return element?.tagName === "DIV" && element?.textContent === "2 / 20 Points";
    });
    expect(scoreDiv).toBeInTheDocument();
  });

  it("renders decisions count", () => {
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    const decisionsDiv = screen.getByText((_content, element) => {
      return element?.tagName === "DIV" && element?.textContent === "1 Decisions Made";
    });
    expect(decisionsDiv).toBeInTheDocument();
  });

  it("renders the key verse", () => {
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText(/And they went forth/)).toBeInTheDocument();
  });

  it("renders the path timeline with node titles", () => {
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText("Node One")).toBeInTheDocument();
    expect(screen.getByText(/Option A/)).toBeInTheDocument();
  });

  it("renders reflection tag chips", () => {
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    // 'witness' appears both in the summary tag chip and in the timeline
    const witnessElements = screen.getAllByText("witness");
    expect(witnessElements.length).toBeGreaterThanOrEqual(1);
  });

  it("renders Restart and Home buttons", () => {
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: /Try Again/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Home/i })
    ).toBeInTheDocument();
  });

  it("calls onRestart when Restart is clicked", async () => {
    const onRestart = vi.fn();
    const user = userEvent.setup();
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={onRestart}
        onHome={() => {}}
      />
    );
    await user.click(screen.getByRole("button", { name: /Try Again/i }));
    expect(onRestart).toHaveBeenCalledTimes(1);
  });

  it("shows teacher score breakdown in teacher mode", () => {
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
        teacherMode
      />
    );
    expect(screen.getByText(/Teacher View/)).toBeInTheDocument();
    expect(screen.getByText(/Raw score: 2 \/ 20/)).toBeInTheDocument();
  });

  it("shows reflection open button", () => {
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: /Open Reflection Prompts/i })
    ).toBeInTheDocument();
  });

  it("calls onReflectionOpened when reflection is opened", async () => {
    const onReflectionOpened = vi.fn();
    const user = userEvent.setup();
    render(
      <PathSummaryScreen
        content={mockContent}
        path={mockPath}
        onRestart={() => {}}
        onHome={() => {}}
        onReflectionOpened={onReflectionOpened}
      />
    );
    await user.click(
      screen.getByRole("button", { name: /Open Reflection Prompts/i })
    );
    expect(onReflectionOpened).toHaveBeenCalledTimes(1);
  });
});
