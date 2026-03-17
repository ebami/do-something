"use client";

import React from "react";
import type { FaithDecisionsContent } from "@/lib/types";

interface FaithDecisionsTeacherPanelProps {
  content: FaithDecisionsContent;
  currentNodeId?: string;
  visitedNodeIds?: string[];
}

/**
 * Teacher Mode panel for Faith Decisions.
 *
 * Reveals the full node graph, all branch outcomes, hidden score
 * deltas, verse references, and provides a printable discussion view.
 */
export default function FaithDecisionsTeacherPanel({
  content,
  currentNodeId,
  visitedNodeIds = [],
}: Readonly<FaithDecisionsTeacherPanelProps>) {
  const visitedSet = new Set(visitedNodeIds);

  return (
    <div className="w-full max-w-2xl rounded-lg border border-blue-300 bg-blue-50 p-6 text-sm text-blue-900 shadow-md print:shadow-none">
      <h3 className="mb-3 text-lg font-bold">
        👩‍🏫 Teacher Mode — {content.title}
      </h3>

      {/* Meta info */}
      <div className="mb-4 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="font-semibold">Content ID:</span> {content.id}
        </div>
        <div>
          <span className="font-semibold">Game Type:</span> {content.gameType}
        </div>
        <div>
          <span className="font-semibold">Lesson:</span> {content.lessonTitle}
        </div>
        <div>
          <span className="font-semibold">Lesson Ref:</span>{" "}
          {content.lessonRef ?? "—"}
        </div>
        <div>
          <span className="font-semibold">Age Band:</span> {content.ageBand}
        </div>
        <div>
          <span className="font-semibold">Total Nodes:</span>{" "}
          {content.nodes.length}
        </div>
        <div>
          <span className="font-semibold">Start Node:</span>{" "}
          {content.startNodeId}
        </div>
        <div>
          <span className="font-semibold">Max Score:</span>{" "}
          {content.scoring?.maxScore ?? "—"}
        </div>
      </div>

      {/* Scripture references */}
      <div className="mb-4">
        <p className="font-semibold">📖 Scripture:</p>
        <ul className="ml-4 list-disc">
          {content.scripture.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>

      {/* Key verse */}
      {content.keyVerse && (
        <p className="mb-4">
          <span className="font-semibold">🔑 Key Verse:</span>{" "}
          {content.keyVerse}
        </p>
      )}

      {/* Teacher notes */}
      {content.teacherNotes && content.teacherNotes.length > 0 && (
        <div className="mb-4">
          <p className="font-semibold">📝 Teacher Notes:</p>
          <ul className="ml-4 list-disc">
            {content.teacherNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Full node graph */}
      <div className="mb-2">
        <p className="mb-2 font-semibold">🗺️ Full Decision Tree:</p>
      </div>

      <div className="space-y-4">
        {content.nodes.map((node) => {
          const isCurrent = node.id === currentNodeId;
          const isVisited = visitedSet.has(node.id);

          let borderClasses = "border-gray-200 bg-white";
          if (isCurrent) {
            borderClasses = "border-blue-500 bg-blue-100";
          } else if (isVisited) {
            borderClasses = "border-green-300 bg-green-50";
          }

          return (
            <div
              key={node.id}
              className={`rounded-lg border p-4 ${borderClasses}`}
            >
              <div className="mb-1 flex items-center gap-2">
                <span className="font-bold text-blue-800">
                  [{node.id}] {node.title}
                </span>
                {node.isEnding && (
                  <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    ENDING
                  </span>
                )}
                {isCurrent && (
                  <span className="rounded bg-blue-500 px-2 py-0.5 text-xs font-medium text-white">
                    CURRENT
                  </span>
                )}
                {isVisited && !isCurrent && (
                  <span className="rounded bg-green-200 px-2 py-0.5 text-xs font-medium text-green-800">
                    VISITED
                  </span>
                )}
              </div>

              <p className="mb-1 text-xs text-gray-600">{node.promptText}</p>
              <p className="mb-2 text-xs text-indigo-600">
                Verses: {node.verseRefs.join(", ")}
              </p>

              <div className="ml-4 space-y-1">
                {node.options.map((opt) => (
                  <div
                    key={opt.id}
                    className="rounded bg-gray-50 px-3 py-1 text-xs"
                  >
                    <span className="font-medium">[{opt.id}]</span>{" "}
                    {opt.label}{" "}
                    <span className="text-gray-400">
                      → {opt.nextNodeId ?? "END"} | score:{" "}
                      {opt.scoreDelta ?? 0} | tag: {opt.reflectionTag ?? "—"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reflection prompts */}
      {content.reflectionPrompts && content.reflectionPrompts.length > 0 && (
        <div className="mt-4">
          <p className="font-semibold">💬 Reflection Prompts:</p>
          <ol className="ml-4 list-decimal">
            {content.reflectionPrompts.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
