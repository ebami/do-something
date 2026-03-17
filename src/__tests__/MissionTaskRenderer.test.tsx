import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MissionTaskRenderer from "@/components/missionary-quest/MissionTaskRenderer";
import type { MissionTask } from "@/lib/types";

const mockTask: MissionTask = {
  id: "offer-ride",
  type: "choice",
  promptText: "What is the best way to help Ariel come to Sunday school?",
  verseRefs: ["Matthew 25:40"],
  options: [
    { id: "ride", label: "Offer a ride", isCorrect: true },
    { id: "ignore", label: "Do nothing", isCorrect: false },
  ],
  resolutionText:
    "Practical help can open a way for someone to come closer to God.",
};

describe("MissionTaskRenderer", () => {
  it("renders the task prompt", () => {
    render(
      <MissionTaskRenderer
        task={mockTask}
        teacherMode={false}
        onComplete={() => {}}
        onWrongChoice={() => {}}
        onHintUsed={() => {}}
      />
    );
    expect(
      screen.getByText(
        "What is the best way to help Ariel come to Sunday school?"
      )
    ).toBeInTheDocument();
  });

  it("renders the verse reference", () => {
    render(
      <MissionTaskRenderer
        task={mockTask}
        teacherMode={false}
        onComplete={() => {}}
        onWrongChoice={() => {}}
        onHintUsed={() => {}}
      />
    );
    expect(screen.getByText(/Matthew 25:40/)).toBeInTheDocument();
  });

  it("renders choice buttons", () => {
    render(
      <MissionTaskRenderer
        task={mockTask}
        teacherMode={false}
        onComplete={() => {}}
        onWrongChoice={() => {}}
        onHintUsed={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: "Offer a ride" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Do nothing" })
    ).toBeInTheDocument();
  });

  it("calls onWrongChoice when wrong option is selected", async () => {
    const onWrongChoice = vi.fn();
    const user = userEvent.setup();
    render(
      <MissionTaskRenderer
        task={mockTask}
        teacherMode={false}
        onComplete={() => {}}
        onWrongChoice={onWrongChoice}
        onHintUsed={() => {}}
      />
    );
    await user.click(screen.getByRole("button", { name: "Do nothing" }));
    expect(onWrongChoice).toHaveBeenCalledTimes(1);
  });

  it("shows wrong feedback and retry button on wrong choice", async () => {
    const user = userEvent.setup();
    render(
      <MissionTaskRenderer
        task={mockTask}
        teacherMode={false}
        onComplete={() => {}}
        onWrongChoice={() => {}}
        onHintUsed={() => {}}
      />
    );
    await user.click(screen.getByRole("button", { name: "Do nothing" }));
    expect(
      screen.getByRole("button", { name: /Try Again/i })
    ).toBeInTheDocument();
  });

  it("renders hint button", () => {
    render(
      <MissionTaskRenderer
        task={mockTask}
        teacherMode={false}
        onComplete={() => {}}
        onWrongChoice={() => {}}
        onHintUsed={() => {}}
      />
    );
    expect(
      screen.getByRole("button", { name: /Need a Hint/i })
    ).toBeInTheDocument();
  });

  it("calls onHintUsed when hint button is clicked", async () => {
    const onHintUsed = vi.fn();
    const user = userEvent.setup();
    render(
      <MissionTaskRenderer
        task={mockTask}
        teacherMode={false}
        onComplete={() => {}}
        onWrongChoice={() => {}}
        onHintUsed={onHintUsed}
      />
    );
    await user.click(screen.getByRole("button", { name: /Need a Hint/i }));
    expect(onHintUsed).toHaveBeenCalledTimes(1);
  });

  it("shows teacher mode answer when teacherMode is true", () => {
    render(
      <MissionTaskRenderer
        task={mockTask}
        teacherMode={true}
        onComplete={() => {}}
        onWrongChoice={() => {}}
        onHintUsed={() => {}}
      />
    );
    expect(screen.getByText(/Teacher Mode/)).toBeInTheDocument();
    // The correct answer label appears in the teacher panel
    expect(screen.getByText(/Correct answer:/)).toBeInTheDocument();
  });
});
