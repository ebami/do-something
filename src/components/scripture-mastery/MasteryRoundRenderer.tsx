"use client";

import React, { useState, useCallback } from "react";
import type { ScriptureMasteryRound } from "@/lib/types";
import VerseClueCard from "./VerseClueCard";
import DoctrineMatchBoard from "./DoctrineMatchBoard";
import ProofChainOrderer from "./ProofChainOrderer";
import ShortAnswerBox from "./ShortAnswerBox";

/* ------------------------------------------------------------------ */
/*  MasteryRoundRenderer – dispatches by roundType                     */
/* ------------------------------------------------------------------ */

interface MasteryRoundRendererProps {
  round: ScriptureMasteryRound;
  onSubmit: (answer: {
    selectedIds?: string[];
    orderedIds?: string[];
    textAnswer?: string;
  }) => void;
  showExplanation: boolean;
  roundScore: number;
  pointsPerRound: number;
  onContinue: () => void;
  isLastRound: boolean;
  teacherMode: boolean;
  difficulty: "easy" | "medium" | "hard";
}

export default function MasteryRoundRenderer({
  round,
  onSubmit,
  showExplanation,
  roundScore,
  pointsPerRound,
  onContinue,
  isLastRound,
  teacherMode,
  difficulty,
}: Readonly<MasteryRoundRendererProps>) {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = useCallback(
    (answer: { selectedIds?: string[]; orderedIds?: string[]; textAnswer?: string }) => {
      setSubmitted(true);
      onSubmit(answer);
    },
    [onSubmit]
  );

  const handleContinue = useCallback(() => {
    setSubmitted(false);
    onContinue();
  }, [onContinue]);

  const scorePct = pointsPerRound > 0 ? Math.round((roundScore / pointsPerRound) * 100) : 0;
  let scoreBadge = "bg-red-100 text-red-700";
  if (scorePct >= 80) scoreBadge = "bg-green-100 text-green-700";
  else if (scorePct >= 50) scoreBadge = "bg-amber-100 text-amber-700";

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4">
      {/* Prompt */}
      <div className="w-full rounded-xl bg-white p-6 shadow-md">
        <p className="text-lg font-semibold text-gray-800">{round.promptText}</p>
        {round.verseRefs && round.verseRefs.length > 0 && (
          <p className="mt-2 text-xs text-indigo-500">
            📖 {round.verseRefs.join(", ")}
          </p>
        )}
      </div>

      {/* Round type renderer */}
      {!submitted && round.roundType === "verse-clue" && (
        <VerseClueCard
          items={round.items ?? []}
          onSubmit={(ids: string[]) => handleSubmit({ selectedIds: ids })}
          teacherMode={teacherMode}
          difficulty={difficulty}
        />
      )}

      {!submitted && round.roundType === "match" && (
        <DoctrineMatchBoard
          items={round.items ?? []}
          onSubmit={(pairs: string[]) => handleSubmit({ selectedIds: pairs })}
          teacherMode={teacherMode}
        />
      )}

      {!submitted && round.roundType === "order" && (
        <ProofChainOrderer
          items={round.items ?? []}
          onSubmit={(ordered: string[]) => handleSubmit({ orderedIds: ordered })}
          teacherMode={teacherMode}
        />
      )}

      {!submitted && round.roundType === "short-answer" && (
        <ShortAnswerBox
          onSubmit={(text: string) => handleSubmit({ textAnswer: text })}
          teacherMode={teacherMode}
          expectedAnswer={round.expectedAnswer}
        />
      )}

      {/* Explanation / review panel */}
      {showExplanation && (
        <div className="w-full space-y-4">
          <div className="flex items-center justify-center gap-3">
            <span className={`rounded-full px-4 py-1 text-sm font-bold ${scoreBadge}`}>
              {roundScore}/{pointsPerRound} ({scorePct}%)
            </span>
          </div>

          <div className="rounded-xl border-l-4 border-indigo-400 bg-indigo-50 p-5 text-sm text-indigo-900">
            <p className="mb-1 font-bold">Explanation:</p>
            <p>{round.explanation}</p>
          </div>

          {round.verseRefs && round.verseRefs.length > 0 && (
            <div className="rounded-lg bg-white p-4 text-sm shadow">
              <p className="font-semibold text-gray-700">📖 Key Verses:</p>
              <ul className="mt-1 list-inside list-disc text-gray-600">
                {round.verseRefs.map((ref) => (
                  <li key={ref}>{ref}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={handleContinue}
            className="mx-auto flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-8 py-3 text-lg font-bold text-white shadow-md transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            {isLastRound ? "View Study Report →" : "Next Round →"}
          </button>
        </div>
      )}
    </div>
  );
}
