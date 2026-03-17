"use client";

import React from "react";
import type { ScriptureMasteryContent } from "@/lib/types";

interface ScriptureMasteryIntroScreenProps {
  content: ScriptureMasteryContent;
  onStart: (difficulty: "easy" | "medium" | "hard") => void;
}

export default function ScriptureMasteryIntroScreen({
  content,
  onStart,
}: Readonly<ScriptureMasteryIntroScreenProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      <div className="rounded-full bg-indigo-200 px-4 py-1 text-xs font-semibold text-indigo-800">
        {content.scripture.join(", ")}
      </div>

      <h2 className="text-2xl font-extrabold text-indigo-900 sm:text-3xl">
        {content.title}
      </h2>

      <div className="text-5xl" aria-hidden="true">
        📜
      </div>

      <p className="text-sm text-gray-600">{content.summary}</p>

      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-indigo-400 bg-white px-6 py-4 text-lg italic text-indigo-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      <div className="rounded-lg bg-white px-6 py-4 text-left text-sm text-gray-700 shadow">
        <p className="mb-2 font-bold text-indigo-800">How to Play:</p>
        <ul className="list-inside list-disc space-y-1">
          <li>Work through mastery rounds of varying types</li>
          <li><strong>Verse Clue:</strong> Select the correct verse(s) that answer the prompt</li>
          <li><strong>Match:</strong> Pair doctrinal concepts with their Scripture references</li>
          <li><strong>Order:</strong> Arrange items into the correct sequence</li>
          <li><strong>Short Answer:</strong> Type your response using key concepts</li>
          <li>Review the explanation after each round</li>
          <li>Your study report will show strengths and areas for review</li>
        </ul>
      </div>

      <p className="text-xs text-gray-500">
        {content.rounds.length} mastery rounds across multiple categories
      </p>

      <div className="rounded-lg bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
        <p className="font-semibold">Select Difficulty:</p>
        <p className="mt-1 text-xs text-indigo-600">
          Difficulty affects hint availability and scoring strictness
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => onStart("easy")}
          className="min-h-[44px] rounded-xl border-2 border-green-400 bg-white px-6 py-3 text-lg font-bold text-green-700 shadow-sm transition hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
        >
          🌱 Easy
        </button>
        <button
          type="button"
          onClick={() => onStart("medium")}
          className="min-h-[44px] rounded-xl bg-indigo-600 px-8 py-3 text-lg font-bold text-white shadow-md transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          📖 Medium
        </button>
        <button
          type="button"
          onClick={() => onStart("hard")}
          className="min-h-[44px] rounded-xl border-2 border-red-400 bg-white px-6 py-3 text-lg font-bold text-red-700 shadow-sm transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          🔥 Hard
        </button>
      </div>
    </div>
  );
}
