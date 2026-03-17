"use client";

import React, { useState, useCallback } from "react";
import type { MazeNode, MazeOption } from "@/lib/types";

interface DecisionCardProps {
  node: MazeNode;
  teacherMode: boolean;
  onCorrectChoice: (option: MazeOption) => void;
  onWrongChoice: (option: MazeOption) => void;
}

/**
 * Decision card presented at each maze node.
 * Shows a scenario prompt and two choice buttons.
 * On wrong answer, shows explanation and lets the player retry.
 */
export default function DecisionCard({
  node,
  teacherMode,
  onCorrectChoice,
  onWrongChoice,
}: Readonly<DecisionCardProps>) {
  const [feedback, setFeedback] = useState<{
    text: string;
    isCorrect: boolean;
  } | null>(null);

  const handleChoice = useCallback(
    (option: MazeOption) => {
      if (option.isCorrect) {
        setFeedback({ text: option.feedbackText, isCorrect: true });
        // Short delay to show feedback before advancing
        setTimeout(() => {
          onCorrectChoice(option);
          setFeedback(null);
        }, 1800);
      } else {
        setFeedback({ text: option.feedbackText, isCorrect: false });
        onWrongChoice(option);
      }
    },
    [onCorrectChoice, onWrongChoice]
  );

  const handleRetry = useCallback(() => {
    setFeedback(null);
  }, []);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      {/* Scenario prompt */}
      <div className="w-full rounded-xl border-2 border-amber-200 bg-white p-6 shadow-md">
        <p className="text-center text-lg font-semibold text-amber-900 sm:text-xl">
          {node.promptText}
        </p>
      </div>

      {/* Teacher mode: reveal correct answer */}
      {teacherMode && (
        <div className="w-full rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
          <p className="font-bold">🔑 Teacher Mode — Node: {node.id}</p>
          <p className="mt-1">
            Correct answer:{" "}
            <span className="font-semibold">
              {node.options.find((o) => o.isCorrect)?.label ?? "—"}
            </span>
          </p>
        </div>
      )}

      {/* Feedback area */}
      {feedback && (
        <div
          className={`w-full rounded-xl border-2 p-5 text-center shadow ${
            feedback.isCorrect
              ? "border-green-300 bg-green-50"
              : "border-red-200 bg-red-50"
          }`}
          role="alert"
          aria-live="assertive"
        >
          <p className="mb-1 text-2xl" aria-hidden="true">
            {feedback.isCorrect ? "✅" : "💭"}
          </p>
          <p
            className={`text-sm font-medium ${
              feedback.isCorrect ? "text-green-800" : "text-red-800"
            }`}
          >
            {feedback.text}
          </p>

          {/* Retry button for wrong answers */}
          {!feedback.isCorrect && (
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 min-h-[44px] rounded-lg bg-amber-500 px-6 py-2 font-bold text-white shadow transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
            >
              🔄 Try Again
            </button>
          )}
        </div>
      )}

      {/* Choice buttons (hidden when showing correct feedback) */}
      {!feedback?.isCorrect && (
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          {node.options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => handleChoice(option)}
              disabled={feedback != null}
              className={`min-h-[44px] flex-1 rounded-xl border-2 px-6 py-4 text-base font-semibold shadow transition sm:max-w-[240px] sm:text-lg
                ${
                  feedback
                    ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
                    : "border-amber-300 bg-white text-amber-800 hover:border-amber-500 hover:bg-amber-50"
                }
                focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2`}
              aria-label={option.label}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
