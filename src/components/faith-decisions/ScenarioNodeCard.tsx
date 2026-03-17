"use client";

import React from "react";
import type { FaithDecisionNode, FaithDecisionOption } from "@/lib/types";

interface ScenarioNodeCardProps {
  node: FaithDecisionNode;
  onSelectOption: (option: FaithDecisionOption) => void;
  /** In teacher mode, show verse refs and score deltas inline */
  teacherMode?: boolean;
}

/**
 * Displays a single scenario node: title, prompt, verse references,
 * and the list of choices.
 */
export default function ScenarioNodeCard({
  node,
  onSelectOption,
  teacherMode = false,
}: Readonly<ScenarioNodeCardProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      {/* Node header */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h3 className="mb-2 text-xl font-bold text-indigo-900">
          {node.title}
        </h3>
        <p className="text-base leading-relaxed text-gray-700">
          {node.promptText}
        </p>

        {/* Verse references */}
        <div className="mt-3 flex flex-wrap gap-2">
          {node.verseRefs.map((ref) => (
            <span
              key={ref}
              className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-medium text-indigo-700"
            >
              📖 {ref}
            </span>
          ))}
        </div>
      </div>

      {/* Choice list */}
      <fieldset className="flex flex-col gap-3" aria-label="Choose your response">
        <legend className="sr-only">Choose your response</legend>
        {node.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelectOption(opt)}
            className="min-h-[44px] rounded-lg border-2 border-indigo-200 bg-white px-5 py-3 text-left text-sm font-medium text-gray-800 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <span>{opt.label}</span>
            {teacherMode && (
              <span className="ml-2 text-xs text-blue-500">
                [score: {opt.scoreDelta ?? 0}
                {opt.reflectionTag ? `, tag: ${opt.reflectionTag}` : ""}
                {opt.nextNodeId ? `, → ${opt.nextNodeId}` : ", ending"}]
              </span>
            )}
          </button>
        ))}
      </fieldset>
    </div>
  );
}
