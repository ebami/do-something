"use client";

import React from "react";
import type { ScriptureReasoningRound, VerseCard } from "@/lib/types";

interface ModelAnswerPanelProps {
  round: ScriptureReasoningRound;
  selectedIds: Set<string>;
  roundScore: number;
  pointsPerRound: number;
  onContinue: () => void;
  isLastRound: boolean;
  teacherMode?: boolean;
}

export default function ModelAnswerPanel({
  round,
  selectedIds,
  roundScore,
  pointsPerRound,
  onContinue,
  isLastRound,
  teacherMode = false,
}: Readonly<ModelAnswerPanelProps>) {
  const correctCards = round.verseCards.filter((c) => c.isCorrect);
  const distractorCards = round.verseCards.filter((c) => !c.isCorrect);
  const selectedCorrect = correctCards.filter((c) => selectedIds.has(c.id));
  const selectedDistractors = distractorCards.filter((c) =>
    selectedIds.has(c.id)
  );
  const missedCorrect = correctCards.filter((c) => !selectedIds.has(c.id));

  const scorePercent =
    pointsPerRound > 0 ? Math.round((roundScore / pointsPerRound) * 100) : 0;
  const isStrong = scorePercent >= 60;

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      {/* Score badge */}
      <div
        className={`flex items-center justify-center gap-3 rounded-xl p-4 shadow ${
          isStrong ? "bg-green-50" : "bg-amber-50"
        }`}
      >
        <span className="text-3xl" aria-hidden="true">
          {isStrong ? "🌟" : "💭"}
        </span>
        <div>
          <p
            className={`text-lg font-bold ${
              isStrong ? "text-green-800" : "text-amber-800"
            }`}
          >
            {isStrong ? "Strong Reasoning!" : "Room to Grow"}
          </p>
          <p className="text-sm text-gray-600">
            {roundScore} / {pointsPerRound} points ({scorePercent}%)
          </p>
        </div>
      </div>

      {/* Your selections review */}
      {selectedCorrect.length > 0 && (
        <ResultSection
          title="✅ Correct Selections"
          cards={selectedCorrect}
          colorClass="border-green-300 bg-green-50"
        />
      )}
      {missedCorrect.length > 0 && (
        <ResultSection
          title="📌 Missed Verses"
          cards={missedCorrect}
          colorClass="border-amber-300 bg-amber-50"
        />
      )}
      {selectedDistractors.length > 0 && (
        <ResultSection
          title="❌ Distractors Selected"
          cards={selectedDistractors}
          colorClass="border-red-300 bg-red-50"
        />
      )}

      {/* Model answer */}
      <div className="rounded-xl border-l-4 border-teal-500 bg-white p-5 shadow">
        <p className="mb-2 text-xs font-bold text-teal-700">
          📝 Model Answer
        </p>
        <p className="text-sm leading-relaxed text-gray-800">
          {round.modelAnswer}
        </p>
      </div>

      {/* Teacher mode: distractor rationale */}
      {teacherMode && distractorCards.length > 0 && (
        <div className="rounded-lg border border-blue-300 bg-blue-50 p-4 text-sm text-blue-900">
          <p className="mb-2 font-semibold">
            👩‍🏫 Why Distractors Are Weaker
          </p>
          {distractorCards.map((card) => (
            <div key={card.id} className="mb-2 last:mb-0">
              <span className="font-medium">{card.reference}:</span>{" "}
              {card.note ?? "No teacher note provided."}
            </div>
          ))}
        </div>
      )}

      {/* Continue button */}
      <button
        type="button"
        onClick={onContinue}
        className="min-h-[44px] self-center rounded-xl bg-teal-600 px-8 py-3 text-lg font-bold text-white shadow-md transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
      >
        {isLastRound ? "See Final Summary" : "Next Round →"}
      </button>
    </div>
  );
}

function ResultSection({
  title,
  cards,
  colorClass,
}: Readonly<{ title: string; cards: VerseCard[]; colorClass: string }>) {
  return (
    <div className={`rounded-lg border ${colorClass} p-4`}>
      <p className="mb-2 text-xs font-bold text-gray-700">{title}</p>
      <ul className="space-y-1">
        {cards.map((card) => (
          <li key={card.id} className="text-sm text-gray-700">
            <span className="font-medium">{card.reference}</span> —{" "}
            {card.note ?? card.excerpt}
          </li>
        ))}
      </ul>
    </div>
  );
}
