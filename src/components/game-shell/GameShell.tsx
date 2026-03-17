"use client";

import React from "react";
import type { GameState } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Game Shell – wraps every game route                                */
/* ------------------------------------------------------------------ */

export interface GameShellProps {
  /** Lesson title shown in the header */
  lessonTitle: string;
  /** Game title shown in the header */
  gameTitle: string;
  /** Age band label */
  ageBand: string;
  /** Current game state */
  state: GameState;
  /** 0-100 progress percentage */
  progress: number;
  /** Whether teacher mode is on */
  teacherMode: boolean;
  /** Callbacks */
  onRestart: () => void;
  onHome: () => void;
  onToggleTeacherMode: () => void;
  onHelp?: () => void;
  /** Optional narration replay */
  onNarrationReplay?: () => void;
  /** Main game content */
  children: React.ReactNode;
}

export default function GameShell({
  lessonTitle,
  gameTitle,
  ageBand,
  state,
  progress,
  teacherMode,
  onRestart,
  onHome,
  onToggleTeacherMode,
  onHelp,
  onNarrationReplay,
  children,
}: Readonly<GameShellProps>) {
  return (
    <div className="flex min-h-screen flex-col bg-amber-50 text-gray-800">
      {/* ---- Header ---- */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-lg font-bold leading-tight text-amber-800 sm:text-xl">
            {gameTitle}
          </h1>
          <p className="text-sm text-gray-600">{lessonTitle}</p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
          Ages {ageBand}
        </span>
      </header>

      {/* ---- Progress bar ---- */}
      <progress
        className="h-2 w-full appearance-none [&::-webkit-progress-bar]:bg-amber-100 [&::-webkit-progress-value]:bg-amber-500 [&::-moz-progress-bar]:bg-amber-500"
        value={Math.min(100, Math.max(0, progress))}
        max={100}
      />

      {/* ---- State banner ---- */}
      {state === "loading" && (
        <div className="flex flex-1 items-center justify-center">
          <p className="animate-pulse text-lg text-amber-700">Loading…</p>
        </div>
      )}

      {state === "content-error" && (
        <div className="flex flex-1 items-center justify-center px-6">
          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="mb-2 text-xl font-bold text-red-700">
              Content Error
            </p>
            <p className="text-sm text-red-600">
              The lesson content could not be loaded or is invalid. Please check
              the JSON content pack and try again.
            </p>
          </div>
        </div>
      )}

      {/* ---- Main content area ---- */}
      {state !== "loading" && state !== "content-error" && (
        <main className="flex flex-1 flex-col items-center px-4 py-6">
          {children}
        </main>
      )}

      {/* ---- Footer controls ---- */}
      <footer className="flex flex-wrap items-center justify-center gap-3 border-t border-amber-200 bg-white px-4 py-3">
        <FooterButton label="Home" icon="🏠" onClick={onHome} />
        <FooterButton label="Restart" icon="🔄" onClick={onRestart} />
        {onHelp && (
          <FooterButton label="Help" icon="❓" onClick={onHelp} />
        )}
        {onNarrationReplay && (
          <FooterButton
            label="Replay Audio"
            icon="🔊"
            onClick={onNarrationReplay}
          />
        )}
        <FooterButton
          label={teacherMode ? "Teacher ✓" : "Teacher"}
          icon="👩‍🏫"
          onClick={onToggleTeacherMode}
          active={teacherMode}
        />
      </footer>
    </div>
  );
}

/* ---- Small helper button ---- */
function FooterButton({
  label,
  icon,
  onClick,
  active,
}: Readonly<{
  label: string;
  icon: string;
  onClick: () => void;
  active?: boolean;
}>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition
        ${
          active
            ? "bg-amber-600 text-white"
            : "bg-amber-100 text-amber-800 hover:bg-amber-200"
        }
        focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2`}
      aria-pressed={active}
    >
      <span aria-hidden="true">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
