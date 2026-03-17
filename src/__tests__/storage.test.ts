import { describe, it, expect, beforeEach } from "vitest";
import {
  saveProgress,
  loadProgress,
  setAudioEnabled,
  getAudioEnabled,
  setTeacherMode,
  getTeacherMode,
  setReducedMotion,
  getReducedMotion,
} from "@/lib/storage";

beforeEach(() => {
  localStorage.clear();
});

describe("progress persistence", () => {
  it("returns null for non-existent progress", () => {
    expect(loadProgress("unknown")).toBeNull();
  });

  it("saves and loads a progress record", () => {
    const record = {
      contentId: "pp-19c-verse-builder",
      startedAt: "2025-01-01T00:00:00.000Z",
      percentComplete: 50,
      attempts: 1,
      hintUses: 2,
    };
    saveProgress(record);
    const loaded = loadProgress("pp-19c-verse-builder");
    expect(loaded).toEqual(record);
  });

  it("overwrites existing progress", () => {
    const record1 = {
      contentId: "test",
      startedAt: "2025-01-01T00:00:00.000Z",
      percentComplete: 25,
      attempts: 1,
      hintUses: 0,
    };
    const record2 = { ...record1, percentComplete: 100, attempts: 2 };
    saveProgress(record1);
    saveProgress(record2);
    expect(loadProgress("test")?.percentComplete).toBe(100);
  });
});

describe("settings", () => {
  it("audio defaults to true", () => {
    expect(getAudioEnabled()).toBe(true);
  });

  it("toggles audio", () => {
    setAudioEnabled(false);
    expect(getAudioEnabled()).toBe(false);
    setAudioEnabled(true);
    expect(getAudioEnabled()).toBe(true);
  });

  it("teacher mode defaults to false", () => {
    expect(getTeacherMode()).toBe(false);
  });

  it("toggles teacher mode", () => {
    setTeacherMode(true);
    expect(getTeacherMode()).toBe(true);
  });

  it("reduced motion defaults to false", () => {
    expect(getReducedMotion()).toBe(false);
  });

  it("toggles reduced motion", () => {
    setReducedMotion(true);
    expect(getReducedMotion()).toBe(true);
  });
});
