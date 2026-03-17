import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import IntroScreen from "@/components/verse-builder/IntroScreen";
import type { VerseBuilderContent } from "@/lib/types";

const mockContent: VerseBuilderContent = {
  id: "pp-19c-verse-builder",
  ageBand: "6-8",
  gameType: "verse-builder",
  route: "/games/primary/verse-builder/pp-19c",
  title: "Choose This Day",
  lessonTitle: "Doing Special Things",
  scripture: ["Matthew 25:31-46"],
  summary: "We choose whether we will serve Jesus.",
  verse: {
    text: "Choose you this day whom ye will serve.",
    reference: "Joshua 24:15",
    chunksEasy: ["Choose you", "this day", "whom ye", "will serve."],
    chunksStandard: ["Choose", "you", "this", "day", "whom", "ye", "will", "serve."],
    lockedChunkIndexes: [0],
  },
  scoring: { mode: "stars", maxStars: 3, hintPenalty: 1, timeBonus: false },
};

describe("IntroScreen", () => {
  it("renders the verse text and reference", () => {
    render(
      <IntroScreen content={mockContent} onSelectDifficulty={() => {}} />
    );
    expect(screen.getByText(/Choose you this day/)).toBeInTheDocument();
    expect(screen.getByText(/Joshua 24:15/)).toBeInTheDocument();
  });

  it("renders the title and summary", () => {
    render(
      <IntroScreen content={mockContent} onSelectDifficulty={() => {}} />
    );
    expect(screen.getByText("Choose This Day")).toBeInTheDocument();
    expect(
      screen.getByText("We choose whether we will serve Jesus.")
    ).toBeInTheDocument();
  });

  it("renders difficulty buttons", () => {
    render(
      <IntroScreen content={mockContent} onSelectDifficulty={() => {}} />
    );
    expect(screen.getByText("Easy")).toBeInTheDocument();
    expect(screen.getByText("Standard")).toBeInTheDocument();
  });

  it("calls onSelectDifficulty with 'easy' when easy clicked", async () => {
    const user = userEvent.setup();
    const handler = vi.fn();
    render(<IntroScreen content={mockContent} onSelectDifficulty={handler} />);
    await user.click(screen.getByText("Easy"));
    expect(handler).toHaveBeenCalledWith("easy");
  });

  it("calls onSelectDifficulty with 'standard' when standard clicked", async () => {
    const user = userEvent.setup();
    const handler = vi.fn();
    render(<IntroScreen content={mockContent} onSelectDifficulty={handler} />);
    await user.click(screen.getByText("Standard"));
    expect(handler).toHaveBeenCalledWith("standard");
  });
});
