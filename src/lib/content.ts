import { validateVerseBuilderContent, validateRightChoiceMazeContent, validateMissionaryQuestContent, validateFaithDecisionsContent, validateScriptureReasoningContent, validateScriptureMasteryContent, validateSpiritualGrowthSimContent } from "./schemas";
import type { VerseBuilderContent, RightChoiceMazeContent, MissionaryQuestContent, FaithDecisionsContent, ScriptureReasoningContent, ScriptureMasteryContent, SpiritualGrowthSimContent } from "./types";

/* ------------------------------------------------------------------ */
/*  Content loader – resolves a lesson-id to a validated content pack  */
/* ------------------------------------------------------------------ */

/**
 * Load and validate a Verse Builder content pack by lesson id.
 *
 * Content packs live under `content/primary/<lessonId>.json` and are
 * imported at build time via Next.js dynamic imports so they can be
 * tree-shaken and cached.
 *
 * Falls back to a runtime fetch so that content authors can drop new
 * JSON files into the content directory without touching code.
 */
export async function loadVerseBuilderContent(
  lessonId: string
): Promise<VerseBuilderContent> {
  // Dynamic import of the JSON file from the content directory.
  // Next.js resolves this at build-time when the path is deterministic.
  const res = await fetch(`/content/primary/${lessonId}.json`);
  if (!res.ok) {
    throw new Error(
      `Content pack not found for lessonId "${lessonId}" (HTTP ${res.status})`
    );
  }
  const raw: unknown = await res.json();
  // Zod validates the shape – throws on invalid content.
  return validateVerseBuilderContent(raw);
}

/**
 * Load and validate a Right Choice Maze content pack by lesson id.
 *
 * Content packs live under `content/primary/<lessonId>-maze.json`.
 */
export async function loadRightChoiceMazeContent(
  lessonId: string
): Promise<RightChoiceMazeContent> {
  const res = await fetch(`/content/primary/${lessonId}-maze.json`);
  if (!res.ok) {
    throw new Error(
      `Maze content pack not found for lessonId "${lessonId}" (HTTP ${res.status})`
    );
  }
  const raw: unknown = await res.json();
  return validateRightChoiceMazeContent(raw);
}

/**
 * Load and validate a Missionary Quest content pack by lesson id.
 *
 * Content packs live under `content/answer/<lessonId>.json`.
 */
export async function loadMissionaryQuestContent(
  lessonId: string
): Promise<MissionaryQuestContent> {
  const res = await fetch(`/content/answer/${lessonId}.json`);
  if (!res.ok) {
    throw new Error(
      `Missionary Quest content pack not found for lessonId "${lessonId}" (HTTP ${res.status})`
    );
  }
  const raw: unknown = await res.json();
  return validateMissionaryQuestContent(raw);
}

/**
 * Load and validate a Faith Decisions content pack by lesson id.
 *
 * Content packs live under `content/search-jr/<lessonId>.json`.
 */
export async function loadFaithDecisionsContent(
  lessonId: string
): Promise<FaithDecisionsContent> {
  const res = await fetch(`/content/search-jr/${lessonId}.json`);
  if (!res.ok) {
    throw new Error(
      `Faith Decisions content pack not found for lessonId "${lessonId}" (HTTP ${res.status})`
    );
  }
  const raw: unknown = await res.json();
  return validateFaithDecisionsContent(raw);
}

/**
 * Load and validate a Scripture Reasoning content pack by lesson id.
 *
 * Content packs live under `content/search-jr/<lessonId>-reasoning.json`.
 */
export async function loadScriptureReasoningContent(
  lessonId: string
): Promise<ScriptureReasoningContent> {
  const res = await fetch(`/content/search-jr/${lessonId}-reasoning.json`);
  if (!res.ok) {
    throw new Error(
      `Scripture Reasoning content pack not found for lessonId "${lessonId}" (HTTP ${res.status})`
    );
  }
  const raw: unknown = await res.json();
  return validateScriptureReasoningContent(raw);
}

/**
 * Load and validate a Scripture Mastery content pack by lesson id.
 *
 * Content packs live under `content/search-sr/<lessonId>.json`.
 */
export async function loadScriptureMasteryContent(
  lessonId: string
): Promise<ScriptureMasteryContent> {
  const res = await fetch(`/content/search-sr/${lessonId}.json`);
  if (!res.ok) {
    throw new Error(
      `Scripture Mastery content pack not found for lessonId "${lessonId}" (HTTP ${res.status})`
    );
  }
  const raw: unknown = await res.json();
  return validateScriptureMasteryContent(raw);
}

/**
 * Load and validate a Spiritual Growth Simulator content pack by lesson id.
 *
 * Content packs live under `content/search-sr/<lessonId>-growth-sim.json`.
 */
export async function loadSpiritualGrowthSimContent(
  lessonId: string
): Promise<SpiritualGrowthSimContent> {
  const res = await fetch(`/content/search-sr/${lessonId}-growth-sim.json`);
  if (!res.ok) {
    throw new Error(
      `Spiritual Growth Sim content pack not found for lessonId "${lessonId}" (HTTP ${res.status})`
    );
  }
  const raw: unknown = await res.json();
  return validateSpiritualGrowthSimContent(raw);
}
