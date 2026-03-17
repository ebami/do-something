"use client";

import React from "react";
import type { ScriptureMasteryContent, ScriptureMasteryRound } from "@/lib/types";
import type { MasteryRoundResult } from "@/app/games/search-sr/scripture-mastery/[lessonId]/ClientPage";

/* ------------------------------------------------------------------ */
/*  ScriptureMasteryTeacherPanel                                        */
/* ------------------------------------------------------------------ */

interface ScriptureMasteryTeacherPanelProps {
  content: ScriptureMasteryContent;
  currentRoundIndex?: number;
  completedRoundIds?: string[];
  roundResults?: MasteryRoundResult[];
  categoryMastery?: Record<string, { earned: number; possible: number; percentage: number }>;
}

export default function ScriptureMasteryTeacherPanel({
  content,
  currentRoundIndex,
  completedRoundIds = [],
  roundResults = [],
  categoryMastery = {},
}: Readonly<ScriptureMasteryTeacherPanelProps>) {
  const completedSet = new Set(completedRoundIds);
  const rounds = content.rounds as ScriptureMasteryRound[];

  return (
    <div className="w-full max-w-2xl rounded-lg border border-blue-300 bg-blue-50 p-6 text-sm text-blue-900 shadow-md print:shadow-none">
      <h3 className="mb-3 text-lg font-bold">
        👩‍🏫 Teacher Mode — {content.title}
      </h3>

      {/* Meta info grid */}
      <div className="mb-4 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="font-semibold">Content ID:</span> {content.id}
        </div>
        <div>
          <span className="font-semibold">Game Type:</span> {content.gameType}
        </div>
        <div>
          <span className="font-semibold">Lesson:</span> {content.lessonTitle}
        </div>
        <div>
          <span className="font-semibold">Lesson Ref:</span>{" "}
          {content.lessonRef ?? "—"}
        </div>
        <div>
          <span className="font-semibold">Age Band:</span> {content.ageBand}
        </div>
        <div>
          <span className="font-semibold">Total Rounds:</span> {rounds.length}
        </div>
        <div>
          <span className="font-semibold">Max Score:</span>{" "}
          {content.scoring?.maxScore ?? "—"}
        </div>
        <div>
          <span className="font-semibold">Hint Penalty:</span>{" "}
          {content.scoring?.hintPenalty ?? "—"}
        </div>
      </div>

      {/* Scripture */}
      <div className="mb-4">
        <p className="font-semibold">📖 Scripture:</p>
        <ul className="ml-4 list-disc">
          {content.scripture.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>

      {content.keyVerse && (
        <p className="mb-4">
          <span className="font-semibold">🔑 Key Verse:</span>{" "}
          {content.keyVerse}
        </p>
      )}

      {/* Teacher notes */}
      {content.teacherNotes && content.teacherNotes.length > 0 && (
        <div className="mb-4">
          <p className="font-semibold">📝 Teacher Notes:</p>
          <ul className="ml-4 list-disc">
            {content.teacherNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Category mastery */}
      {Object.keys(categoryMastery).length > 0 && (
        <div className="mb-4">
          <p className="font-semibold">📊 Category Mastery:</p>
          <div className="mt-1 space-y-1">
            {Object.entries(categoryMastery).map(([cat, data]) => (
              <div key={cat} className="flex items-center gap-2 text-xs">
                <span className="w-24 font-medium capitalize">{cat}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${data.percentage}%` }}
                  />
                </div>
                <span>{data.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Missed rounds */}
      {roundResults.length > 0 && (
        <div className="mb-4">
          <p className="font-semibold">❌ Missed Rounds:</p>
          <ul className="ml-4 list-disc text-xs">
            {roundResults.filter((r) => !r.correct).length === 0 ? (
              <li>None — all rounds passed!</li>
            ) : (
              roundResults
                .filter((r) => !r.correct)
                .map((r) => (
                  <li key={r.roundId}>
                    [{r.roundId}] {r.category} ({r.roundType}) — {r.score}/{r.pointsPerRound}
                  </li>
                ))
            )}
          </ul>
        </div>
      )}

      {/* Full round breakdown */}
      <div className="mb-2">
        <p className="mb-2 font-semibold">🧩 All Rounds:</p>
      </div>
      <div className="space-y-4">
        {rounds.map((round, idx) => {
          const isCurrent = idx === currentRoundIndex;
          const isCompleted = completedSet.has(round.id);
          let borderClasses = "border-gray-200 bg-white";
          if (isCurrent) borderClasses = "border-blue-500 bg-blue-100";
          else if (isCompleted) borderClasses = "border-green-300 bg-green-50";

          return (
            <div
              key={round.id}
              className={`rounded-lg border p-4 ${borderClasses}`}
            >
              <div className="mb-1 flex items-center gap-2">
                <span className="font-bold text-blue-800">
                  [{round.id}] Round {idx + 1}
                </span>
                <span className="rounded bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700">
                  {round.roundType}
                </span>
                <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-medium capitalize text-indigo-700">
                  {round.category}
                </span>
                {isCurrent && (
                  <span className="rounded bg-blue-500 px-2 py-0.5 text-xs font-medium text-white">
                    CURRENT
                  </span>
                )}
                {isCompleted && !isCurrent && (
                  <span className="rounded bg-green-200 px-2 py-0.5 text-xs font-medium text-green-800">
                    DONE
                  </span>
                )}
              </div>
              <p className="mb-2 text-xs text-gray-600">{round.promptText}</p>

              {/* Items / expected answer */}
              {round.items && (
                <div className="ml-4 space-y-1">
                  {round.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded px-3 py-1 text-xs bg-gray-50"
                    >
                      <span className="font-medium">[{item.id}] {item.label}</span>
                      {item.isCorrect !== undefined && (
                        <span className={`ml-1 ${item.isCorrect ? "text-green-600" : "text-red-400"}`}>
                          {item.isCorrect ? "✅" : "❌"}
                        </span>
                      )}
                      {item.matchKey && (
                        <span className="ml-1 text-blue-500">→ {item.matchKey}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {round.expectedAnswer && (
                <div className="mt-1 rounded bg-amber-50 px-3 py-1 text-xs">
                  <span className="font-semibold">Keywords:</span> {round.expectedAnswer}
                </div>
              )}

              {/* Verse refs */}
              {round.verseRefs && round.verseRefs.length > 0 && (
                <div className="mt-1 text-xs text-gray-500">
                  Verses: {round.verseRefs.join(", ")}
                </div>
              )}

              {/* Explanation */}
              <div className="mt-2 rounded bg-gray-50 p-2 text-xs">
                <span className="font-semibold">Explanation:</span> {round.explanation}
              </div>
            </div>
          );
        })}
      </div>

      {/* Scoring rules */}
      <div className="mt-4 rounded bg-gray-100 p-3 text-xs">
        <p className="font-semibold">Scoring Rules:</p>
        <ul className="ml-4 list-disc">
          <li>Each round scored out of {content.scoring?.maxScore ? Math.round((content.scoring.maxScore) / rounds.length) : "?"} points</li>
          <li>verse-clue / match: proportion of correct selections</li>
          <li>order: items in correct position / total items</li>
          <li>short-answer: keyword match ratio</li>
          <li>Hint penalty: {content.scoring?.hintPenalty ?? 0} pts per use</li>
          <li>Pass threshold: ≥50% of round score</li>
        </ul>
      </div>
    </div>
  );
}
