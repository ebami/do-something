"use client";

import React from "react";
import type { FaithDecisionOption, FaithDecisionNode } from "@/lib/types";

interface ConsequencePanelProps {
  /** The option the player selected */
  option: FaithDecisionOption;
  /** The node the option belonged to */
  node: FaithDecisionNode;
  /** Whether this was the final node */
  isEnding: boolean;
  /** Continue to next scenario or finish */
  onContinue: () => void;
}

/**
 * Shows the immediate consequence of a choice, the relevant verse,
 * and a continue button.
 */
export default function ConsequencePanel({
  option,
  node,
  isEnding,
  onContinue,
}: Readonly<ConsequencePanelProps>) {
  const scoreDelta = option.scoreDelta ?? 0;
  const isPositive = scoreDelta > 0;

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      {/* Consequence card */}
      <div
        className={`w-full rounded-lg border-l-4 p-6 shadow ${
          isPositive
            ? "border-green-400 bg-green-50"
            : "border-amber-400 bg-amber-50"
        }`}
      >
        {/* Icon + label indicator (not colour-only) */}
        <div className="mb-2 flex items-center gap-2">
          <span className="text-2xl" aria-hidden="true">
            {isPositive ? "✅" : "💭"}
          </span>
          <span
            className={`text-sm font-semibold ${
              isPositive ? "text-green-800" : "text-amber-800"
            }`}
          >
            {isPositive ? "Strong Choice" : "Something to Think About"}
          </span>
        </div>

        <p className="text-base leading-relaxed text-gray-800">
          {option.consequenceText}
        </p>

        {/* Reflection tag chip */}
        {option.reflectionTag && (
          <span className="mt-3 inline-block rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-medium text-indigo-700">
            {option.reflectionTag}
          </span>
        )}
      </div>

      {/* Verse note */}
      <div className="w-full rounded-lg bg-white p-4 shadow">
        <p className="mb-1 text-xs font-semibold text-indigo-700">
          📖 Scripture Connection
        </p>
        <p className="text-sm text-gray-600">
          {node.verseRefs.join("; ")}
        </p>
      </div>

      {/* Continue button */}
      <button
        type="button"
        onClick={onContinue}
        className="min-h-[44px] rounded-xl bg-indigo-600 px-8 py-3 text-lg font-bold text-white shadow-md transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
      >
        {isEnding ? "See Your Path Summary" : "Continue →"}
      </button>
    </div>
  );
}
