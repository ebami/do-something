"use client";

import React from "react";
import type { VerseBuilderContent } from "@/lib/types";

interface IntroScreenProps {
  content: VerseBuilderContent;
  onSelectDifficulty: (mode: "easy" | "standard") => void;
}

export default function IntroScreen({
  content,
  onSelectDifficulty,
}: Readonly<IntroScreenProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Scripture badge */}
      <div className="rounded-full bg-amber-200 px-4 py-1 text-xs font-semibold text-amber-800">
        {content.scripture.join(", ")}
      </div>

      {/* Title */}
      <h2 className="text-2xl font-extrabold text-amber-900 sm:text-3xl">
        {content.title}
      </h2>

      <p className="text-sm text-gray-600">{content.summary}</p>

      {/* Verse preview */}
      <blockquote className="rounded-xl border-l-4 border-amber-400 bg-white px-6 py-4 text-lg italic text-amber-900 shadow">
        &ldquo;{content.verse.text}&rdquo;
        <footer className="mt-2 text-sm font-medium not-italic text-gray-500">
          — {content.verse.reference}
        </footer>
      </blockquote>

      {/* Difficulty select */}
      <p className="text-sm font-medium text-gray-700">
        Choose your level:
      </p>

      <div className="flex gap-4">
        <DifficultyButton
          label="Easy"
          description="Phrase chunks"
          onClick={() => onSelectDifficulty("easy")}
        />
        <DifficultyButton
          label="Standard"
          description="Word-by-word"
          onClick={() => onSelectDifficulty("standard")}
        />
      </div>
    </div>
  );
}

function DifficultyButton({
  label,
  description,
  onClick,
}: Readonly<{
  label: string;
  description: string;
  onClick: () => void;
}>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[44px] min-w-[120px] rounded-xl bg-amber-500 px-6 py-3 text-white shadow transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
    >
      <span className="block text-lg font-bold">{label}</span>
      <span className="block text-xs opacity-80">{description}</span>
    </button>
  );
}
