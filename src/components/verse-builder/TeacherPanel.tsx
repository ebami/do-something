"use client";

import React from "react";
import type { VerseBuilderContent } from "@/lib/types";

interface TeacherPanelProps {
  content: VerseBuilderContent;
  difficulty: "easy" | "standard";
}

/**
 * Teacher Mode overlay panel.
 *
 * Reveals correct order, chunk indexes, locked settings,
 * scoring rules, and a printable text view.
 */
export default function TeacherPanel({
  content,
  difficulty,
}: Readonly<TeacherPanelProps>) {
  const verse = content.verse;
  const chunks =
    difficulty === "easy" ? verse.chunksEasy : verse.chunksStandard;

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

      {/* Correct order */}
      <div className="mb-4">
        <p className="font-semibold">
          ✅ Correct Order ({difficulty} mode):
        </p>
        <ol className="ml-6 list-decimal">
          {chunks.map((c, i) => (
            <li
              key={`teach-${c}-${i}`}
              className={
                verse.lockedChunkIndexes?.includes(i) ? "font-bold" : ""
              }
            >
              {c}
              {verse.lockedChunkIndexes?.includes(i) && (
                <span className="ml-1 text-xs text-blue-500">(locked)</span>
              )}
            </li>
          ))}
        </ol>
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
            {content.scoring.hintPenalty !== undefined && (
              <li>Hint Penalty: {content.scoring.hintPenalty}</li>
            )}
            <li>
              Time Bonus: {content.scoring.timeBonus ? "Yes" : "No"}
            </li>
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

      {/* Print worksheet view */}
      <div className="mt-4 border-t border-blue-200 pt-4">
        <p className="mb-2 font-semibold">🖨 Print Worksheet</p>
        <div className="rounded bg-white p-4 font-mono text-xs">
          <p className="mb-2 font-bold">{content.title}</p>
          <p className="mb-1">
            Put the words in the right order to complete the verse:
          </p>
          <p className="mb-2">{verse.reference}</p>
          {chunks.map((_, i) => (
            <span key={`blank-${chunks[i]}-${i}`} className="mr-1 inline-block">
              {verse.lockedChunkIndexes?.includes(i) ? chunks[i] : "________"}{" "}
            </span>
          ))}
          <hr className="my-3" />
          <p className="text-gray-500">
            Answer: {chunks.join(" ")}
          </p>
        </div>
      </div>
    </div>
  );
}
