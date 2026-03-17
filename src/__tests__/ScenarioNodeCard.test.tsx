import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ScenarioNodeCard from "@/components/faith-decisions/ScenarioNodeCard";
import type { FaithDecisionNode } from "@/lib/types";

const testNode: FaithDecisionNode = {
  id: "n1",
  title: "The Missed Opportunity",
  promptText: "A classmate says church is pointless. What do you do?",
  verseRefs: ["1 Peter 1:8", "Mark 16:20"],
  options: [
    {
      id: "speak",
      label: "Share your testimony respectfully",
      nextNodeId: "n2",
      consequenceText: "You choose witness over silence.",
      reflectionTag: "witness",
      scoreDelta: 2,
    },
    {
      id: "shrug",
      label: "Say nothing and move on",
      nextNodeId: "n3",
      consequenceText: "The moment passes.",
      reflectionTag: "silence",
      scoreDelta: 0,
    },
  ],
};

describe("ScenarioNodeCard", () => {
  it("renders the node title", () => {
    render(
      <ScenarioNodeCard
        node={testNode}
        onSelectOption={() => {}}
      />
    );
    expect(screen.getByText("The Missed Opportunity")).toBeInTheDocument();
  });

  it("renders the prompt text", () => {
    render(
      <ScenarioNodeCard
        node={testNode}
        onSelectOption={() => {}}
      />
    );
    expect(
      screen.getByText("A classmate says church is pointless. What do you do?")
    ).toBeInTheDocument();
  });

  it("renders verse references", () => {
    render(
      <ScenarioNodeCard
        node={testNode}
        onSelectOption={() => {}}
      />
    );
    expect(screen.getByText(/1 Peter 1:8/)).toBeInTheDocument();
    expect(screen.getByText(/Mark 16:20/)).toBeInTheDocument();
  });

  it("renders all choice buttons", () => {
    render(
      <ScenarioNodeCard
        node={testNode}
        onSelectOption={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: /Share your testimony/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Say nothing/i })
    ).toBeInTheDocument();
  });

  it("calls onSelectOption when a choice is clicked", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <ScenarioNodeCard
        node={testNode}
        onSelectOption={onSelect}
      />
    );
    await user.click(
      screen.getByRole("button", { name: /Share your testimony/i })
    );
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(testNode.options[0]);
  });

  it("shows score deltas in teacher mode", () => {
    render(
      <ScenarioNodeCard
        node={testNode}
        onSelectOption={() => {}}
        teacherMode
      />
    );
    expect(screen.getByText(/score: 2/)).toBeInTheDocument();
    expect(screen.getByText(/score: 0/)).toBeInTheDocument();
  });

  it("does not show score deltas when teacher mode is off", () => {
    render(
      <ScenarioNodeCard
        node={testNode}
        onSelectOption={() => {}}
        teacherMode={false}
      />
    );
    expect(screen.queryByText(/score: 2/)).not.toBeInTheDocument();
  });

  it("renders all buttons with minimum 44px touch target", () => {
    render(
      <ScenarioNodeCard
        node={testNode}
        onSelectOption={() => {}}
      />
    );
    const buttons = screen.getAllByRole("button");
    buttons.forEach((btn) => {
      expect(btn.className).toContain("min-h-[44px]");
    });
  });
});
