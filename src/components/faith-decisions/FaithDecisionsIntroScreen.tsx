"use client";

import React from "react";
import type { FaithDecisionsContent } from "@/lib/types";

interface FaithDecisionsIntroScreenProps {
  content: FaithDecisionsContent;
  onStart: () => void;
}

/**
 * Intro / home screen for the Faith Decisions game.
 * Shows lesson framing, scripture, key verse, and how-to-play.
 */
export default function FaithDecisionsIntroScreen({
  content,
  onStart,
}: Readonly<FaithDecisionsIntroScreenProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Scripture badge */}
      <div className="rounded-full bg-indigo-200 px-4 py-1 text-xs font-semibold text-indigo-800">
        {content.scripture.join(", ")}
      </div>

      {/* Title */}
      <h2 className="text-2xl font-extrabold text-indigo-900 sm:text-3xl">
        {content.title}
      </h2>

      {/* Game icon */}
      <div className="text-5xl" aria-hidden="true">
        🚶‍♂️
      </div>

      <p className="text-sm text-gray-600">{content.summary}</p>

      {/* Key verse */}
      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-indigo-400 bg-white px-6 py-4 text-lg italic text-indigo-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      {/* How to play */}
      <div className="rounded-lg bg-white px-6 py-4 text-left text-sm text-gray-700 shadow">
        <p className="mb-2 font-bold text-indigo-800">How to Play:</p>
        <ul className="list-inside list-disc space-y-1">
          <li>Read each real-life scenario carefully</li>
          <li>Choose the response that best reflects your faith</li>
          <li>See the consequences and Scripture behind each choice</li>
          <li>Reflect on your path at the end</li>
        </ul>
      </div>

      {/* Node count */}
      <p className="text-xs text-gray-500">
        {content.nodes.length} scenarios to navigate
      </p>

      {/* Start button */}
      <button
        type="button"
        onClick={onStart}
        className="min-h-[44px] rounded-xl bg-indigo-600 px-8 py-3 text-lg font-bold text-white shadow-md transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
      >
        Begin Your Journey
      </button>
    </div>
  );
}
