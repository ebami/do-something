import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import FaithDecisionsIntroScreen from "@/components/faith-decisions/FaithDecisionsIntroScreen";
import type { FaithDecisionsContent } from "@/lib/types";

const mockContent: FaithDecisionsContent = {
  id: "search-jr-081-faith-decisions",
  ageBand: "13-17",
  gameType: "faith-decisions",
  route: "/games/search-jr/faith-decisions/s-081",
  title: "Feet in Action",
  lessonTitle: "Feet",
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
        { id: "a", label: "Option A", nextNodeId: "n1", consequenceText: "Good.", scoreDelta: 2 },
        { id: "b", label: "Option B", nextNodeId: "n1", consequenceText: "Okay.", scoreDelta: 0 },
      ],
      isEnding: true,
    },
  ],
  reflectionPrompts: ["Which was hardest?"],
  scoring: { mode: "mastery", maxScore: 20 },
};

describe("FaithDecisionsIntroScreen", () => {
  it("renders the game title", () => {
    render(
      <FaithDecisionsIntroScreen content={mockContent} onStart={() => {}} />
    );
    expect(screen.getByText("Feet in Action")).toBeInTheDocument();
  });

  it("renders the scripture badge", () => {
    render(
      <FaithDecisionsIntroScreen content={mockContent} onStart={() => {}} />
    );
    expect(
      screen.getByText("Matthew 25:31-40, James 2:15-18")
    ).toBeInTheDocument();
  });

  it("renders the key verse", () => {
    render(
      <FaithDecisionsIntroScreen content={mockContent} onStart={() => {}} />
    );
    expect(
      screen.getByText(/And they went forth/)
    ).toBeInTheDocument();
  });

  it("renders summary", () => {
    render(
      <FaithDecisionsIntroScreen content={mockContent} onStart={() => {}} />
    );
    expect(
      screen.getByText("Faith should move us to action.")
    ).toBeInTheDocument();
  });

  it("renders start button", () => {
    render(
      <FaithDecisionsIntroScreen content={mockContent} onStart={() => {}} />
    );
    expect(
      screen.getByRole("button", { name: /Begin Your Journey/i })
    ).toBeInTheDocument();
  });

  it("calls onStart when button is clicked", async () => {
    const onStart = vi.fn();
    const { default: userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    render(
      <FaithDecisionsIntroScreen content={mockContent} onStart={onStart} />
    );
    await user.click(
      screen.getByRole("button", { name: /Begin Your Journey/i })
    );
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it("renders node count", () => {
    render(
      <FaithDecisionsIntroScreen content={mockContent} onStart={() => {}} />
    );
    expect(screen.getByText(/1 scenarios? to navigate/)).toBeInTheDocument();
  });
});
