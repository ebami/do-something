"use client";

import React from "react";
import type { MissionaryQuestContent } from "@/lib/types";

interface QuestTeacherPanelProps {
  content: MissionaryQuestContent;
  completedIds?: string[];
  onForceComplete?: (locationId: string) => void;
}

/**
 * Teacher Mode panel for Missionary Quest.
 *
 * Reveals all locations, answers, verse connections,
 * and provides controls to force-complete missions
 * for classroom discussion.
 */
export default function QuestTeacherPanel({
  content,
  completedIds = [],
  onForceComplete,
}: Readonly<QuestTeacherPanelProps>) {
  const completedSet = new Set(completedIds);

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
          <span className="font-semibold">Total Locations:</span>{" "}
          {content.locations.length}
        </div>
        <div>
          <span className="font-semibold">Completed:</span>{" "}
          {completedIds.length} / {content.locations.length}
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

      {/* Full location list with answers */}
      <div className="mb-4">
        <p className="mb-2 font-semibold">🗺️ All Locations & Answers:</p>
        <div className="space-y-3">
          {content.locations.map((loc) => {
            const isComplete = completedSet.has(loc.id);
            return (
              <div
                key={loc.id}
                className={`rounded-lg border p-3 ${
                  isComplete
                    ? "border-green-300 bg-green-50"
                    : "border-blue-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-blue-800">
                    {loc.name}
                    {isComplete && " ✅"}
                    {loc.npcName && ` (NPC: ${loc.npcName})`}
                  </span>
                  {onForceComplete && !isComplete && (
                    <button
                      type="button"
                      onClick={() => onForceComplete(loc.id)}
                      className="min-h-[32px] rounded bg-blue-200 px-3 py-1 text-xs font-medium text-blue-800 hover:bg-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                      Force Complete
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-600">
                  ID: {loc.id} | Task: {loc.task.id} | Type: {loc.task.type}
                </p>
                {loc.unlockedBy && loc.unlockedBy.length > 0 && (
                  <p className="mt-1 text-xs text-gray-500">
                    Unlocked by: {loc.unlockedBy.join(", ")}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-700">
                  {loc.task.promptText}
                </p>
                {loc.task.options && (
                  <div className="mt-2 space-y-1">
                    {loc.task.options.map((opt) => (
                      <div
                        key={opt.id}
                        className={`rounded px-2 py-1 text-xs ${
                          opt.isCorrect
                            ? "bg-green-100 font-semibold text-green-800"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {opt.isCorrect ? "✅" : "❌"} {opt.label}
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-1 text-xs italic text-gray-500">
                  Resolution: {loc.task.resolutionText}
                </p>
                <p className="mt-1 text-xs text-green-700">
                  📖 {loc.task.verseRefs.join(", ")}
                </p>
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
            {content.scoring.maxScore != null && (
              <li>Max Score: {content.scoring.maxScore}</li>
            )}
            {content.scoring.hintPenalty != null && (
              <li>Hint Penalty: -{content.scoring.hintPenalty} points</li>
            )}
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
        <p className="mb-2 font-semibold">🖨 Printable Location List & Bible Connections</p>
        <div className="rounded bg-white p-4 font-mono text-xs">
          <p className="mb-2 font-bold">{content.title}</p>
          <p className="mb-3 text-gray-500">{content.lessonTitle}</p>
          {content.locations.map((loc, i) => {
            const correct = loc.task.options?.find((o) => o.isCorrect);
            return (
              <div key={loc.id} className="mb-3">
                <p>
                  <strong>
                    {i + 1}. {loc.name}
                  </strong>
                  {loc.npcName && ` — ${loc.npcName}`}
                </p>
                <p className="text-gray-600">Task: {loc.task.promptText}</p>
                {correct && (
                  <p className="text-green-700">Answer: {correct.label}</p>
                )}
                <p className="text-blue-600">
                  Scripture: {loc.task.verseRefs.join(", ")}
                </p>
                <p className="text-gray-500">
                  Connection: {loc.task.resolutionText}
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
