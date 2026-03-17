import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DecisionCard from "@/components/right-choice-maze/DecisionCard";
import type { MazeNode } from "@/lib/types";

const testNode: MazeNode = {
  id: "n1",
  mapX: 0,
  mapY: 0,
  promptText: "Mrs. Johnson dropped her groceries. What should Sammy do?",
  options: [
    {
      id: "help",
      label: "Help her",
      isCorrect: true,
      nextNodeId: "n2",
      feedbackText: "Yes! Helping others pleases Jesus.",
    },
    {
      id: "leave",
      label: "Walk away",
      isCorrect: false,
      feedbackText: "Try again. The lesson shows Sammy helping.",
    },
  ],
};

describe("DecisionCard", () => {
  it("renders the scenario prompt", () => {
    render(
      <DecisionCard
        node={testNode}
        teacherMode={false}
        onCorrectChoice={() => {}}
        onWrongChoice={() => {}}
      />
    );
    expect(
      screen.getByText(
        "Mrs. Johnson dropped her groceries. What should Sammy do?"
      )
    ).toBeInTheDocument();
  });

  it("renders both choice buttons", () => {
    render(
      <DecisionCard
        node={testNode}
        teacherMode={false}
        onCorrectChoice={() => {}}
        onWrongChoice={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: "Help her" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Walk away" })
    ).toBeInTheDocument();
  });

  it("shows feedback when a wrong choice is made", async () => {
    const user = userEvent.setup();
    const onWrong = vi.fn();
    render(
      <DecisionCard
        node={testNode}
        teacherMode={false}
        onCorrectChoice={() => {}}
        onWrongChoice={onWrong}
      />
    );
    await user.click(screen.getByRole("button", { name: "Walk away" }));
    expect(
      screen.getByText("Try again. The lesson shows Sammy helping.")
    ).toBeInTheDocument();
    expect(onWrong).toHaveBeenCalledTimes(1);
  });

  it("shows a Try Again button after wrong answer", async () => {
    const user = userEvent.setup();
    render(
      <DecisionCard
        node={testNode}
        teacherMode={false}
        onCorrectChoice={() => {}}
        onWrongChoice={() => {}}
      />
    );
    await user.click(screen.getByRole("button", { name: "Walk away" }));
    expect(
      screen.getByRole("button", { name: /Try Again/i })
    ).toBeInTheDocument();
  });

  it("shows correct feedback on right answer", async () => {
    const user = userEvent.setup();
    const onCorrect = vi.fn();
    render(
      <DecisionCard
        node={testNode}
        teacherMode={false}
        onCorrectChoice={onCorrect}
        onWrongChoice={() => {}}
      />
    );
    await user.click(screen.getByRole("button", { name: "Help her" }));
    expect(
      screen.getByText("Yes! Helping others pleases Jesus.")
    ).toBeInTheDocument();
  });

  it("shows teacher mode info when enabled", () => {
    render(
      <DecisionCard
        node={testNode}
        teacherMode={true}
        onCorrectChoice={() => {}}
        onWrongChoice={() => {}}
      />
    );
    expect(screen.getByText(/Teacher Mode/)).toBeInTheDocument();
    // "Help her" appears in both the teacher reveal and the choice button
    expect(screen.getAllByText(/Help her/).length).toBeGreaterThanOrEqual(1);
  });
});
