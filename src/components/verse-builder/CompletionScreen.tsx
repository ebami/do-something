"use client";

import React from "react";
import type { VerseBuilderContent } from "@/lib/types";

interface CompletionScreenProps {
  content: VerseBuilderContent;
  stars: 1 | 2 | 3;
  hintUses: number;
  onRestart: () => void;
  onHome: () => void;
}

export default function CompletionScreen({
  content,
  stars,
  hintUses,
  onRestart,
  onHome,
}: Readonly<CompletionScreenProps>) {
  const starIcons = "⭐".repeat(stars) + "☆".repeat(3 - stars);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Celebration */}
      <div className="text-5xl" aria-hidden="true">
        🎉
      </div>

      <h2 className="text-2xl font-extrabold text-amber-900">
        Great Job!
      </h2>

      {/* Stars */}
      <div
        className="text-4xl tracking-widest"
        aria-label={`${stars} out of 3 stars`}
      >
        {starIcons}
      </div>

      {/* Verse recap */}
      <blockquote className="rounded-xl border-l-4 border-green-400 bg-white px-6 py-4 text-lg italic text-green-900 shadow">
        &ldquo;{content.verse.text}&rdquo;
        <footer className="mt-2 text-sm font-medium not-italic text-gray-500">
          — {content.verse.reference}
        </footer>
      </blockquote>

      {/* Stats */}
      <div className="flex gap-6 text-sm text-gray-600">
        <div>
          <span className="font-bold text-amber-700">{stars}</span> / 3 Stars
        </div>
        <div>
          <span className="font-bold text-purple-600">{hintUses}</span> Hints
          used
        </div>
      </div>

      {/* Scripture */}
      <p className="text-xs text-gray-500">
        {content.scripture.join(", ")}
      </p>

      {/* Key verse */}
      {content.keyVerse && (
        <p className="text-sm font-medium text-amber-800">
          Key Verse: {content.keyVerse}
        </p>
      )}

      {/* Actions */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={onRestart}
          className="min-h-[44px] rounded-xl bg-amber-500 px-6 py-3 font-bold text-white shadow transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
        >
          🔄 Play Again
        </button>
        <button
          type="button"
          onClick={onHome}
          className="min-h-[44px] rounded-xl bg-gray-200 px-6 py-3 font-bold text-gray-700 shadow transition hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
        >
          🏠 Home
        </button>
      </div>

      {/* Summary */}
      <p className="text-sm text-gray-600">{content.summary}</p>
    </div>
  );
}
