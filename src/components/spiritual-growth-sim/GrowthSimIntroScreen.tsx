"use client";

import React from "react";
import type { SpiritualGrowthSimContent } from "@/lib/types";

interface GrowthSimIntroScreenProps {
  content: SpiritualGrowthSimContent;
  onStart: () => void;
}

export default function GrowthSimIntroScreen({
  content,
  onStart,
}: Readonly<GrowthSimIntroScreenProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Scripture badge */}
      <div className="rounded-full bg-emerald-200 px-4 py-1 text-xs font-semibold text-emerald-800">
        {content.scripture.join(", ")}
      </div>

      {/* Title */}
      <h2 className="text-2xl font-extrabold text-emerald-900 sm:text-3xl">
        {content.title}
      </h2>

      <div className="text-5xl" aria-hidden="true">
        🌱
      </div>

      <p className="text-sm text-gray-600">{content.summary}</p>

      {/* Key verse */}
      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-emerald-400 bg-white px-6 py-4 text-lg italic text-emerald-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      {/* How to play */}
      <div className="rounded-lg bg-white px-6 py-4 text-left text-sm text-gray-700 shadow">
        <p className="mb-2 font-bold text-emerald-800">How to Play:</p>
        <ul className="list-inside list-disc space-y-1">
          <li>You will walk through a simulated week of daily events</li>
          <li>Each event presents a choice that affects your spiritual attributes</li>
          <li>Watch how <strong>Faith, Compassion, Readiness, Discernment</strong> and <strong>Perseverance</strong> change</li>
          <li>After each choice, you&apos;ll see the impact with Scripture context</li>
          <li>At the end, review your spiritual health summary and reflect</li>
        </ul>
      </div>

      {/* Starting attributes */}
      <div className="w-full rounded-lg bg-emerald-50 px-4 py-3 text-left text-sm text-emerald-800">
        <p className="mb-2 font-semibold">Starting Attributes:</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {content.attributes.map((attr) => (
            <div
              key={attr.id}
              className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm"
            >
              <span className="font-medium">{attr.label}</span>
              <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                {attr.start}/{attr.max}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-gray-500">
        {content.events.length} events across a simulated week
      </p>

      <button
        type="button"
        onClick={onStart}
        className="min-h-[44px] rounded-xl bg-emerald-600 px-10 py-4 text-lg font-bold text-white shadow-md transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
      >
        Begin Your Week
      </button>
    </div>
  );
}
