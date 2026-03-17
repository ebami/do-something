"use client";

import React, { useState, useCallback } from "react";
import type { MissionTask, MissionTaskOption } from "@/lib/types";

interface MissionTaskRendererProps {
  task: MissionTask;
  teacherMode: boolean;
  onComplete: () => void;
  onWrongChoice: () => void;
  onHintUsed: () => void;
}

/**
 * Renders the interactive portion of a mission task.
 * For "choice" type tasks, renders multiple-choice buttons.
 * Future types (match, sequence) can be added here.
 */
export default function MissionTaskRenderer({
  task,
  teacherMode,
  onComplete,
  onWrongChoice,
  onHintUsed,
}: Readonly<MissionTaskRendererProps>) {
  const [feedback, setFeedback] = useState<{
    text: string;
    isCorrect: boolean;
  } | null>(null);
  const [hintShown, setHintShown] = useState(false);

  const handleChoice = useCallback(
    (option: MissionTaskOption) => {
      if (option.isCorrect) {
        setFeedback({ text: task.resolutionText, isCorrect: true });
        // Short delay before advancing
        setTimeout(() => {
          onComplete();
        }, 2200);
      } else {
        setFeedback({
          text: "That's not the best choice. Think about what the Scripture says and try again!",
          isCorrect: false,
        });
        onWrongChoice();
      }
    },
    [task.resolutionText, onComplete, onWrongChoice]
  );

  const handleRetry = useCallback(() => {
    setFeedback(null);
  }, []);

  const handleShowHint = useCallback(() => {
    setHintShown(true);
    onHintUsed();
  }, [onHintUsed]);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      {/* Task prompt */}
      <div className="w-full rounded-xl border-2 border-amber-200 bg-white p-6 shadow-md">
        <p className="text-center text-lg font-semibold text-amber-900 sm:text-xl">
          {task.promptText}
        </p>
      </div>

      {/* Scripture references */}
      <div className="flex flex-wrap justify-center gap-2">
        {task.verseRefs.map((ref) => (
          <span
            key={ref}
            className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800"
          >
            📖 {ref}
          </span>
        ))}
      </div>

      {/* Teacher mode: reveal correct answer */}
      {teacherMode && task.options && (
        <div className="w-full rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
          <p className="font-bold">🔑 Teacher Mode — Task: {task.id}</p>
          <p className="mt-1">
            Correct answer:{" "}
            <span className="font-semibold">
              {task.options.find((o) => o.isCorrect)?.label ?? "—"}
            </span>
          </p>
        </div>
      )}

      {/* Hint button */}
      {!hintShown && !feedback && (
        <button
          type="button"
          onClick={handleShowHint}
          className="min-h-[44px] rounded-lg bg-purple-100 px-4 py-2 text-sm font-medium text-purple-800 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2"
        >
          💡 Need a Hint?
        </button>
      )}

      {/* Hint display */}
      {hintShown && !feedback && (
        <div className="w-full rounded-lg border border-purple-200 bg-purple-50 p-3 text-sm text-purple-800">
          <p className="font-bold">💡 Hint:</p>
          <p className="mt-1">
            Read {task.verseRefs.join(" and ")} to find the answer. Think about
            what Jesus would want you to do.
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

      {/* Choice buttons (for choice-type tasks) */}
      {task.type === "choice" && task.options && !feedback?.isCorrect && (
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          {task.options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => handleChoice(option)}
              disabled={feedback != null}
              className={`min-h-[44px] flex-1 rounded-xl border-2 px-6 py-4 text-base font-semibold shadow transition sm:max-w-[280px] sm:text-lg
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
