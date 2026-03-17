import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import MazeCompletionScreen from "@/components/right-choice-maze/MazeCompletionScreen";
import type { RightChoiceMazeContent } from "@/lib/types";

const mockContent: RightChoiceMazeContent = {
  id: "pp-19c-right-choice-maze",
  ageBand: "6-8",
  gameType: "right-choice-maze",
  route: "/games/primary/right-choice-maze/pp-19c",
  title: "Choose the Helping Path",
  lessonTitle: "Doing Special Things",
  scripture: ["Matthew 25:31-46"],
  keyVerse: "Choose you this day whom ye will serve. — Joshua 24:15",
  summary: "Helpful choices lead the way.",
  startNodeId: "n1",
  nodes: [
    {
      id: "n1",
      mapX: 0,
      mapY: 0,
      promptText: "Help Mrs. Johnson?",
      options: [
        {
          id: "a",
          label: "Help her",
          isCorrect: true,
          nextNodeId: "n2",
          feedbackText: "Good!",
        },
        {
          id: "b",
          label: "Walk away",
          isCorrect: false,
          feedbackText: "Try again.",
        },
      ],
    },
    {
      id: "n2",
      mapX: 1,
      mapY: 0,
      promptText: "Goal reached!",
      options: [
        {
          id: "c",
          label: "Celebrate",
          isCorrect: true,
          feedbackText: "Done!",
        },
        {
          id: "d",
          label: "Nope",
          isCorrect: false,
          feedbackText: "Try.",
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

describe("MazeCompletionScreen", () => {
  it("renders the completion heading", () => {
    render(
      <MazeCompletionScreen
        content={mockContent}
        stars={3}
        mistakesCount={0}
        visitedNodeIds={["n1"]}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText("You Reached the Goal!")).toBeInTheDocument();
  });

  it("renders the star count", () => {
    render(
      <MazeCompletionScreen
        content={mockContent}
        stars={2}
        mistakesCount={1}
        visitedNodeIds={["n1"]}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByLabelText("2 out of 3 stars")).toBeInTheDocument();
  });

  it("renders the key verse", () => {
    render(
      <MazeCompletionScreen
        content={mockContent}
        stars={3}
        mistakesCount={0}
        visitedNodeIds={["n1"]}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(
      screen.getByText(/Choose you this day whom ye will serve/)
    ).toBeInTheDocument();
  });

  it("renders Play Again and Home buttons", () => {
    render(
      <MazeCompletionScreen
        content={mockContent}
        stars={3}
        mistakesCount={0}
        visitedNodeIds={["n1"]}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: /Play Again/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Home/i })
    ).toBeInTheDocument();
  });

  it("calls onRestart when Play Again is clicked", () => {
    const onRestart = vi.fn();
    render(
      <MazeCompletionScreen
        content={mockContent}
        stars={3}
        mistakesCount={0}
        visitedNodeIds={["n1"]}
        onRestart={onRestart}
        onHome={() => {}}
      />
    );
    screen.getByRole("button", { name: /Play Again/i }).click();
    expect(onRestart).toHaveBeenCalledTimes(1);
  });

  it("renders the scripture reference", () => {
    render(
      <MazeCompletionScreen
        content={mockContent}
        stars={3}
        mistakesCount={0}
        visitedNodeIds={["n1"]}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText("Matthew 25:31-46")).toBeInTheDocument();
  });

  it("shows retries count", () => {
    render(
      <MazeCompletionScreen
        content={mockContent}
        stars={1}
        mistakesCount={4}
        visitedNodeIds={["n1"]}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText("Retries")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });
});
