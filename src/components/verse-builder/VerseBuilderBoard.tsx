"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import type { VerseBuilderContent } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface BoardProps {
  content: VerseBuilderContent;
  difficulty: "easy" | "standard";
  teacherMode: boolean;
  onComplete: (hintUses: number) => void;
}

/* ------------------------------------------------------------------ */
/*  VerseBuilderBoard                                                  */
/* ------------------------------------------------------------------ */

export default function VerseBuilderBoard({
  content,
  difficulty,
  teacherMode,
  onComplete,
}: Readonly<BoardProps>) {
  const verse = content.verse;
  const chunks =
    difficulty === "easy" ? verse.chunksEasy : verse.chunksStandard;
  const lockedIndexes = useMemo(
    () => new Set(verse.lockedChunkIndexes ?? []),
    [verse.lockedChunkIndexes]
  );

  // The ordered answer the player must build
  const correctOrder = chunks;

  // Slots: array of (chunk text | null). Pre-fill locked slots.
  const [slots, setSlots] = useState<(string | null)[]>(() =>
    correctOrder.map((c, i) => (lockedIndexes.has(i) ? c : null))
  );

  // Source tray: all chunks that are not yet placed, shuffled initially
  const [tray, setTray] = useState<string[]>(() => {
    const unlocked = correctOrder.filter((_, i) => !lockedIndexes.has(i));
    return shuffleArray(unlocked);
  });

  // Currently selected tray chunk for tap-to-place
  const [selectedTray, setSelectedTray] = useState<number | null>(null);

  // Hint counter
  const [hintUses, setHintUses] = useState(0);

  // Determine next empty slot index
  const nextEmptySlot = useMemo(
    () => slots.indexOf(null),
    [slots]
  );

  // Check completion
  const isComplete = useMemo(() => slots.every((s) => s !== null), [slots]);

  useEffect(() => {
    if (isComplete) {
      onComplete(hintUses);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isComplete]);

  /* ---- Placement logic ---- */
  const placeChunk = useCallback(
    (chunkText: string) => {
      if (nextEmptySlot === -1) return;
      const expected = correctOrder[nextEmptySlot];
      if (chunkText !== expected) {
        // Wrong – don't place, give feedback via aria-live
        trackEvent({
          name: "incorrect_attempt",
          contentId: content.id,
          gameType: content.gameType,
          ageBand: content.ageBand,
          metadata: { attempted: chunkText, expected },
        });
        return;
      }
      // Correct placement
      setSlots((prev) => {
        const next = [...prev];
        next[nextEmptySlot] = chunkText;
        return next;
      });
      setTray((prev) => {
        const idx = prev.indexOf(chunkText);
        if (idx === -1) return prev;
        const next = [...prev];
        next.splice(idx, 1);
        return next;
      });
      setSelectedTray(null);
      trackEvent({
        name: "verse_builder_chunk_placed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: { chunk: chunkText, slotIndex: nextEmptySlot },
      });
    },
    [nextEmptySlot, correctOrder, content]
  );

  /* ---- Hint ---- */
  const handleHint = useCallback(() => {
    if (nextEmptySlot === -1) return;
    const expected = correctOrder[nextEmptySlot];
    setHintUses((h) => h + 1);
    placeChunk(expected);
    trackEvent({
      name: "verse_builder_hint_used",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
      metadata: { hintIndex: nextEmptySlot },
    });
  }, [nextEmptySlot, correctOrder, placeChunk, content]);

  /* ---- Tap-to-place: select tray item then tap slot ---- */
  const handleTrayClick = useCallback(
    (index: number) => {
      if (selectedTray === index) {
        // Deselect
        setSelectedTray(null);
        return;
      }
      setSelectedTray(index);
      // Attempt immediate placement into next slot
      placeChunk(tray[index]);
    },
    [selectedTray, tray, placeChunk]
  );

  /* ---- Keyboard handler for tray items ---- */
  const handleTrayKeyDown = useCallback(
    (e: React.KeyboardEvent, index: number) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleTrayClick(index);
      }
    },
    [handleTrayClick]
  );

  /* ---- Progress ---- */
  const placed = slots.filter((s) => s !== null).length;
  const total = correctOrder.length;
  const progressPct = Math.round((placed / total) * 100);

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6">
      {/* Teacher mode: reveal correct order */}
      {teacherMode && (
        <div className="w-full rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <p className="mb-1 font-bold">🔑 Teacher Mode – Answer Key</p>
          <p className="font-mono text-xs">
            {correctOrder.map((c, i) => (
              <span key={`tk-${c}-${i}`}>
                <span className="text-blue-600">[{i}]</span> {c}{" "}
              </span>
            ))}
          </p>
          {verse.lockedChunkIndexes && verse.lockedChunkIndexes.length > 0 && (
            <p className="mt-1 text-xs text-blue-500">
              Locked indexes: {verse.lockedChunkIndexes.join(", ")}
            </p>
          )}
        </div>
      )}

      {/* Verse reference */}
      <p className="text-sm font-semibold text-amber-700">
        {verse.reference}
      </p>

      {/* Slots (answer area) */}
      <div
        className="flex flex-wrap justify-center gap-2"
        aria-label="Verse slots"
      >
        {slots.map((chunk, i) => {
          let slotStyle: string;
          let ariaText: string;
          if (chunk) {
            slotStyle = "border-green-400 bg-green-50 text-green-800";
            ariaText = `Slot ${i + 1}: ${chunk}`;
          } else if (i === nextEmptySlot) {
            slotStyle = "animate-pulse border-amber-400 bg-amber-50 text-amber-400";
            ariaText = `Slot ${i + 1}: empty (next)`;
          } else {
            slotStyle = "border-gray-300 bg-gray-50 text-gray-300";
            ariaText = `Slot ${i + 1}: empty`;
          }
          return (
            <div
              key={`slot-${correctOrder[i]}-${i}`}
              className={`flex min-h-[44px] min-w-[60px] items-center justify-center rounded-lg border-2 px-3 py-2 text-center text-base font-semibold transition-all sm:text-lg ${slotStyle} ${lockedIndexes.has(i) ? "opacity-80" : ""}`}
              aria-label={ariaText}
            >
              {chunk ?? "___"}
            </div>
          );
        })}
      </div>

      {/* Live region for screen readers */}
      <div aria-live="polite" className="sr-only">
        {placed} of {total} chunks placed.
        {isComplete && " Verse complete!"}
      </div>

      {/* Source tray */}
      {!isComplete && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-xs font-medium text-gray-500">
            Tap a word to place it:
          </p>
          <fieldset
            className="flex flex-wrap justify-center gap-2 border-none p-0"
            aria-label="Available verse chunks"
          >
            {tray.map((chunk, i) => (
              <button
                key={`tray-${chunk}-${i}`}
                type="button"
                aria-pressed={selectedTray === i}
                onClick={() => handleTrayClick(i)}
                onKeyDown={(e) => handleTrayKeyDown(e, i)}
                className={`min-h-[44px] rounded-lg border-2 px-4 py-2 text-base font-semibold transition sm:text-lg ${
                  selectedTray === i
                    ? "border-amber-500 bg-amber-200 text-amber-900"
                    : "border-amber-300 bg-white text-amber-800 hover:bg-amber-100"
                } focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2`}
              >
                {chunk}
              </button>
            ))}
          </fieldset>
        </div>
      )}

      {/* Hint button */}
      {!isComplete && (
        <button
          type="button"
          onClick={handleHint}
          className="min-h-[44px] rounded-lg bg-purple-500 px-5 py-2 text-sm font-bold text-white shadow transition hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2"
        >
          💡 Hint ({hintUses} used)
        </button>
      )}

      {/* Inline progress */}
      <p className="text-xs text-gray-500">
        {progressPct}% complete — {placed}/{total} chunks placed
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Fisher-Yates shuffle                                               */
/* ------------------------------------------------------------------ */
function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
