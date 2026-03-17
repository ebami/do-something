"use client";

import React from "react";
import type { ScriptureReasoningRound } from "@/lib/types";

interface ReasoningPromptProps {
  round: ScriptureReasoningRound;
  roundIndex: number;
  totalRounds: number;
}

export default function ReasoningPrompt({
  round,
  roundIndex,
  totalRounds,
}: Readonly<ReasoningPromptProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-700">
          Round {roundIndex + 1} of {totalRounds}
        </span>
      </div>
      <div className="w-full rounded-xl bg-white p-6 shadow-md">
        <div className="mb-2 text-3xl" aria-hidden="true">
          📖
        </div>
        <p className="text-lg font-semibold leading-relaxed text-gray-800">
          {round.promptText}
        </p>
        <p className="mt-3 text-xs text-gray-500">
          Select {round.minCorrectSelections} or more supporting verses from the
          cards below.
        </p>
      </div>
    </div>
  );
}
