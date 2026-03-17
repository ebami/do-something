"use client";

import React from "react";
import type { ScriptureMasteryContent, ScriptureMasteryRound } from "@/lib/types";
import {
  computeScriptureMasteryTotal,
  computeScriptureMasteryLabel,
} from "@/lib/scoring";
import type { MasteryRoundResult } from "@/app/games/search-sr/scripture-mastery/[lessonId]/ClientPage";

/* ------------------------------------------------------------------ */
/*  StudyReport – final summary with category mastery breakdown        */
/* ------------------------------------------------------------------ */

interface StudyReportProps {
  content: ScriptureMasteryContent;
  roundResults: MasteryRoundResult[];
  categoryMastery: Record<string, { earned: number; possible: number; percentage: number }>;
  hintUses: number;
  onRestart: () => void;
  onHome: () => void;
  onRetryMissed: () => void;
  teacherMode?: boolean;
}

const MASTERY_LABELS: Record<
  string,
  { emoji: string; label: string; colour: string }
> = {
  exemplary: {
    emoji: "🏆",
    label: "Scripture Mastery Achieved",
    colour: "text-green-700",
  },
  growing: {
    emoji: "📖",
    label: "Growing in Mastery",
    colour: "text-amber-700",
  },
  beginning: {
    emoji: "🌱",
    label: "Beginning Learner",
    colour: "text-gray-600",
  },
};

export default function StudyReport({
  content,
  roundResults,
  categoryMastery,
  hintUses,
  onRestart,
  onHome,
  onRetryMissed,
  teacherMode = false,
}: Readonly<StudyReportProps>) {
  const maxScore = content.scoring?.maxScore ?? 150;
  const roundScores = roundResults.map((r) => r.score);
  const totalScore = computeScriptureMasteryTotal(roundScores, maxScore);
  const mastery = computeScriptureMasteryLabel(totalScore, maxScore);
  const masteryInfo = MASTERY_LABELS[mastery];

  const missedRounds = roundResults.filter((r) => !r.correct);
  const rounds = content.rounds as ScriptureMasteryRound[];
  const roundMap = new Map(rounds.map((r) => [r.id, r]));

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Hero */}
      <div className="text-5xl" aria-hidden="true">
        {masteryInfo.emoji}
      </div>
      <h2 className="text-2xl font-extrabold text-indigo-900">
        Study Report
      </h2>
      <p className={`text-lg font-bold ${masteryInfo.colour}`}>
        {masteryInfo.label}
      </p>

      {/* Overall Stats */}
      <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
        <div>
          <span className="font-bold text-indigo-700">{totalScore}</span> / {maxScore} Points
        </div>
        <div>
          <span className="font-bold text-indigo-700">{roundResults.length}</span> Rounds
        </div>
        <div>
          <span className="font-bold text-green-600">
            {roundResults.filter((r) => r.correct).length}
          </span> Passed
        </div>
        {missedRounds.length > 0 && (
          <div>
            <span className="font-bold text-red-500">{missedRounds.length}</span> Missed
          </div>
        )}
        {hintUses > 0 && (
          <div>
            <span className="font-bold text-amber-600">{hintUses}</span> Hints Used
          </div>
        )}
      </div>

      {/* Key verse */}
      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-green-400 bg-white px-6 py-4 text-lg italic text-green-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      {/* Category mastery breakdown */}
      <div className="w-full space-y-3 text-left">
        <h3 className="text-lg font-bold text-indigo-900">
          📊 Category Mastery
        </h3>
        {Object.entries(categoryMastery).map(([cat, data]) => {
          let barColor = "bg-red-400";
          if (data.percentage >= 80) barColor = "bg-green-500";
          else if (data.percentage >= 50) barColor = "bg-amber-400";

          return (
            <div key={cat} className="rounded-lg bg-white p-4 shadow">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold capitalize text-gray-800">
                  {cat}
                </p>
                <span className="text-sm font-bold text-indigo-700">
                  {data.percentage}%
                </span>
              </div>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${data.percentage}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                {data.earned}/{data.possible} points
              </p>
            </div>
          );
        })}
      </div>

      {/* Round-by-round breakdown */}
      <div className="w-full space-y-3 text-left">
        <h3 className="text-lg font-bold text-indigo-900">
          📝 Round-by-Round Breakdown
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
            <div key={result.roundId} className="rounded-lg bg-white p-4 shadow">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-800">
                  Round {idx + 1}: {round?.promptText.slice(0, 50) ?? result.roundId}
                  {(round?.promptText.length ?? 0) > 50 ? "…" : ""}
                </p>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${pctColorClass}`}>
                  {result.score}/{result.pointsPerRound} ({pct}%)
                </span>
              </div>
              <div className="mt-1 flex gap-3 text-xs text-gray-500">
                <span className="capitalize">📋 {result.roundType}</span>
                <span className="capitalize">🏷️ {result.category}</span>
                <span>{result.correct ? "✅ Passed" : "❌ Missed"}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recommended review verses for missed rounds */}
      {missedRounds.length > 0 && (
        <div className="w-full rounded-lg bg-amber-50 p-4 text-left shadow">
          <h3 className="text-sm font-bold text-amber-800">📖 Recommended Review Verses</h3>
          <ul className="mt-2 list-inside list-disc text-sm text-amber-700">
            {missedRounds.map((r) => {
              const round = roundMap.get(r.roundId);
              return round?.verseRefs?.map((ref) => (
                <li key={`${r.roundId}-${ref}`}>{ref}</li>
              ));
            })}
          </ul>
        </div>
      )}

      {/* Teacher mode export */}
      {teacherMode && (
        <div className="w-full rounded-lg border border-blue-300 bg-blue-50 p-4 text-left text-sm text-blue-900">
          <p className="font-semibold">👩‍🏫 Teacher Export — Score Breakdown</p>
          <p className="mt-1">Total: {totalScore} / {maxScore}</p>
          <p>Mastery level: {mastery}</p>
          <p>Hint uses: {hintUses}</p>
          <p className="mt-1">Per-round: [{roundScores.join(", ")}]</p>
          <div className="mt-2">
            <p className="font-semibold">Category Summary:</p>
            {Object.entries(categoryMastery).map(([cat, data]) => (
              <p key={cat} className="capitalize">
                {cat}: {data.earned}/{data.possible} ({data.percentage}%)
              </p>
            ))}
          </div>
          <div className="mt-2">
            <p className="font-semibold">Missed Round IDs:</p>
            <p>{missedRounds.length > 0 ? missedRounds.map((r) => r.roundId).join(", ") : "None"}</p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap justify-center gap-3">
        {missedRounds.length > 0 && (
          <button
            type="button"
            onClick={onRetryMissed}
            className="min-h-[44px] rounded-xl bg-amber-500 px-6 py-3 font-bold text-white shadow-md transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
          >
            🔄 Review Missed Rounds
          </button>
        )}
        <button
          type="button"
          onClick={onRestart}
          className="min-h-[44px] rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          🔄 Try Again
        </button>
        <button
          type="button"
          onClick={onHome}
          className="min-h-[44px] rounded-xl border-2 border-indigo-300 bg-white px-6 py-3 font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          🏠 Home
        </button>
      </div>
    </div>
  );
}
