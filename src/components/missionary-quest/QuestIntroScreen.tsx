"use client";

import React from "react";
import type { MissionaryQuestContent } from "@/lib/types";

interface QuestIntroScreenProps {
  content: MissionaryQuestContent;
  onStart: () => void;
}

export default function QuestIntroScreen({
  content,
  onStart,
}: Readonly<QuestIntroScreenProps>) {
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

      {/* Quest icon */}
      <div className="text-5xl" aria-hidden="true">
        🗺️
      </div>

      <p className="text-sm text-gray-600">{content.summary}</p>

      {/* Key verse */}
      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-amber-400 bg-white px-6 py-4 text-lg italic text-amber-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      {/* How to play */}
      <div className="rounded-lg bg-white px-6 py-4 text-left text-sm text-gray-700 shadow">
        <p className="mb-2 font-bold text-amber-800">How to Play:</p>
        <ul className="list-inside list-disc space-y-1">
          <li>Visit different locations on the town map</li>
          <li>Meet people who need help in your community</li>
          <li>Choose the best way to serve and witness</li>
          <li>Complete all missions to finish the quest!</li>
        </ul>
      </div>

      {/* Location count */}
      <p className="text-xs text-gray-500">
        {content.locations.length} missions to complete
      </p>

      {/* Start button */}
      <button
        type="button"
        onClick={onStart}
        className="min-h-[44px] min-w-[160px] rounded-xl bg-amber-500 px-8 py-4 text-lg font-bold text-white shadow transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
      >
        🗺️ Start the Quest!
      </button>
    </div>
  );
}
