"use client";

import React from "react";
import type { MissionaryQuestContent } from "@/lib/types";

interface QuestSummaryProps {
  content: MissionaryQuestContent;
  completedIds: string[];
  score: number;
  hintUses: number;
  onRestart: () => void;
  onHome: () => void;
}

/**
 * Final summary screen shown when all missions are complete.
 * Recaps all completed missions with their Scripture connections.
 */
export default function QuestSummary({
  content,
  completedIds,
  score,
  hintUses,
  onRestart,
  onHome,
}: Readonly<QuestSummaryProps>) {
  const totalLocations = content.locations.length;
  const allComplete = completedIds.length >= totalLocations;

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Celebration */}
      <div className="text-5xl" aria-hidden="true">
        {allComplete ? "🎉" : "🌟"}
      </div>

      <h2 className="text-2xl font-extrabold text-amber-900">
        {allComplete ? "Quest Complete!" : "Mission Summary"}
      </h2>

      {/* Score */}
      <div className="flex gap-6 text-sm text-gray-600">
        <div>
          <span className="font-bold text-amber-700">{score}</span>
          {content.scoring?.maxScore
            ? ` / ${content.scoring.maxScore}`
            : ""}{" "}
          Points
        </div>
        <div>
          <span className="font-bold text-green-600">
            {completedIds.length}
          </span>{" "}
          / {totalLocations} Missions
        </div>
        <div>
          <span className="font-bold text-purple-600">{hintUses}</span>{" "}
          {hintUses === 1 ? "Hint" : "Hints"} used
        </div>
      </div>

      {/* Key verse recap */}
      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-green-400 bg-white px-6 py-4 text-lg italic text-green-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      {/* Mission Steps Taken checklist */}
      <div className="w-full rounded-lg bg-white p-4 text-left shadow">
        <p className="mb-3 font-bold text-amber-800">
          ✅ Mission Steps Taken:
        </p>
        <ol className="list-inside list-decimal space-y-2 text-sm text-gray-700">
          {content.locations.map((loc) => {
            const isComplete = completedIds.includes(loc.id);
            return (
              <li key={loc.id} className={isComplete ? "" : "opacity-50"}>
                <span className="font-medium">
                  {isComplete ? "✅" : "⬜"} {loc.name}
                </span>
                {loc.npcName && (
                  <span className="ml-1 text-xs text-gray-500">
                    (helped {loc.npcName})
                  </span>
                )}
                {isComplete && (
                  <div className="ml-6 mt-1">
                    <p className="text-xs text-green-700">
                      {loc.task.resolutionText}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      📖 {loc.task.verseRefs.join(", ")}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Scripture */}
      <p className="text-xs text-gray-500">
        {content.scripture.join(", ")}
      </p>

      {/* Summary */}
      <p className="text-sm text-gray-600">{content.summary}</p>

      {/* Actions */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={onRestart}
          className="min-h-[44px] rounded-xl bg-amber-500 px-6 py-3 font-bold text-white shadow transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
        >
          🔄 Play Again
        </button>
        <button
          type="button"
          onClick={onHome}
          className="min-h-[44px] rounded-xl bg-gray-200 px-6 py-3 font-bold text-gray-700 shadow transition hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
        >
          🏠 Home
        </button>
      </div>
    </div>
  );
}
