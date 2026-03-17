import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";

import GrowthSimIntroScreen from "@/components/spiritual-growth-sim/GrowthSimIntroScreen";
import EventCard from "@/components/spiritual-growth-sim/EventCard";
import ChoiceImpactPanel from "@/components/spiritual-growth-sim/ChoiceImpactPanel";
import AttributeDashboard from "@/components/spiritual-growth-sim/AttributeDashboard";
import DebriefReport from "@/components/spiritual-growth-sim/DebriefReport";
import GrowthSimTeacherPanel from "@/components/spiritual-growth-sim/GrowthSimTeacherPanel";

import type {
  SpiritualGrowthSimContent,
  SpiritualGrowthEvent,
  SpiritualGrowthOption,
  SpiritualGrowthAttribute,
} from "@/lib/types";
import type { EventChoice } from "@/components/spiritual-growth-sim/DebriefReport";

/* ------------------------------------------------------------------ */
/*  Mock content                                                        */
/* ------------------------------------------------------------------ */

const mockAttributes: SpiritualGrowthAttribute[] = [
  { id: "faith", label: "Faith", start: 5, min: 0, max: 10 },
  { id: "compassion", label: "Compassion", start: 5, min: 0, max: 10 },
  { id: "readiness", label: "Readiness", start: 5, min: 0, max: 10 },
];

const mockEvent: SpiritualGrowthEvent = {
  id: "neighbor-need",
  day: 2,
  title: "A Neighbor Needs Help",
  promptText: "A neighbor calls needing practical help.",
  verseRefs: ["Matthew 25:40", "James 2:15-18"],
  options: [
    {
      id: "help-now",
      label: "Go help now",
      attributeEffects: { compassion: 2, readiness: 1 },
      resultText: "Service strengthened compassion.",
    },
    {
      id: "delay",
      label: "Delay until later",
      attributeEffects: { compassion: -1 },
      resultText: "The need was not met.",
    },
  ],
};

function makeEvents(): SpiritualGrowthEvent[] {
  return Array.from({ length: 8 }, (_, i) => ({
    id: `event-${i + 1}`,
    day: (i % 7) + 1,
    title: `Event ${i + 1}`,
    promptText: `Prompt for event ${i + 1}.`,
    verseRefs: ["Matthew 25:40"],
    options: [
      {
        id: `opt-${i + 1}-a`,
        label: "Positive choice",
        attributeEffects: { faith: 1 },
        resultText: "Positive outcome.",
      },
      {
        id: `opt-${i + 1}-b`,
        label: "Negative choice",
        attributeEffects: { faith: -1 },
        resultText: "Negative outcome.",
      },
    ],
  }));
}

const mockContent: SpiritualGrowthSimContent = {
  id: "search-sr-081-spiritual-growth-sim",
  ageBand: "18+",
  gameType: "spiritual-growth-simulator",
  route: "/games/search-sr/spiritual-growth-sim/sr-081",
  title: "Walk Worthily",
  lessonTitle: "Feet / The Church Triumphant",
  scripture: ["Matthew 25:31-40", "James 2:15-18", "Revelation 21:7"],
  keyVerse: "He that overcometh shall inherit all things — Revelation 21:7",
  summary: "Daily choices shape spiritual growth.",
  attributes: mockAttributes,
  events: makeEvents(),
  debriefPrompts: [
    "Which priorities shaped your week?",
    "What would you change?",
  ],
  scoring: { mode: "mastery", maxScore: 100, hintPenalty: 0 },
};

/* ------------------------------------------------------------------ */
/*  GrowthSimIntroScreen                                                */
/* ------------------------------------------------------------------ */

describe("GrowthSimIntroScreen", () => {
  it("renders title, scripture, and summary", () => {
    const onStart = vi.fn();
    render(<GrowthSimIntroScreen content={mockContent} onStart={onStart} />);

    expect(screen.getByText("Walk Worthily")).toBeTruthy();
    expect(screen.getByText(/Daily choices shape/)).toBeTruthy();
    expect(screen.getByText(/Matthew 25:31-40/)).toBeTruthy();
  });

  it("renders key verse", () => {
    const onStart = vi.fn();
    render(<GrowthSimIntroScreen content={mockContent} onStart={onStart} />);
    expect(screen.getByText(/overcometh/)).toBeTruthy();
  });

  it("renders starting attributes", () => {
    const onStart = vi.fn();
    render(<GrowthSimIntroScreen content={mockContent} onStart={onStart} />);
    expect(screen.getByText("Faith")).toBeTruthy();
    expect(screen.getByText("Compassion")).toBeTruthy();
    expect(screen.getByText("Readiness")).toBeTruthy();
  });

  it("calls onStart when begin button is clicked", () => {
    const onStart = vi.fn();
    render(<GrowthSimIntroScreen content={mockContent} onStart={onStart} />);
    fireEvent.click(screen.getByText("Begin Your Week"));
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});

/* ------------------------------------------------------------------ */
/*  EventCard                                                           */
/* ------------------------------------------------------------------ */

describe("EventCard", () => {
  it("renders event title and prompt", () => {
    const onSelectOption = vi.fn();
    render(
      <EventCard
        event={mockEvent}
        eventIndex={0}
        totalEvents={8}
        onSelectOption={onSelectOption}
      />
    );
    expect(screen.getByText("A Neighbor Needs Help")).toBeTruthy();
    expect(screen.getByText(/neighbor calls/)).toBeTruthy();
  });

  it("renders all options as buttons", () => {
    const onSelectOption = vi.fn();
    render(
      <EventCard
        event={mockEvent}
        eventIndex={0}
        totalEvents={8}
        onSelectOption={onSelectOption}
      />
    );
    expect(screen.getByText("Go help now")).toBeTruthy();
    expect(screen.getByText("Delay until later")).toBeTruthy();
  });

  it("calls onSelectOption when an option is clicked", () => {
    const onSelectOption = vi.fn();
    render(
      <EventCard
        event={mockEvent}
        eventIndex={0}
        totalEvents={8}
        onSelectOption={onSelectOption}
      />
    );
    fireEvent.click(screen.getByText("Go help now"));
    expect(onSelectOption).toHaveBeenCalledWith(mockEvent.options[0]);
  });

  it("renders verse references", () => {
    const onSelectOption = vi.fn();
    render(
      <EventCard
        event={mockEvent}
        eventIndex={0}
        totalEvents={8}
        onSelectOption={onSelectOption}
      />
    );
    expect(screen.getByText(/Matthew 25:40/)).toBeTruthy();
    expect(screen.getByText(/James 2:15-18/)).toBeTruthy();
  });

  it("renders day badge", () => {
    const onSelectOption = vi.fn();
    render(
      <EventCard
        event={mockEvent}
        eventIndex={0}
        totalEvents={8}
        onSelectOption={onSelectOption}
      />
    );
    expect(screen.getByText("Day 2")).toBeTruthy();
  });
});

/* ------------------------------------------------------------------ */
/*  ChoiceImpactPanel                                                   */
/* ------------------------------------------------------------------ */

describe("ChoiceImpactPanel", () => {
  const option: SpiritualGrowthOption = {
    id: "help-now",
    label: "Go help now",
    attributeEffects: { compassion: 2, readiness: 1 },
    resultText: "Service strengthened compassion.",
  };

  it("renders result text", () => {
    const onContinue = vi.fn();
    render(
      <ChoiceImpactPanel
        chosenOption={option}
        attributes={mockAttributes}
        currentValues={{ faith: 5, compassion: 7, readiness: 6 }}
        onContinue={onContinue}
        isLastEvent={false}
      />
    );
    expect(screen.getByText("Service strengthened compassion.")).toBeTruthy();
  });

  it("shows continue button for non-last events", () => {
    const onContinue = vi.fn();
    render(
      <ChoiceImpactPanel
        chosenOption={option}
        attributes={mockAttributes}
        currentValues={{ faith: 5, compassion: 7, readiness: 6 }}
        onContinue={onContinue}
        isLastEvent={false}
      />
    );
    expect(screen.getByText("Continue to Next Event")).toBeTruthy();
  });

  it("shows summary button for last event", () => {
    const onContinue = vi.fn();
    render(
      <ChoiceImpactPanel
        chosenOption={option}
        attributes={mockAttributes}
        currentValues={{ faith: 5, compassion: 7, readiness: 6 }}
        onContinue={onContinue}
        isLastEvent={true}
      />
    );
    expect(screen.getByText("View Your Week Summary")).toBeTruthy();
  });

  it("calls onContinue when clicked", () => {
    const onContinue = vi.fn();
    render(
      <ChoiceImpactPanel
        chosenOption={option}
        attributes={mockAttributes}
        currentValues={{ faith: 5, compassion: 7, readiness: 6 }}
        onContinue={onContinue}
        isLastEvent={false}
      />
    );
    fireEvent.click(screen.getByText("Continue to Next Event"));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });
});

/* ------------------------------------------------------------------ */
/*  AttributeDashboard                                                  */
/* ------------------------------------------------------------------ */

describe("AttributeDashboard", () => {
  it("renders all attributes in full mode", () => {
    render(
      <AttributeDashboard
        attributes={mockAttributes}
        currentValues={{ faith: 7, compassion: 5, readiness: 3 }}
      />
    );
    expect(screen.getByText("Faith")).toBeTruthy();
    expect(screen.getByText("Compassion")).toBeTruthy();
    expect(screen.getByText("Readiness")).toBeTruthy();
  });

  it("renders compact mode", () => {
    render(
      <AttributeDashboard
        attributes={mockAttributes}
        currentValues={{ faith: 7, compassion: 5, readiness: 3 }}
        compact
      />
    );
    expect(screen.getByText("Faith")).toBeTruthy();
  });

  it("shows correct level labels", () => {
    render(
      <AttributeDashboard
        attributes={mockAttributes}
        currentValues={{ faith: 8, compassion: 5, readiness: 2 }}
      />
    );
    expect(screen.getByText("Strong")).toBeTruthy();
    expect(screen.getByText("Steady")).toBeTruthy();
    expect(screen.getByText("Needs Attention")).toBeTruthy();
  });
});

/* ------------------------------------------------------------------ */
/*  DebriefReport                                                       */
/* ------------------------------------------------------------------ */

describe("DebriefReport", () => {
  const choices: EventChoice[] = [
    {
      eventId: "event-1",
      eventTitle: "Event 1",
      day: 1,
      chosenOptionId: "opt-1-a",
      chosenLabel: "Positive choice",
      resultText: "Positive outcome.",
      attributeEffects: { faith: 1 },
    },
  ];

  it("renders week summary heading", () => {
    render(
      <DebriefReport
        content={mockContent}
        attributeValues={{ faith: 6, compassion: 5, readiness: 5 }}
        attributeSnapshots={[
          { faith: 5, compassion: 5, readiness: 5 },
          { faith: 6, compassion: 5, readiness: 5 },
        ]}
        choices={choices}
        onRestart={vi.fn()}
        onHome={vi.fn()}
      />
    );
    expect(screen.getByText("Week Summary")).toBeTruthy();
  });

  it("renders reflection questions", () => {
    render(
      <DebriefReport
        content={mockContent}
        attributeValues={{ faith: 6, compassion: 5, readiness: 5 }}
        attributeSnapshots={[
          { faith: 5, compassion: 5, readiness: 5 },
          { faith: 6, compassion: 5, readiness: 5 },
        ]}
        choices={choices}
        onRestart={vi.fn()}
        onHome={vi.fn()}
      />
    );
    expect(screen.getByText(/priorities shaped/)).toBeTruthy();
  });

  it("renders restart and home buttons", () => {
    const onRestart = vi.fn();
    const onHome = vi.fn();
    render(
      <DebriefReport
        content={mockContent}
        attributeValues={{ faith: 6, compassion: 5, readiness: 5 }}
        attributeSnapshots={[
          { faith: 5, compassion: 5, readiness: 5 },
          { faith: 6, compassion: 5, readiness: 5 },
        ]}
        choices={choices}
        onRestart={onRestart}
        onHome={onHome}
      />
    );
    fireEvent.click(screen.getByText(/Run Again/));
    expect(onRestart).toHaveBeenCalledTimes(1);
  });

  it("shows key verse", () => {
    render(
      <DebriefReport
        content={mockContent}
        attributeValues={{ faith: 6, compassion: 5, readiness: 5 }}
        attributeSnapshots={[
          { faith: 5, compassion: 5, readiness: 5 },
          { faith: 6, compassion: 5, readiness: 5 },
        ]}
        choices={choices}
        onRestart={vi.fn()}
        onHome={vi.fn()}
      />
    );
    expect(screen.getByText(/overcometh/)).toBeTruthy();
  });
});

/* ------------------------------------------------------------------ */
/*  GrowthSimTeacherPanel                                               */
/* ------------------------------------------------------------------ */

describe("GrowthSimTeacherPanel", () => {
  it("renders teacher mode header", () => {
    render(
      <GrowthSimTeacherPanel content={mockContent} />
    );
    expect(screen.getByText(/Teacher Mode/)).toBeTruthy();
  });

  it("shows content ID and game type", () => {
    render(
      <GrowthSimTeacherPanel content={mockContent} />
    );
    expect(screen.getByText(/search-sr-081-spiritual-growth-sim/)).toBeTruthy();
    expect(screen.getByText(/spiritual-growth-simulator/)).toBeTruthy();
  });

  it("shows scripture list", () => {
    render(
      <GrowthSimTeacherPanel content={mockContent} />
    );
    expect(screen.getByText("Matthew 25:31-40")).toBeTruthy();
  });

  it("shows all events in the answer key", () => {
    render(
      <GrowthSimTeacherPanel content={mockContent} />
    );
    expect(screen.getByText(/Answer Key/)).toBeTruthy();
  });

  it("shows debrief prompts", () => {
    render(
      <GrowthSimTeacherPanel content={mockContent} />
    );
    expect(screen.getByText(/priorities shaped/)).toBeTruthy();
  });
});
