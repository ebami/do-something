"use client";

import React from "react";
import type { FaithDecisionsContent, FaithDecisionOption } from "@/lib/types";
import { computeFaithDecisionsScore, computeFaithDecisionsMastery } from "@/lib/scoring";
import PathTimeline from "./PathTimeline";
import type { PathTimelineEntry } from "./PathTimeline";
import ReflectionChipSelector from "./ReflectionChipSelector";

interface PathSummaryScreenProps {
  content: FaithDecisionsContent;
  /** Ordered list of [nodeId, selectedOption] pairs along the player's path */
  path: { nodeId: string; option: FaithDecisionOption }[];
  onRestart: () => void;
  onHome: () => void;
  teacherMode?: boolean;
  onReflectionOpened?: () => void;
}

const MASTERY_LABELS: Record<string, { emoji: string; label: string; colour: string }> = {
  exemplary: { emoji: "🌟", label: "Exemplary Faith", colour: "text-green-700" },
  growing: { emoji: "🌱", label: "Growing in Faith", colour: "text-amber-700" },
  beginning: { emoji: "🪴", label: "Just Beginning", colour: "text-gray-600" },
};

/**
 * Final summary screen after completing the Faith Decisions game.
 * Shows the timeline of decisions, qualitative mastery label,
 * reflection prompts, and key verse recap.
 */
export default function PathSummaryScreen({
  content,
  path,
  onRestart,
  onHome,
  teacherMode = false,
  onReflectionOpened,
}: Readonly<PathSummaryScreenProps>) {
  const maxScore = content.scoring?.maxScore ?? 20;
  const scoreDeltas = path.map((p) => p.option.scoreDelta ?? 0);
  const score = computeFaithDecisionsScore(scoreDeltas, maxScore);
  const mastery = computeFaithDecisionsMastery(score, maxScore);
  const masteryInfo = MASTERY_LABELS[mastery];

  // Build the node map for quick lookup
  const nodeMap = new Map(content.nodes.map((n) => [n.id, n]));

  const timelineEntries: PathTimelineEntry[] = path.map((p) => {
    const node = nodeMap.get(p.nodeId);
    return {
      nodeTitle: node?.title ?? p.nodeId,
      choiceLabel: p.option.label,
      reflectionTag: p.option.reflectionTag,
      scoreDelta: p.option.scoreDelta ?? 0,
    };
  });

  // Collect unique reflection tags
  const reflectionTags = Array.from(
    new Set(path.map((p) => p.option.reflectionTag).filter(Boolean))
  );

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
      {/* Celebration header */}
      <div className="text-5xl" aria-hidden="true">
        {masteryInfo.emoji}
      </div>

      <h2 className="text-2xl font-extrabold text-indigo-900">
        Journey Complete
      </h2>

      {/* Mastery label */}
      <p className={`text-lg font-bold ${masteryInfo.colour}`}>
        {masteryInfo.label}
      </p>

      {/* Score stats */}
      <div className="flex gap-6 text-sm text-gray-600">
        <div>
          <span className="font-bold text-indigo-700">{score}</span> / {maxScore} Points
        </div>
        <div>
          <span className="font-bold text-indigo-700">{path.length}</span> Decisions Made
        </div>
      </div>

      {/* Reflection tags summary */}
      {reflectionTags.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {reflectionTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Key verse recap */}
      {content.keyVerse && (
        <blockquote className="rounded-xl border-l-4 border-green-400 bg-white px-6 py-4 text-lg italic text-green-900 shadow">
          &ldquo;{content.keyVerse}&rdquo;
        </blockquote>
      )}

      {/* Path timeline */}
      <PathTimeline entries={timelineEntries} />

      {/* Reflection prompts */}
      {content.reflectionPrompts && content.reflectionPrompts.length > 0 && (
        <ReflectionChipSelector
          prompts={content.reflectionPrompts}
          onOpen={onReflectionOpened}
        />
      )}

      {/* Teacher: numeric score */}
      {teacherMode && (
        <div className="w-full rounded-lg border border-blue-300 bg-blue-50 p-4 text-left text-sm text-blue-900">
          <p className="font-semibold">👩‍🏫 Teacher View — Score Breakdown</p>
          <p className="mt-1">Raw score: {score} / {maxScore}</p>
          <p>Mastery level: {mastery}</p>
          <p className="mt-1">
            Deltas: [{scoreDeltas.join(", ")}]
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={onRestart}
          className="min-h-[44px] rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          🔄 Try Again
        </button>
        <button
          type="button"
          onClick={onHome}
          className="min-h-[44px] rounded-xl border-2 border-indigo-300 bg-white px-6 py-3 font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          🏠 Home
        </button>
      </div>
    </div>
  );
}
