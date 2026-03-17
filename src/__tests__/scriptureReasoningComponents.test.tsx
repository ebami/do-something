import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ScriptureReasoningIntroScreen from "@/components/scripture-reasoning/ScriptureReasoningIntroScreen";
import VerseCardGrid from "@/components/scripture-reasoning/VerseCardGrid";
import SelectedVerseTray from "@/components/scripture-reasoning/SelectedVerseTray";
import ModelAnswerPanel from "@/components/scripture-reasoning/ModelAnswerPanel";
import ReasoningPrompt from "@/components/scripture-reasoning/ReasoningPrompt";
import type { ScriptureReasoningContent, ScriptureReasoningRound, VerseCard } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Mock data                                                          */
/* ------------------------------------------------------------------ */

const mockRound: ScriptureReasoningRound = {
  id: "faith-and-works",
  promptText: "Which verses best support the idea that faith must be seen in action?",
  verseCards: [
    { id: "james", reference: "James 2:15-18", excerpt: "faith without works is dead", isCorrect: true, note: "Directly teaches the point." },
    { id: "matt25", reference: "Matthew 25:40", excerpt: "ye have done it unto me", isCorrect: true, note: "Jesus identifies with acts." },
    { id: "rev12", reference: "Revelation 12:11", excerpt: "overcame him", isCorrect: false, note: "About overcoming, not works." },
  ],
  minCorrectSelections: 2,
  modelAnswer: "James 2 teaches that faith must be accompanied by works.",
  sentenceStarters: ["These verses show that...", "One reason is..."],
};

const mockContent: ScriptureReasoningContent = {
  id: "search-jr-081-scripture-reasoning",
  ageBand: "13-17",
  gameType: "scripture-reasoning",
  route: "/games/search-jr/scripture-reasoning/s-081",
  title: "Reason from the Word",
  lessonTitle: "Feet / The Church Triumphant",
  scripture: ["Matthew 25:31-40", "James 2:15-18"],
  keyVerse: "They overcame him by the blood of the Lamb — Revelation 12:11",
  summary: "Choose Scripture that best supports the truth.",
  rounds: [mockRound],
  scoring: { mode: "mastery", maxScore: 100, hintPenalty: 5 },
};

/* ------------------------------------------------------------------ */
/*  ScriptureReasoningIntroScreen                                      */
/* ------------------------------------------------------------------ */

describe("ScriptureReasoningIntroScreen", () => {
  it("renders the game title", () => {
    render(
      <ScriptureReasoningIntroScreen
        content={mockContent}
        onStartPractice={() => {}}
        onStartChallenge={() => {}}
      />
    );
    expect(screen.getByText("Reason from the Word")).toBeInTheDocument();
  });

  it("renders the scripture badge", () => {
    render(
      <ScriptureReasoningIntroScreen
        content={mockContent}
        onStartPractice={() => {}}
        onStartChallenge={() => {}}
      />
    );
    expect(
      screen.getByText("Matthew 25:31-40, James 2:15-18")
    ).toBeInTheDocument();
  });

  it("renders the key verse", () => {
    render(
      <ScriptureReasoningIntroScreen
        content={mockContent}
        onStartPractice={() => {}}
        onStartChallenge={() => {}}
      />
    );
    expect(screen.getByText(/They overcame him/)).toBeInTheDocument();
  });

  it("renders summary", () => {
    render(
      <ScriptureReasoningIntroScreen
        content={mockContent}
        onStartPractice={() => {}}
        onStartChallenge={() => {}}
      />
    );
    expect(
      screen.getByText("Choose Scripture that best supports the truth.")
    ).toBeInTheDocument();
  });

  it("renders both practice and challenge buttons", () => {
    render(
      <ScriptureReasoningIntroScreen
        content={mockContent}
        onStartPractice={() => {}}
        onStartChallenge={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: /Practice Mode/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Challenge Mode/i })
    ).toBeInTheDocument();
  });

  it("calls onStartPractice when practice button is clicked", async () => {
    const onStartPractice = vi.fn();
    const user = userEvent.setup();
    render(
      <ScriptureReasoningIntroScreen
        content={mockContent}
        onStartPractice={onStartPractice}
        onStartChallenge={() => {}}
      />
    );
    await user.click(screen.getByRole("button", { name: /Practice Mode/i }));
    expect(onStartPractice).toHaveBeenCalledTimes(1);
  });

  it("calls onStartChallenge when challenge button is clicked", async () => {
    const onStartChallenge = vi.fn();
    const user = userEvent.setup();
    render(
      <ScriptureReasoningIntroScreen
        content={mockContent}
        onStartPractice={() => {}}
        onStartChallenge={onStartChallenge}
      />
    );
    await user.click(screen.getByRole("button", { name: /Challenge Mode/i }));
    expect(onStartChallenge).toHaveBeenCalledTimes(1);
  });

  it("renders round count", () => {
    render(
      <ScriptureReasoningIntroScreen
        content={mockContent}
        onStartPractice={() => {}}
        onStartChallenge={() => {}}
      />
    );
    expect(screen.getByText(/1 reasoning round/)).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  ReasoningPrompt                                                    */
/* ------------------------------------------------------------------ */

describe("ReasoningPrompt", () => {
  it("renders the round prompt text", () => {
    render(<ReasoningPrompt round={mockRound} roundIndex={0} totalRounds={5} />);
    expect(
      screen.getByText(/faith must be seen in action/)
    ).toBeInTheDocument();
  });

  it("renders round counter", () => {
    render(<ReasoningPrompt round={mockRound} roundIndex={2} totalRounds={5} />);
    expect(screen.getByText("Round 3 of 5")).toBeInTheDocument();
  });

  it("shows minimum selection count", () => {
    render(<ReasoningPrompt round={mockRound} roundIndex={0} totalRounds={1} />);
    expect(screen.getByText(/Select 2 or more/)).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  VerseCardGrid                                                      */
/* ------------------------------------------------------------------ */

describe("VerseCardGrid", () => {
  it("renders all verse cards", () => {
    render(
      <VerseCardGrid
        cards={mockRound.verseCards}
        selectedIds={new Set()}
        onToggle={() => {}}
      />
    );
    expect(screen.getByText(/James 2:15-18/)).toBeInTheDocument();
    expect(screen.getByText(/Matthew 25:40/)).toBeInTheDocument();
    expect(screen.getByText(/Revelation 12:11/)).toBeInTheDocument();
  });

  it("calls onToggle when a card is clicked", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(
      <VerseCardGrid
        cards={mockRound.verseCards}
        selectedIds={new Set()}
        onToggle={onToggle}
      />
    );
    const jamesCard = screen.getByText(/faith without works is dead/).closest("button");
    expect(jamesCard).toBeTruthy();
    if (jamesCard) await user.click(jamesCard);
    expect(onToggle).toHaveBeenCalledWith("james");
  });

  it("shows selected indicator for selected cards", () => {
    render(
      <VerseCardGrid
        cards={mockRound.verseCards}
        selectedIds={new Set(["james"])}
        onToggle={() => {}}
      />
    );
    expect(screen.getByText("✓ Selected")).toBeInTheDocument();
  });

  it("shows results when showResults is true", () => {
    render(
      <VerseCardGrid
        cards={mockRound.verseCards}
        selectedIds={new Set(["james", "rev12"])}
        onToggle={() => {}}
        showResults
      />
    );
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
    expect(screen.getByText("✗ Distractor")).toBeInTheDocument();
    expect(screen.getByText("Missed")).toBeInTheDocument();
  });

  it("shows teacher notes in teacher mode", () => {
    render(
      <VerseCardGrid
        cards={mockRound.verseCards}
        selectedIds={new Set()}
        onToggle={() => {}}
        teacherMode
      />
    );
    expect(screen.getByText(/Directly teaches the point/)).toBeInTheDocument();
  });

  it("does not show teacher notes when teacher mode is off", () => {
    render(
      <VerseCardGrid
        cards={mockRound.verseCards}
        selectedIds={new Set()}
        onToggle={() => {}}
        teacherMode={false}
      />
    );
    expect(screen.queryByText(/Directly teaches the point/)).not.toBeInTheDocument();
  });

  it("renders all cards as buttons with minimum 44px touch target", () => {
    render(
      <VerseCardGrid
        cards={mockRound.verseCards}
        selectedIds={new Set()}
        onToggle={() => {}}
      />
    );
    const buttons = screen.getAllByRole("button");
    buttons.forEach((btn) => {
      expect(btn.className).toContain("min-h-[44px]");
    });
  });

  it("does not call onToggle when disabled", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(
      <VerseCardGrid
        cards={mockRound.verseCards}
        selectedIds={new Set()}
        onToggle={onToggle}
        disabled
      />
    );
    const card = screen.getByText(/faith without works/).closest("button");
    expect(card).toBeTruthy();
    if (card) await user.click(card);
    expect(onToggle).not.toHaveBeenCalled();
  });
});

/* ------------------------------------------------------------------ */
/*  SelectedVerseTray                                                  */
/* ------------------------------------------------------------------ */

describe("SelectedVerseTray", () => {
  const selectedCards: VerseCard[] = [mockRound.verseCards[0], mockRound.verseCards[1]];

  it("renders empty state when no cards selected", () => {
    render(
      <SelectedVerseTray
        selectedCards={[]}
        anchorCardId={null}
        onSetAnchor={() => {}}
        onRemove={() => {}}
      />
    );
    expect(screen.getByText(/Select verse cards above/)).toBeInTheDocument();
  });

  it("renders selected cards", () => {
    render(
      <SelectedVerseTray
        selectedCards={selectedCards}
        anchorCardId={null}
        onSetAnchor={() => {}}
        onRemove={() => {}}
      />
    );
    expect(screen.getByText(/James 2:15-18/)).toBeInTheDocument();
    expect(screen.getByText(/Matthew 25:40/)).toBeInTheDocument();
  });

  it("calls onSetAnchor when star button is clicked", async () => {
    const onSetAnchor = vi.fn();
    const user = userEvent.setup();
    render(
      <SelectedVerseTray
        selectedCards={selectedCards}
        anchorCardId={null}
        onSetAnchor={onSetAnchor}
        onRemove={() => {}}
      />
    );
    const anchorButtons = screen.getAllByLabelText(/Set .* as leading verse/);
    await user.click(anchorButtons[0]);
    expect(onSetAnchor).toHaveBeenCalledWith("james");
  });

  it("calls onRemove when remove button is clicked", async () => {
    const onRemove = vi.fn();
    const user = userEvent.setup();
    render(
      <SelectedVerseTray
        selectedCards={selectedCards}
        anchorCardId={null}
        onSetAnchor={() => {}}
        onRemove={onRemove}
      />
    );
    const removeButtons = screen.getAllByLabelText(/Remove/);
    await user.click(removeButtons[0]);
    expect(onRemove).toHaveBeenCalledWith("james");
  });
});

/* ------------------------------------------------------------------ */
/*  ModelAnswerPanel                                                   */
/* ------------------------------------------------------------------ */

describe("ModelAnswerPanel", () => {
  it("renders the model answer", () => {
    render(
      <ModelAnswerPanel
        round={mockRound}
        selectedIds={new Set(["james", "matt25"])}
        roundScore={18}
        pointsPerRound={20}
        onContinue={() => {}}
        isLastRound={false}
      />
    );
    expect(screen.getByText(/James 2 teaches/)).toBeInTheDocument();
  });

  it("shows correct selections", () => {
    render(
      <ModelAnswerPanel
        round={mockRound}
        selectedIds={new Set(["james", "matt25"])}
        roundScore={18}
        pointsPerRound={20}
        onContinue={() => {}}
        isLastRound={false}
      />
    );
    expect(screen.getByText("✅ Correct Selections")).toBeInTheDocument();
  });

  it("shows missed verses when not all correct selected", () => {
    render(
      <ModelAnswerPanel
        round={mockRound}
        selectedIds={new Set(["james"])}
        roundScore={10}
        pointsPerRound={20}
        onContinue={() => {}}
        isLastRound={false}
      />
    );
    expect(screen.getByText("📌 Missed Verses")).toBeInTheDocument();
  });

  it("shows distractors selected section", () => {
    render(
      <ModelAnswerPanel
        round={mockRound}
        selectedIds={new Set(["rev12"])}
        roundScore={5}
        pointsPerRound={20}
        onContinue={() => {}}
        isLastRound={false}
      />
    );
    expect(screen.getByText("❌ Distractors Selected")).toBeInTheDocument();
  });

  it("shows Next Round button when not last round", () => {
    render(
      <ModelAnswerPanel
        round={mockRound}
        selectedIds={new Set(["james"])}
        roundScore={10}
        pointsPerRound={20}
        onContinue={() => {}}
        isLastRound={false}
      />
    );
    expect(screen.getByRole("button", { name: /Next Round/i })).toBeInTheDocument();
  });

  it("shows Final Summary button when last round", () => {
    render(
      <ModelAnswerPanel
        round={mockRound}
        selectedIds={new Set(["james"])}
        roundScore={10}
        pointsPerRound={20}
        onContinue={() => {}}
        isLastRound
      />
    );
    expect(screen.getByRole("button", { name: /See Final Summary/i })).toBeInTheDocument();
  });

  it("shows distractor rationale in teacher mode", () => {
    render(
      <ModelAnswerPanel
        round={mockRound}
        selectedIds={new Set(["james"])}
        roundScore={10}
        pointsPerRound={20}
        onContinue={() => {}}
        isLastRound={false}
        teacherMode
      />
    );
    expect(screen.getByText(/Why Distractors Are Weaker/)).toBeInTheDocument();
    expect(screen.getByText(/About overcoming, not works/)).toBeInTheDocument();
  });

  it("calls onContinue when button is clicked", async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();
    render(
      <ModelAnswerPanel
        round={mockRound}
        selectedIds={new Set(["james"])}
        roundScore={10}
        pointsPerRound={20}
        onContinue={onContinue}
        isLastRound={false}
      />
    );
    await user.click(screen.getByRole("button", { name: /Next Round/i }));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });
});
