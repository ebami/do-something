"use client";

import React from "react";
import type { ScriptureReasoningContent } from "@/lib/types";

interface ScriptureReasoningIntroScreenProps {
  content: ScriptureReasoningContent;
  onStartPractice: () => void;
  onStartChallenge: () => void;
}

export default function ScriptureReasoningIntroScreen({
  content,
  onStartPractice,
  onStartChallenge,
}: Readonly<ScriptureReasoningIntroScreenProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      <div className="rounded-full bg-teal-200 px-4 py-1 text-xs font-semibold text-teal-800">
        {content.scripture.join(", ")}
      </div>

      <h2 className="text-2xl font-extrabold text-teal-900 sm:text-3xl">
        {content.title}
      </h2>

      <div className="text-5xl" aria-hidden="true">
        📖
      </div>

      <p className="text-sm text-gray-600">{content.summary}</p>

      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-teal-400 bg-white px-6 py-4 text-lg italic text-teal-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      <div className="rounded-lg bg-white px-6 py-4 text-left text-sm text-gray-700 shadow">
        <p className="mb-2 font-bold text-teal-800">How to Play:</p>
        <ul className="list-inside list-disc space-y-1">
          <li>Read each claim or question carefully</li>
          <li>Select the verse cards that best support the claim</li>
          <li>Mark your best leading verse with ⭐</li>
          <li>Complete the sentence starters to build your explanation</li>
          <li>Review the model answer and learn from the differences</li>
        </ul>
      </div>

      <div className="rounded-lg bg-teal-50 px-4 py-3 text-sm text-teal-800">
        <p className="font-semibold">Two Modes:</p>
        <ul className="mt-1 list-inside list-disc text-xs">
          <li>
            <strong>Practice:</strong> Immediate feedback after each step
          </li>
          <li>
            <strong>Challenge:</strong> Full review at end of each round
          </li>
        </ul>
      </div>

      <p className="text-xs text-gray-500">
        {content.rounds.length} reasoning rounds
      </p>

      <div className="flex gap-4">
        <button
          type="button"
          onClick={onStartPractice}
          className="min-h-[44px] rounded-xl bg-teal-600 px-8 py-3 text-lg font-bold text-white shadow-md transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
        >
          Practice Mode
        </button>
        <button
          type="button"
          onClick={onStartChallenge}
          className="min-h-[44px] rounded-xl border-2 border-teal-400 bg-white px-8 py-3 text-lg font-bold text-teal-700 shadow-sm transition hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
        >
          Challenge Mode
        </button>
      </div>
    </div>
  );
}
