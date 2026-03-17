"use client";

import React from "react";
import type { ScriptureReasoningContent, ScriptureReasoningRound } from "@/lib/types";

interface ScriptureReasoningTeacherPanelProps {
  content: ScriptureReasoningContent;
  currentRoundIndex?: number;
  completedRoundIds?: string[];
}

export default function ScriptureReasoningTeacherPanel({
  content,
  currentRoundIndex,
  completedRoundIds = [],
}: Readonly<ScriptureReasoningTeacherPanelProps>) {
  const completedSet = new Set(completedRoundIds);
  const rounds = content.rounds as ScriptureReasoningRound[];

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
          <span className="font-semibold">Total Rounds:</span>{" "}
          {rounds.length}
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
              <p className="mb-1 text-xs font-semibold text-blue-700">
                Min selections: {round.minCorrectSelections}
              </p>

              {/* Verse cards */}
              <div className="ml-4 space-y-1">
                {round.verseCards.map((card) => (
                  <div
                    key={card.id}
                    className={`rounded px-3 py-1 text-xs ${
                      card.isCorrect ? "bg-green-50" : "bg-red-50"
                    }`}
                  >
                    <span className="font-medium">
                      [{card.id}] {card.reference}
                    </span>{" "}
                    — {card.isCorrect ? "✅ CORRECT" : "❌ DISTRACTOR"}
                    {card.note && (
                      <span className="ml-1 text-gray-500">
                        ({card.note})
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Model answer */}
              <div className="mt-2 rounded bg-gray-50 p-2 text-xs">
                <span className="font-semibold">Model answer:</span>{" "}
                {round.modelAnswer}
              </div>

              {/* Sentence starters */}
              <div className="mt-1 text-xs text-gray-500">
                Starters: {round.sentenceStarters.join(" | ")}
              </div>
            </div>
          );
        })}
      </div>

      {/* Scoring rules */}
      <div className="mt-4 rounded bg-gray-100 p-3 text-xs">
        <p className="font-semibold">Scoring Rules:</p>
        <ul className="ml-4 list-disc">
          <li>40% verse relevance (correct selections)</li>
          <li>20% ordering / best-anchor selection</li>
          <li>40% explanation completeness (sentence starters)</li>
          <li>
            Hint penalty: {content.scoring?.hintPenalty ?? 0} pts per use
          </li>
        </ul>
      </div>
    </div>
  );
}
