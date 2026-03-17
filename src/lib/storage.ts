import type { GameProgressRecord } from "./types";

/* ------------------------------------------------------------------ */
/*  LocalStorage helpers                                               */
/* ------------------------------------------------------------------ */

const PREFIX_PROGRESS = "ss.progress.";
const KEY_AUDIO = "ss.settings.audio";
const KEY_TEACHER_MODE = "ss.settings.teacherMode";
const KEY_REDUCED_MOTION = "ss.settings.reducedMotion";

function isBrowser(): boolean {
  return globalThis.window !== undefined;
}

/* ---------- progress ------------------------------------------------ */

export function loadProgress(
  contentId: string
): GameProgressRecord | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(PREFIX_PROGRESS + contentId);
    if (!raw) return null;
    return JSON.parse(raw) as GameProgressRecord;
  } catch {
    return null;
  }
}

export function saveProgress(record: GameProgressRecord): void {
  if (!isBrowser()) return;
  localStorage.setItem(
    PREFIX_PROGRESS + record.contentId,
    JSON.stringify(record)
  );
}

/* ---------- settings ------------------------------------------------ */

export function getAudioEnabled(): boolean {
  if (!isBrowser()) return true;
  return localStorage.getItem(KEY_AUDIO) !== "false";
}

export function setAudioEnabled(on: boolean): void {
  if (!isBrowser()) return;
  localStorage.setItem(KEY_AUDIO, String(on));
}

export function getTeacherMode(): boolean {
  if (!isBrowser()) return false;
  return localStorage.getItem(KEY_TEACHER_MODE) === "true";
}

export function setTeacherMode(on: boolean): void {
  if (!isBrowser()) return;
  localStorage.setItem(KEY_TEACHER_MODE, String(on));
}

export function getReducedMotion(): boolean {
  if (!isBrowser()) return false;
  return localStorage.getItem(KEY_REDUCED_MOTION) === "true";
}

export function setReducedMotion(on: boolean): void {
  if (!isBrowser()) return;
  localStorage.setItem(KEY_REDUCED_MOTION, String(on));
}
