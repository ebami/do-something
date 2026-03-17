import { describe, it, expect, beforeEach } from "vitest";
import {
  trackEvent,
  getEventBuffer,
  clearEventBuffer,
} from "@/lib/analytics";

beforeEach(() => {
  clearEventBuffer();
});

describe("analytics", () => {
  it("tracks an event to the buffer", () => {
    trackEvent({
      name: "game_loaded",
      contentId: "pp-19c-verse-builder",
      gameType: "verse-builder",
      ageBand: "6-8",
    });
    const events = getEventBuffer();
    expect(events).toHaveLength(1);
    expect(events[0].name).toBe("game_loaded");
    expect(events[0].timestamp).toBeDefined();
  });

  it("accumulates multiple events", () => {
    trackEvent({
      name: "round_started",
      contentId: "test",
      gameType: "verse-builder",
      ageBand: "6-8",
    });
    trackEvent({
      name: "round_completed",
      contentId: "test",
      gameType: "verse-builder",
      ageBand: "6-8",
    });
    expect(getEventBuffer()).toHaveLength(2);
  });

  it("clears the buffer", () => {
    trackEvent({
      name: "hint_used",
      contentId: "test",
      gameType: "verse-builder",
      ageBand: "6-8",
    });
    clearEventBuffer();
    expect(getEventBuffer()).toHaveLength(0);
  });

  it("stores metadata", () => {
    trackEvent({
      name: "verse_builder_completed",
      contentId: "test",
      gameType: "verse-builder",
      ageBand: "6-8",
      metadata: { starsEarned: 3 },
    });
    expect(getEventBuffer()[0].metadata?.starsEarned).toBe(3);
  });
});
