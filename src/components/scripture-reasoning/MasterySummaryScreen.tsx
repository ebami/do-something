"use client";

import React from "react";
import type { ScriptureReasoningContent, ScriptureReasoningRound } from "@/lib/types";
import {
  computeReasoningTotalScore,
  computeReasoningMastery,
} from "@/lib/scoring";

export interface RoundResult {
  roundId: string;
  correctSelected: number;
  totalCorrect: number;
  distractorsSelected: number;
  startersUsed: number;
  totalStarters: number;
  score: number;
  pointsPerRound: number;
}

interface MasterySummaryScreenProps {
  content: ScriptureReasoningContent;
  roundResults: RoundResult[];
  hintUses: number;
  onRestart: () => void;
  onHome: () => void;
  teacherMode?: boolean;
}

const MASTERY_LABELS: Record<
  string,
  { emoji: string; label: string; colour: string }
> = {
  exemplary: {
    emoji: "🌟",
    label: "Scripture Mastery",
    colour: "text-green-700",
  },
  growing: {
    emoji: "🌱",
    label: "Growing in Understanding",
    colour: "text-amber-700",
  },
  beginning: {
    emoji: "🪴",
    label: "Beginning Reasoner",
    colour: "text-gray-600",
  },
};

export default function MasterySummaryScreen({
  content,
  roundResults,
  hintUses,
  onRestart,
  onHome,
  teacherMode = false,
}: Readonly<MasterySummaryScreenProps>) {
  const maxScore = content.scoring?.maxScore ?? 100;
  const roundScores = roundResults.map((r) => r.score);
  const totalScore = computeReasoningTotalScore(roundScores, maxScore);
  const mastery = computeReasoningMastery(totalScore, maxScore);
  const masteryInfo = MASTERY_LABELS[mastery];

  const totalCorrectPicked = roundResults.reduce(
    (s, r) => s + r.correctSelected,
    0
  );
  const totalDistractorsPicked = roundResults.reduce(
    (s, r) => s + r.distractorsSelected,
    0
  );

  const rounds = content.rounds as ScriptureReasoningRound[];
  const roundMap = new Map(rounds.map((r) => [r.id, r]));

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Hero */}
      <div className="text-5xl" aria-hidden="true">
        {masteryInfo.emoji}
      </div>
      <h2 className="text-2xl font-extrabold text-teal-900">
        Reasoning Complete
      </h2>
      <p className={`text-lg font-bold ${masteryInfo.colour}`}>
        {masteryInfo.label}
      </p>

      {/* Stats */}
      <div className="flex gap-6 text-sm text-gray-600">
        <div>
          <span className="font-bold text-teal-700">{totalScore}</span> /{" "}
          {maxScore} Points
        </div>
        <div>
          <span className="font-bold text-teal-700">
            {roundResults.length}
          </span>{" "}
          Rounds
        </div>
        <div>
          <span className="font-bold text-green-600">
            {totalCorrectPicked}
          </span>{" "}
          Correct
        </div>
        {totalDistractorsPicked > 0 && (
          <div>
            <span className="font-bold text-red-500">
              {totalDistractorsPicked}
            </span>{" "}
            Distractors
          </div>
        )}
      </div>

      {/* Key verse */}
      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-green-400 bg-white px-6 py-4 text-lg italic text-green-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      {/* Round-by-round breakdown */}
      <div className="w-full space-y-3 text-left">
        <h3 className="text-lg font-bold text-teal-900">
          📊 Round-by-Round Breakdown
        </h3>
        {roundResults.map((result, idx) => {
          const round = roundMap.get(result.roundId);
          const pct =
            result.pointsPerRound > 0
              ? Math.round((result.score / result.pointsPerRound) * 100)
              : 0;

          let pctColorClass = "bg-red-100 text-red-700";
          if (pct >= 80) pctColorClass = "bg-green-100 text-green-700";
          else if (pct >= 50) pctColorClass = "bg-amber-100 text-amber-700";

          return (
            <div
              key={result.roundId}
              className="rounded-lg bg-white p-4 shadow"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-800">
                  Round {idx + 1}:{" "}
                  {round?.promptText.slice(0, 60) ?? result.roundId}
                  {(round?.promptText.length ?? 0) > 60 ? "…" : ""}
                </p>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${pctColorClass}`}
                >
                  {result.score}/{result.pointsPerRound} ({pct}%)
                </span>
              </div>
              <div className="mt-1 flex gap-3 text-xs text-gray-500">
                <span>
                  ✅ {result.correctSelected}/{result.totalCorrect} correct
                </span>
                <span>
                  ✍️ {result.startersUsed}/{result.totalStarters} starters
                </span>
                {result.distractorsSelected > 0 && (
                  <span>❌ {result.distractorsSelected} distractors</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Teacher mode */}
      {teacherMode && (
        <div className="w-full rounded-lg border border-blue-300 bg-blue-50 p-4 text-left text-sm text-blue-900">
          <p className="font-semibold">
            👩‍🏫 Teacher View — Score Breakdown
          </p>
          <p className="mt-1">
            Total: {totalScore} / {maxScore}
          </p>
          <p>Mastery level: {mastery}</p>
          <p>Hint uses: {hintUses}</p>
          <p className="mt-1">
            Per-round: [{roundScores.join(", ")}]
          </p>
          <div className="mt-3">
            <p className="font-semibold">Exportable Summary:</p>
            {roundResults.map((result, idx) => {
              const round = roundMap.get(result.roundId);
              return (
                <div key={result.roundId} className="mt-2">
                  <p className="font-medium">
                    Round {idx + 1}: {round?.promptText ?? result.roundId}
                  </p>
                  <p>
                    Score: {result.score}/{result.pointsPerRound} | Correct:{" "}
                    {result.correctSelected}/{result.totalCorrect} | Starters:{" "}
                    {result.startersUsed}/{result.totalStarters}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={onRestart}
          className="min-h-[44px] rounded-xl bg-teal-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
        >
          🔄 Try Again
        </button>
        <button
          type="button"
          onClick={onHome}
          className="min-h-[44px] rounded-xl border-2 border-teal-300 bg-white px-6 py-3 font-bold text-teal-700 shadow-sm transition hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
        >
          🏠 Home
        </button>
      </div>
    </div>
  );
}
