import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import QuestSummary from "@/components/missionary-quest/QuestSummary";
import type { MissionaryQuestContent } from "@/lib/types";

const mockContent: MissionaryQuestContent = {
  id: "answer-081-missionary-quest",
  ageBand: "9-12",
  gameType: "missionary-quest",
  route: "/games/answer/missionary-quest/a-081",
  title: "Mission in Our Town",
  lessonTitle: "Hometown Missionaries",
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
        promptText: "Help Ariel?",
        verseRefs: ["Matthew 25:40"],
        options: [
          { id: "ride", label: "Offer a ride", isCorrect: true },
          { id: "ignore", label: "Do nothing", isCorrect: false },
        ],
        resolutionText: "Practical help opens a way.",
      },
    },
    {
      id: "elderly-home",
      name: "Mrs. Henderson's House",
      description: "Elderly neighbor is lonely.",
      npcName: "Mrs. Henderson",
      task: {
        id: "visit-elderly",
        type: "choice",
        promptText: "Visit?",
        verseRefs: ["Matthew 25:36"],
        options: [
          { id: "visit", label: "Visit her", isCorrect: true },
          { id: "wave", label: "Wave", isCorrect: false },
        ],
        resolutionText: "Visiting shows love.",
      },
    },
    {
      id: "park",
      name: "City Park",
      description: "A kid is alone.",
      npcName: "Marcus",
      task: {
        id: "encourage-kid",
        type: "choice",
        promptText: "Help Marcus?",
        verseRefs: ["James 2:15-16"],
        options: [
          { id: "invite", label: "Invite", isCorrect: true },
          { id: "walk", label: "Walk by", isCorrect: false },
        ],
        resolutionText: "Reaching out shows love.",
      },
    },
    {
      id: "food-pantry",
      name: "Food Pantry",
      description: "Needs volunteers.",
      npcName: "Pastor Williams",
      task: {
        id: "serve-pantry",
        type: "choice",
        promptText: "Help?",
        verseRefs: ["James 2:17"],
        options: [
          { id: "help", label: "Help!", isCorrect: true },
          { id: "busy", label: "Too busy", isCorrect: false },
        ],
        resolutionText: "Feeding the hungry serves Jesus.",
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

describe("QuestSummary", () => {
  const allCompleted = ["neighbor-house", "elderly-home", "park", "food-pantry"];

  it("renders the completion heading when all missions done", () => {
    render(
      <QuestSummary
        content={mockContent}
        completedIds={allCompleted}
        score={120}
        hintUses={0}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText("Quest Complete!")).toBeInTheDocument();
  });

  it("renders partial heading when not all missions done", () => {
    render(
      <QuestSummary
        content={mockContent}
        completedIds={["neighbor-house"]}
        score={24}
        hintUses={0}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText("Mission Summary")).toBeInTheDocument();
  });

  it("renders the key verse", () => {
    render(
      <QuestSummary
        content={mockContent}
        completedIds={allCompleted}
        score={120}
        hintUses={0}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(
      screen.getByText(/How beautiful upon the mountains/)
    ).toBeInTheDocument();
  });

  it("renders completed location names", () => {
    render(
      <QuestSummary
        content={mockContent}
        completedIds={allCompleted}
        score={120}
        hintUses={0}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText(/Ariel's House/)).toBeInTheDocument();
    expect(screen.getByText(/Mrs. Henderson's House/)).toBeInTheDocument();
  });

  it("renders play again and home buttons", () => {
    render(
      <QuestSummary
        content={mockContent}
        completedIds={allCompleted}
        score={120}
        hintUses={0}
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

  it("calls onRestart when play again is clicked", () => {
    const onRestart = vi.fn();
    render(
      <QuestSummary
        content={mockContent}
        completedIds={allCompleted}
        score={120}
        hintUses={0}
        onRestart={onRestart}
        onHome={() => {}}
      />
    );
    screen.getByRole("button", { name: /Play Again/i }).click();
    expect(onRestart).toHaveBeenCalledTimes(1);
  });

  it("displays the score", () => {
    render(
      <QuestSummary
        content={mockContent}
        completedIds={allCompleted}
        score={110}
        hintUses={2}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(screen.getByText("110")).toBeInTheDocument();
  });

  it("displays scripture references", () => {
    render(
      <QuestSummary
        content={mockContent}
        completedIds={allCompleted}
        score={120}
        hintUses={0}
        onRestart={() => {}}
        onHome={() => {}}
      />
    );
    expect(
      screen.getByText("Matthew 25:31-40, James 2:15-18")
    ).toBeInTheDocument();
  });
});
