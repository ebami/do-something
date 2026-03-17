"use client";

import React, { useState, useCallback } from "react";

/* ------------------------------------------------------------------ */
/*  ShortAnswerBox – typed response with keyword rubric                */
/* ------------------------------------------------------------------ */

interface ShortAnswerBoxProps {
  onSubmit: (text: string) => void;
  teacherMode: boolean;
  expectedAnswer?: string;
}

export default function ShortAnswerBox({
  onSubmit,
  teacherMode,
  expectedAnswer,
}: Readonly<ShortAnswerBoxProps>) {
  const [text, setText] = useState("");

  const handleSubmit = useCallback(() => {
    if (text.trim().length === 0) return;
    onSubmit(text.trim());
  }, [onSubmit, text]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && e.ctrlKey) {
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  return (
    <div className="w-full space-y-3">
      <label htmlFor="short-answer-input" className="block text-sm font-medium text-gray-700">
        Your response:
      </label>
      <textarea
        id="short-answer-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={4}
        placeholder="Type your answer here… (Ctrl+Enter to submit)"
        className="w-full rounded-lg border-2 border-gray-200 p-4 text-sm text-gray-800 placeholder-gray-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <p className="text-xs text-gray-400">
        Include key concepts and Scripture references for full marks.
      </p>

      {teacherMode && expectedAnswer && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
          <span className="font-semibold">👩‍🏫 Expected keywords:</span>{" "}
          {expectedAnswer}
        </div>
      )}

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={text.trim().length === 0}
          className={`min-h-[44px] rounded-xl px-8 py-3 text-lg font-bold shadow-md transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
            text.trim().length > 0
              ? "bg-indigo-600 text-white hover:bg-indigo-700"
              : "cursor-not-allowed bg-gray-300 text-gray-500"
          }`}
        >
          Submit Answer
        </button>
      </div>
    </div>
  );
}
