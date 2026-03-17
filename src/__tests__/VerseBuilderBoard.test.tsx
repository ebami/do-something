import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import VerseBuilderBoard from "@/components/verse-builder/VerseBuilderBoard";
import type { VerseBuilderContent } from "@/lib/types";
import { clearEventBuffer, getEventBuffer } from "@/lib/analytics";

const mockContent: VerseBuilderContent = {
  id: "test-board",
  ageBand: "6-8",
  gameType: "verse-builder",
  route: "/games/primary/verse-builder/test",
  title: "Test",
  lessonTitle: "Test Lesson",
  scripture: ["Gen 1:1"],
  summary: "Test summary",
  verse: {
    text: "In the beginning God created.",
    reference: "Genesis 1:1",
    chunksEasy: ["In the", "beginning", "God created."],
    chunksStandard: ["In", "the", "beginning", "God", "created."],
    lockedChunkIndexes: [0],
  },
};

describe("VerseBuilderBoard – easy mode", () => {
  beforeEach(() => {
    clearEventBuffer();
  });

  it("renders the verse reference", () => {
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={false}
        onComplete={() => {}}
      />
    );
    expect(screen.getByText("Genesis 1:1")).toBeInTheDocument();
  });

  it("pre-fills locked chunks", () => {
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={false}
        onComplete={() => {}}
      />
    );
    // Slot 0 is locked and should show "In the"
    expect(screen.getByLabelText("Slot 1: In the")).toBeInTheDocument();
  });

  it("shows tray items for non-locked chunks", () => {
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={false}
        onComplete={() => {}}
      />
    );
    // "beginning" and "God created." should be in the tray
    expect(screen.getByText("beginning")).toBeInTheDocument();
    expect(screen.getByText("God created.")).toBeInTheDocument();
  });

  it("places a correct chunk on click", async () => {
    const user = userEvent.setup();
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={false}
        onComplete={() => {}}
      />
    );
    // Next empty slot is index 1, expecting "beginning"
    await user.click(screen.getByText("beginning"));
    expect(screen.getByLabelText("Slot 2: beginning")).toBeInTheDocument();
  });

  it("does not place an incorrect chunk", async () => {
    const user = userEvent.setup();
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={false}
        onComplete={() => {}}
      />
    );
    // Next slot expects "beginning" but we click "God created."
    await user.click(screen.getByText("God created."));
    // Slot 2 should still be empty
    expect(
      screen.getByLabelText("Slot 2: empty (next)")
    ).toBeInTheDocument();
  });

  it("calls onComplete when all chunks placed", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={false}
        onComplete={onComplete}
      />
    );
    // Place "beginning" then "God created."
    await user.click(screen.getByText("beginning"));
    await user.click(screen.getByText("God created."));
    expect(onComplete).toHaveBeenCalledWith(0); // 0 hints
  });

  it("hint reveals the next correct chunk", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={false}
        onComplete={onComplete}
      />
    );
    // Use hint twice to complete
    const hintBtn = screen.getByText(/Hint/);
    await user.click(hintBtn);
    await user.click(hintBtn);
    expect(onComplete).toHaveBeenCalledWith(2);
  });

  it("fires analytics events on placement", async () => {
    const user = userEvent.setup();
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={false}
        onComplete={() => {}}
      />
    );
    await user.click(screen.getByText("beginning"));
    const events = getEventBuffer();
    const placed = events.find(
      (e) => e.name === "verse_builder_chunk_placed"
    );
    expect(placed).toBeDefined();
  });
});

describe("VerseBuilderBoard – teacher mode", () => {
  it("shows the answer key when teacher mode is on", () => {
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={true}
        onComplete={() => {}}
      />
    );
    expect(screen.getByText(/Answer Key/)).toBeInTheDocument();
  });

  it("hides the answer key when teacher mode is off", () => {
    render(
      <VerseBuilderBoard
        content={mockContent}
        difficulty="easy"
        teacherMode={false}
        onComplete={() => {}}
      />
    );
    expect(screen.queryByText(/Answer Key/)).not.toBeInTheDocument();
  });
});
