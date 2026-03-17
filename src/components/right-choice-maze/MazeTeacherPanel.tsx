"use client";

import React from "react";
import type { RightChoiceMazeContent } from "@/lib/types";

interface MazeTeacherPanelProps {
  content: RightChoiceMazeContent;
  currentNodeId?: string;
  onJumpToNode?: (nodeId: string) => void;
}

/**
 * Teacher Mode panel for Right Choice Maze.
 *
 * Reveals the full node graph, correct answers at each node,
 * jump-to-node controls for class discussion, and a printable
 * scenario list / answer key.
 */
export default function MazeTeacherPanel({
  content,
  currentNodeId,
  onJumpToNode,
}: Readonly<MazeTeacherPanelProps>) {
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
          <span className="font-semibold">Unit Ref:</span>{" "}
          {content.unitRef ?? "—"}
        </div>
        <div>
          <span className="font-semibold">Age Band:</span> {content.ageBand}
        </div>
        <div>
          <span className="font-semibold">Start Node:</span>{" "}
          {content.startNodeId}
        </div>
        <div>
          <span className="font-semibold">Total Nodes:</span>{" "}
          {content.nodes.length}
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

      {/* Full node graph */}
      <div className="mb-4">
        <p className="mb-2 font-semibold">🗺️ Full Node Graph:</p>
        <div className="space-y-3">
          {content.nodes.map((node) => {
            const isCurrent = node.id === currentNodeId;
            const correctOpt = node.options.find((o) => o.isCorrect);
            return (
              <div
                key={node.id}
                className={`rounded-lg border p-3 ${
                  isCurrent
                    ? "border-amber-400 bg-amber-50"
                    : "border-blue-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-blue-800">
                    {node.id}
                    {node.isGoal && " 🏁 (GOAL)"}
                    {isCurrent && " ← current"}
                  </span>
                  {onJumpToNode && (
                    <button
                      type="button"
                      onClick={() => onJumpToNode(node.id)}
                      className="min-h-[32px] rounded bg-blue-200 px-3 py-1 text-xs font-medium text-blue-800 hover:bg-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                      Jump here
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-700">
                  {node.promptText}
                </p>
                <div className="mt-2 space-y-1">
                  {node.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`rounded px-2 py-1 text-xs ${
                        opt.isCorrect
                          ? "bg-green-100 text-green-800 font-semibold"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {opt.isCorrect ? "✅" : "❌"} {opt.label}
                      {opt.nextNodeId && (
                        <span className="ml-1 text-blue-600">
                          → {opt.nextNodeId}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                {correctOpt && (
                  <p className="mt-1 text-xs italic text-gray-500">
                    Feedback: {correctOpt.feedbackText}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Scoring rules */}
      {content.scoring && (
        <div className="mb-4">
          <p className="font-semibold">📊 Scoring Rules:</p>
          <ul className="ml-4 list-disc text-xs">
            <li>Mode: {content.scoring.mode}</li>
            {content.scoring.maxStars && (
              <li>Max Stars: {content.scoring.maxStars}</li>
            )}
            <li>Star 1: Completion</li>
            <li>Star 2: No teacher reveals used</li>
            <li>Star 3: No wrong retries</li>
          </ul>
        </div>
      )}

      {/* Teacher notes */}
      {content.teacherNotes && content.teacherNotes.length > 0 && (
        <div className="mb-4">
          <p className="font-semibold">📝 Teacher Notes:</p>
          <ul className="ml-4 list-disc text-xs">
            {content.teacherNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Printable answer key */}
      <div className="mt-4 border-t border-blue-200 pt-4">
        <p className="mb-2 font-semibold">🖨 Printable Answer Key</p>
        <div className="rounded bg-white p-4 font-mono text-xs">
          <p className="mb-2 font-bold">{content.title}</p>
          <p className="mb-3 text-gray-500">{content.lessonTitle}</p>
          {content.nodes.map((node, i) => {
            const correct = node.options.find((o) => o.isCorrect);
            return (
              <div key={node.id} className="mb-2">
                <p>
                  <strong>
                    {i + 1}. {node.promptText}
                  </strong>
                </p>
                <p className="text-green-700">
                  Answer: {correct?.label ?? "—"}
                </p>
                <hr className="my-1" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
