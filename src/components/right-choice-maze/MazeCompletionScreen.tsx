"use client";

import React from "react";
import type { RightChoiceMazeContent } from "@/lib/types";

interface MazeCompletionScreenProps {
  content: RightChoiceMazeContent;
  stars: 1 | 2 | 3;
  mistakesCount: number;
  visitedNodeIds: string[];
  onRestart: () => void;
  onHome: () => void;
}

export default function MazeCompletionScreen({
  content,
  stars,
  mistakesCount,
  visitedNodeIds,
  onRestart,
  onHome,
}: Readonly<MazeCompletionScreenProps>) {
  const starIcons = "⭐".repeat(stars) + "☆".repeat(3 - stars);
  const totalNodes = content.nodes.length;

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Celebration */}
      <div className="text-5xl" aria-hidden="true">
        🎉
      </div>

      <h2 className="text-2xl font-extrabold text-amber-900">
        You Reached the Goal!
      </h2>

      {/* Stars */}
      <div
        className="text-4xl tracking-widest"
        aria-label={`${stars} out of 3 stars`}
      >
        {starIcons}
      </div>

      {/* Key verse recap */}
      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-green-400 bg-white px-6 py-4 text-lg italic text-green-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      {/* Stats */}
      <div className="flex gap-6 text-sm text-gray-600">
        <div>
          <span className="font-bold text-amber-700">{stars}</span> / 3 Stars
        </div>
        <div>
          <span className="font-bold text-green-600">
            {visitedNodeIds.length}
          </span>{" "}
          / {totalNodes} Nodes visited
        </div>
        <div>
          <span className="font-bold text-purple-600">{mistakesCount}</span>{" "}
          {mistakesCount === 1 ? "Retry" : "Retries"}
        </div>
      </div>

      {/* Journey recap */}
      <div className="w-full rounded-lg bg-white p-4 text-left shadow">
        <p className="mb-2 font-bold text-amber-800">Your Journey:</p>
        <ol className="list-inside list-decimal space-y-1 text-sm text-gray-700">
          {content.nodes
            .filter(
              (n) => visitedNodeIds.includes(n.id) || n.isGoal
            )
            .map((node) => {
              const correctOption = node.options.find((o) => o.isCorrect);
              return (
                <li key={node.id}>
                  <span className="font-medium">{node.promptText}</span>
                  {correctOption && (
                    <span className="ml-1 text-green-700">
                      → {correctOption.label}
                    </span>
                  )}
                </li>
              );
            })}
        </ol>
      </div>

      {/* Scripture */}
      <p className="text-xs text-gray-500">
        {content.scripture.join(", ")}
      </p>

      {/* Summary */}
      <p className="text-sm text-gray-600">{content.summary}</p>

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
    </div>
  );
}
