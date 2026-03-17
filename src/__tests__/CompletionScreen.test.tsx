import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CompletionScreen from "@/components/verse-builder/CompletionScreen";
import type { VerseBuilderContent } from "@/lib/types";

const mockContent: VerseBuilderContent = {
  id: "pp-19c-verse-builder",
  ageBand: "6-8",
  gameType: "verse-builder",
  route: "/games/primary/verse-builder/pp-19c",
  title: "Choose This Day",
  lessonTitle: "Doing Special Things",
  scripture: ["Matthew 25:31-46"],
  keyVerse: "Choose you this day whom ye will serve. — Joshua 24:15",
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

describe("CompletionScreen", () => {
  it("renders the verse text", () => {
    render(
      <CompletionScreen
        content={mockContent}
        stars={3}
        hintUses={0}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getAllByText(/Choose you this day/).length).toBeGreaterThan(0);
  });

  it("renders the correct number of stars", () => {
    render(
      <CompletionScreen
        content={mockContent}
        stars={2}
        hintUses={1}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByLabelText("2 out of 3 stars")).toBeInTheDocument();
  });

  it("shows hint usage count", () => {
    render(
      <CompletionScreen
        content={mockContent}
        stars={1}
        hintUses={5}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders play again and home buttons", () => {
    render(
      <CompletionScreen
        content={mockContent}
        stars={3}
        hintUses={0}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText(/Play Again/)).toBeInTheDocument();
    expect(screen.getByText(/Home/)).toBeInTheDocument();
  });

  it("shows key verse when available", () => {
    render(
      <CompletionScreen
        content={mockContent}
        stars={3}
        hintUses={0}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getAllByText(/Joshua 24:15/).length).toBeGreaterThanOrEqual(2);
  });

  it("shows summary", () => {
    render(
      <CompletionScreen
        content={mockContent}
        stars={3}
        hintUses={0}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(
      screen.getByText("We choose whether we will serve Jesus.")
    ).toBeInTheDocument();
  });
});
