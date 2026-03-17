"use client";

import React from "react";

interface PathTimelineEntry {
  nodeTitle: string;
  choiceLabel: string;
  reflectionTag?: string;
  scoreDelta: number;
}

interface PathTimelineProps {
  entries: PathTimelineEntry[];
}

/**
 * A vertical timeline showing the major decisions the player made
 * throughout the game. Each entry shows the scenario title,
 * the choice made, and the reflection tag.
 */
export default function PathTimeline({
  entries,
}: Readonly<PathTimelineProps>) {
  if (entries.length === 0) return null;

  return (
    <div className="w-full max-w-xl">
      <h3 className="mb-4 text-lg font-bold text-indigo-900">
        🛤️ Your Path
      </h3>
      <ol className="relative border-l-2 border-indigo-200 pl-6">
        {entries.map((entry, i) => {
          const isPositive = entry.scoreDelta > 0;
          return (
            <li key={`${entry.nodeTitle}-${entry.choiceLabel}`} className="mb-6 last:mb-0">
              {/* Timeline dot */}
              <span
                className={`absolute -left-2.5 flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                  isPositive
                    ? "bg-green-500 text-white"
                    : "bg-amber-400 text-white"
                }`}
                aria-hidden="true"
              >
                {i + 1}
              </span>

              <div className="ml-2">
                <p className="text-sm font-semibold text-gray-800">
                  {entry.nodeTitle}
                </p>
                <p className="text-sm text-gray-600">
                  You chose: <span className="font-medium">{entry.choiceLabel}</span>
                </p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {entry.reflectionTag && (
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
                      {entry.reflectionTag}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      isPositive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {isPositive ? `+${entry.scoreDelta}` : `${entry.scoreDelta}`} pts
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export type { PathTimelineEntry };
