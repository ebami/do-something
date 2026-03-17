import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import MazeIntroScreen from "@/components/right-choice-maze/MazeIntroScreen";
import type { RightChoiceMazeContent } from "@/lib/types";

const mockContent: RightChoiceMazeContent = {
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
      promptText: "Test question?",
      options: [
        {
          id: "a",
          label: "Yes",
          isCorrect: true,
          nextNodeId: "n2",
          feedbackText: "Correct!",
        },
        {
          id: "b",
          label: "No",
          isCorrect: false,
          feedbackText: "Try again.",
        },
      ],
    },
    {
      id: "n2",
      mapX: 1,
      mapY: 0,
      promptText: "Goal!",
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

describe("MazeIntroScreen", () => {
  it("renders the game title", () => {
    render(<MazeIntroScreen content={mockContent} onStart={() => {}} />);
    expect(screen.getByText("Choose the Helping Path")).toBeInTheDocument();
  });

  it("renders the scripture reference", () => {
    render(<MazeIntroScreen content={mockContent} onStart={() => {}} />);
    expect(screen.getByText("Matthew 25:31-46")).toBeInTheDocument();
  });

  it("renders the summary", () => {
    render(<MazeIntroScreen content={mockContent} onStart={() => {}} />);
    expect(
      screen.getByText("Helpful choices lead the way.")
    ).toBeInTheDocument();
  });

  it("renders the key verse", () => {
    render(<MazeIntroScreen content={mockContent} onStart={() => {}} />);
    expect(
      screen.getByText(
        /Choose you this day whom ye will serve/
      )
    ).toBeInTheDocument();
  });

  it("renders the start button", () => {
    render(<MazeIntroScreen content={mockContent} onStart={() => {}} />);
    expect(
      screen.getByRole("button", { name: /Start the Maze/i })
    ).toBeInTheDocument();
  });

  it("calls onStart when start button is clicked", async () => {
    const onStart = vi.fn();
    render(<MazeIntroScreen content={mockContent} onStart={onStart} />);
    const button = screen.getByRole("button", { name: /Start the Maze/i });
    button.click();
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
