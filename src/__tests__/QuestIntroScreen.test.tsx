import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import QuestIntroScreen from "@/components/missionary-quest/QuestIntroScreen";
import type { MissionaryQuestContent } from "@/lib/types";

const mockContent: MissionaryQuestContent = {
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
        promptText: "What is the best way to help Ariel?",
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
        promptText: "How can you help?",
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
        promptText: "Marcus is alone.",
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
        promptText: "Can you help?",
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

describe("QuestIntroScreen", () => {
  it("renders the game title", () => {
    render(<QuestIntroScreen content={mockContent} onStart={() => {}} />);
    expect(screen.getByText("Mission in Our Town")).toBeInTheDocument();
  });

  it("renders the scripture references", () => {
    render(<QuestIntroScreen content={mockContent} onStart={() => {}} />);
    expect(
      screen.getByText("Matthew 25:31-40, James 2:15-18")
    ).toBeInTheDocument();
  });

  it("renders the summary", () => {
    render(<QuestIntroScreen content={mockContent} onStart={() => {}} />);
    expect(
      screen.getByText("Our feet can serve God right where we live.")
    ).toBeInTheDocument();
  });

  it("renders the key verse", () => {
    render(<QuestIntroScreen content={mockContent} onStart={() => {}} />);
    expect(
      screen.getByText(/How beautiful upon the mountains/)
    ).toBeInTheDocument();
  });

  it("renders the start button", () => {
    render(<QuestIntroScreen content={mockContent} onStart={() => {}} />);
    expect(
      screen.getByRole("button", { name: /Start the Quest/i })
    ).toBeInTheDocument();
  });

  it("calls onStart when start button is clicked", () => {
    const onStart = vi.fn();
    render(<QuestIntroScreen content={mockContent} onStart={onStart} />);
    const button = screen.getByRole("button", { name: /Start the Quest/i });
    button.click();
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it("renders the location count", () => {
    render(<QuestIntroScreen content={mockContent} onStart={() => {}} />);
    expect(screen.getByText("4 missions to complete")).toBeInTheDocument();
  });
});
