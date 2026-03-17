"use client";

import React from "react";
import type {
  SpiritualGrowthSimContent,
  SpiritualGrowthAttribute,
} from "@/lib/types";
import {
  computeGrowthSimScore,
  computeGrowthSimMastery,
  interpretAttributeLevel,
} from "@/lib/scoring";

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */

export type EventChoice = {
  eventId: string;
  eventTitle: string;
  day: number;
  chosenOptionId: string;
  chosenLabel: string;
  resultText: string;
  attributeEffects: Record<string, number>;
};

interface DebriefReportProps {
  content: SpiritualGrowthSimContent;
  attributeValues: Record<string, number>;
  attributeSnapshots: Record<string, number>[];
  choices: EventChoice[];
  onRestart: () => void;
  onHome: () => void;
  teacherMode?: boolean;
  previousRun?: {
    attributeValues: Record<string, number>;
    choices: EventChoice[];
  } | null;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                           */
/* ------------------------------------------------------------------ */

const MASTERY_LABELS: Record<
  string,
  { emoji: string; label: string; colour: string }
> = {
  exemplary: {
    emoji: "🏆",
    label: "Faithful Steward",
    colour: "text-green-700",
  },
  growing: {
    emoji: "🌿",
    label: "Growing in Grace",
    colour: "text-amber-700",
  },
  beginning: {
    emoji: "🌱",
    label: "Seeking Growth",
    colour: "text-gray-600",
  },
};

const LEVEL_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  strong: { color: "text-green-700", bg: "bg-green-400", label: "Strong" },
  steady: { color: "text-amber-700", bg: "bg-amber-400", label: "Steady" },
  "needs-attention": { color: "text-red-600", bg: "bg-red-400", label: "Needs Attention" },
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

function deltaColorClass(delta: number): string {
  if (delta > 0) return "text-green-600";
  if (delta < 0) return "text-red-500";
  return "text-gray-500";
}

function formatDelta(delta: number): string {
  if (delta > 0) return "+" + String(delta);
  if (delta === 0) return "±0";
  return String(delta);
}

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */

export default function DebriefReport({
  content,
  attributeValues,
  attributeSnapshots,
  choices,
  onRestart,
  onHome,
  teacherMode = false,
  previousRun,
}: Readonly<DebriefReportProps>) {
  const maxScore = content.scoring?.maxScore ?? 100;
  const startValues: Record<string, number> = {};
  for (const attr of content.attributes) {
    startValues[attr.id] = attr.start;
  }

  const score = computeGrowthSimScore(attributeSnapshots, startValues, maxScore);
  const mastery = computeGrowthSimMastery(score, maxScore);
  const masteryInfo = MASTERY_LABELS[mastery];

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Hero */}
      <div className="text-5xl" aria-hidden="true">
        {masteryInfo.emoji}
      </div>
      <h2 className="text-2xl font-extrabold text-emerald-900">
        Week Summary
      </h2>
      <p className={`text-lg font-bold ${masteryInfo.colour}`}>
        {masteryInfo.label}
      </p>

      {/* Key verse */}
      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-emerald-400 bg-white px-6 py-4 text-lg italic text-emerald-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      {/* Final attribute summary */}
      <div className="w-full space-y-3 text-left">
        <h3 className="text-lg font-bold text-emerald-900">
          📊 Final Spiritual Health
        </h3>
        {content.attributes.map((attr: SpiritualGrowthAttribute) => {
          const val = attributeValues[attr.id] ?? attr.start;
          const delta = val - attr.start;
          const level = interpretAttributeLevel(val, attr.max);
          const style = LEVEL_STYLES[level];

          return (
            <div key={attr.id} className="rounded-lg bg-white p-4 shadow">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-800">
                  {attr.label}
                </p>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold ${deltaColorClass(delta)}`}
                  >
                    {formatDelta(delta)}
                  </span>
                  <span className={`text-sm font-bold ${style.color}`}>
                    {val}/{attr.max}
                  </span>
                </div>
              </div>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className={`h-full rounded-full transition-all ${style.bg}`}
                  style={{ width: `${(val / attr.max) * 100}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">{style.label}</p>
            </div>
          );
        })}
      </div>

      {/* Choices timeline */}
      <div className="w-full space-y-3 text-left">
        <h3 className="text-lg font-bold text-emerald-900">
          📝 Your Choices This Week
        </h3>
        {choices.map((choice, idx) => (
          <div key={choice.eventId} className="rounded-lg bg-white p-4 shadow">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                Day {choice.day}
              </span>
              <span className="text-sm font-semibold text-gray-800">
                Event {idx + 1}: {choice.eventTitle}
              </span>
            </div>
            <p className="mt-1 text-sm text-emerald-700">
              ✓ {choice.chosenLabel}
            </p>
            <p className="mt-1 text-xs text-gray-500">{choice.resultText}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {Object.entries(choice.attributeEffects).map(([key, delta]) => {
                const sign = delta > 0 ? "+" : "";
                return (
                  <span
                    key={key}
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      delta > 0
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {key}: {sign}{delta}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Debrief prompts */}
      <div className="w-full rounded-lg bg-emerald-50 p-5 text-left shadow">
        <h3 className="mb-3 text-lg font-bold text-emerald-900">
          💭 Reflection Questions
        </h3>
        <ol className="list-inside list-decimal space-y-2 text-sm text-gray-700">
          {content.debriefPrompts.map((prompt) => (
            <li key={prompt}>{prompt}</li>
          ))}
        </ol>
      </div>

      {/* Compare-run (teacher mode) */}
      {teacherMode && previousRun && (
        <div className="w-full rounded-lg border border-blue-300 bg-blue-50 p-5 text-left">
          <h3 className="mb-3 text-lg font-bold text-blue-900">
            📊 Compare Runs (Teacher Mode)
          </h3>
          <div className="space-y-2">
            {content.attributes.map((attr: SpiritualGrowthAttribute) => {
              const currentVal = attributeValues[attr.id] ?? attr.start;
              const prevVal = previousRun.attributeValues[attr.id] ?? attr.start;
              const diff = currentVal - prevVal;
              return (
                <div key={attr.id} className="flex items-center gap-3 text-sm">
                  <span className="w-28 font-medium text-gray-700">
                    {attr.label}
                  </span>
                  <span className="text-gray-500">
                    Prev: {prevVal}
                  </span>
                  <span className="text-gray-500">
                    Now: {currentVal}
                  </span>
                  <span
                    className={`font-bold ${deltaColorClass(diff)}`}
                  >
                    {formatDelta(diff)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={onRestart}
          className="min-h-[44px] rounded-xl bg-emerald-600 px-8 py-3 text-base font-bold text-white shadow transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          🔄 Run Again
        </button>
        <button
          type="button"
          onClick={onHome}
          className="min-h-[44px] rounded-xl border-2 border-emerald-300 bg-white px-8 py-3 text-base font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          🏠 Home
        </button>
      </div>
    </div>
  );
}
