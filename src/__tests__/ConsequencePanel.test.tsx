import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConsequencePanel from "@/components/faith-decisions/ConsequencePanel";
import type { FaithDecisionOption, FaithDecisionNode } from "@/lib/types";

const testNode: FaithDecisionNode = {
  id: "n1",
  title: "The Missed Opportunity",
  promptText: "A classmate says church is pointless.",
  verseRefs: ["1 Peter 1:8", "Mark 16:20"],
  options: [],
};

const positiveOption: FaithDecisionOption = {
  id: "speak",
  label: "Share your testimony",
  nextNodeId: "n2",
  consequenceText: "You choose witness over silence.",
  reflectionTag: "witness",
  scoreDelta: 2,
};

const neutralOption: FaithDecisionOption = {
  id: "shrug",
  label: "Say nothing",
  nextNodeId: "n3",
  consequenceText: "The moment passes.",
  reflectionTag: "silence",
  scoreDelta: 0,
};

describe("ConsequencePanel", () => {
  it("renders the consequence text", () => {
    render(
      <ConsequencePanel
        option={positiveOption}
        node={testNode}
        isEnding={false}
        onContinue={() => {}}
      />
    );
    expect(
      screen.getByText("You choose witness over silence.")
    ).toBeInTheDocument();
  });

  it("shows Strong Choice label for positive score delta", () => {
    render(
      <ConsequencePanel
        option={positiveOption}
        node={testNode}
        isEnding={false}
        onContinue={() => {}}
      />
    );
    expect(screen.getByText("Strong Choice")).toBeInTheDocument();
  });

  it("shows Something to Think About label for zero/negative score delta", () => {
    render(
      <ConsequencePanel
        option={neutralOption}
        node={testNode}
        isEnding={false}
        onContinue={() => {}}
      />
    );
    expect(
      screen.getByText("Something to Think About")
    ).toBeInTheDocument();
  });

  it("renders verse references", () => {
    render(
      <ConsequencePanel
        option={positiveOption}
        node={testNode}
        isEnding={false}
        onContinue={() => {}}
      />
    );
    expect(screen.getByText("1 Peter 1:8; Mark 16:20")).toBeInTheDocument();
  });

  it("renders reflection tag chip", () => {
    render(
      <ConsequencePanel
        option={positiveOption}
        node={testNode}
        isEnding={false}
        onContinue={() => {}}
      />
    );
    expect(screen.getByText("witness")).toBeInTheDocument();
  });

  it("shows Continue button when not ending", () => {
    render(
      <ConsequencePanel
        option={positiveOption}
        node={testNode}
        isEnding={false}
        onContinue={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: /Continue/i })
    ).toBeInTheDocument();
  });

  it("shows path summary button when is ending", () => {
    render(
      <ConsequencePanel
        option={positiveOption}
        node={testNode}
        isEnding={true}
        onContinue={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: /See Your Path Summary/i })
    ).toBeInTheDocument();
  });

  it("calls onContinue when button is clicked", async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();
    render(
      <ConsequencePanel
        option={positiveOption}
        node={testNode}
        isEnding={false}
        onContinue={onContinue}
      />
    );
    await user.click(screen.getByRole("button", { name: /Continue/i }));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });
});
