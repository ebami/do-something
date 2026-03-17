"use client";

import React from "react";
import type { SpiritualGrowthSimContent, SpiritualGrowthAttribute } from "@/lib/types";
import type { EventChoice } from "./DebriefReport";

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

function deltaColorClass(delta: number): string {
  if (delta > 0) return "text-green-600";
  if (delta < 0) return "text-red-500";
  return "text-gray-400";
}

function formatDelta(delta: number): string {
  if (delta > 0) return `+${String(delta)}`;
  return String(delta);
}

/* ------------------------------------------------------------------ */
/*  GrowthSimTeacherPanel                                               */
/* ------------------------------------------------------------------ */

interface GrowthSimTeacherPanelProps {
  content: SpiritualGrowthSimContent;
  currentEventIndex?: number;
  choices?: EventChoice[];
  attributeValues?: Record<string, number>;
}

export default function GrowthSimTeacherPanel({
  content,
  currentEventIndex,
  choices = [],
  attributeValues = {},
}: Readonly<GrowthSimTeacherPanelProps>) {
  return (
    <div className="w-full max-w-2xl rounded-lg border border-blue-300 bg-blue-50 p-6 text-sm text-blue-900 shadow-md print:shadow-none">
      <h3 className="mb-3 text-lg font-bold">
        👩‍🏫 Teacher Mode — {content.title}
      </h3>

      {/* Meta info grid */}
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
          <span className="font-semibold">Age Band:</span> {content.ageBand}
        </div>
        <div>
          <span className="font-semibold">Total Events:</span>{" "}
          {content.events.length}
        </div>
        <div>
          <span className="font-semibold">Attributes:</span>{" "}
          {content.attributes.length}
        </div>
        <div>
          <span className="font-semibold">Max Score:</span>{" "}
          {content.scoring?.maxScore ?? "—"}
        </div>
        <div>
          <span className="font-semibold">Scoring Mode:</span>{" "}
          {content.scoring?.mode ?? "—"}
        </div>
      </div>

      {/* Scripture */}
      <div className="mb-4">
        <p className="font-semibold">📖 Scripture:</p>
        <ul className="ml-4 list-disc">
          {content.scripture.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>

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

      {/* Current attribute values */}
      {Object.keys(attributeValues).length > 0 && (
        <div className="mb-4">
          <p className="font-semibold">📊 Current Attributes:</p>
          <div className="mt-1 space-y-1">
            {content.attributes.map((attr: SpiritualGrowthAttribute) => {
              const val = attributeValues[attr.id] ?? attr.start;
              const delta = val - attr.start;
              return (
                <div key={attr.id} className="flex items-center gap-2 text-xs">
                  <span className="w-24 font-medium">{attr.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{
                        width: `${(val / attr.max) * 100}%`,
                      }}
                    />
                  </div>
                  <span>
                    {val}/{attr.max}
                    <span
                    className={`ml-1 ${deltaColorClass(delta)}`}
                    >
                      ({formatDelta(delta)})
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Choices made so far */}
      {choices.length > 0 && (
        <div className="mb-4">
          <p className="font-semibold">✅ Choices Made:</p>
          <ul className="ml-4 list-disc text-xs">
            {choices.map((c) => (
              <li key={c.eventId}>
                [{c.eventId}] Day {c.day} — &quot;{c.chosenLabel}&quot;
                {Object.entries(c.attributeEffects).map(([k, v]) => (
                  <span
                    key={k}
                    className={`ml-1 ${v > 0 ? "text-green-600" : "text-red-500"}`}
                  >
                    {k}:{formatDelta(v)}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Debrief prompts */}
      <div className="mb-4">
        <p className="font-semibold">💬 Discussion Prompts:</p>
        <ol className="ml-4 list-decimal text-xs">
          {content.debriefPrompts.map((prompt) => (
            <li key={prompt}>{prompt}</li>
          ))}
        </ol>
      </div>

      {/* All events with full answer key */}
      <div className="mb-2">
        <p className="mb-2 font-semibold">🧩 All Events (Answer Key):</p>
      </div>
      <div className="space-y-4">
        {content.events.map((event, idx) => {
          const isCurrent = idx === currentEventIndex;
          const isCompleted = choices.some((c) => c.eventId === event.id);
          let borderClasses = "border-gray-200 bg-white";
          if (isCurrent) borderClasses = "border-blue-500 bg-blue-100";
          else if (isCompleted) borderClasses = "border-green-300 bg-green-50";

          return (
            <div
              key={event.id}
              className={`rounded-lg border p-4 ${borderClasses}`}
            >
              <div className="mb-1 flex items-center gap-2">
                <span className="font-bold text-blue-800">
                  [{event.id}] Day {event.day}
                </span>
                <span className="text-xs font-medium text-gray-600">
                  {event.title}
                </span>
                {isCurrent && (
                  <span className="rounded bg-blue-500 px-2 py-0.5 text-xs font-medium text-white">
                    CURRENT
                  </span>
                )}
                {isCompleted && !isCurrent && (
                  <span className="rounded bg-green-200 px-2 py-0.5 text-xs font-medium text-green-800">
                    DONE
                  </span>
                )}
              </div>
              <p className="mb-2 text-xs text-gray-600">{event.promptText}</p>
              <div className="ml-2 space-y-1">
                {event.options.map((opt) => (
                  <div
                    key={opt.id}
                    className="rounded bg-gray-50 px-3 py-1 text-xs"
                  >
                    <span className="font-medium">
                      [{opt.id}] {opt.label}
                    </span>
                    <span className="ml-2 text-gray-500">
                      {Object.entries(opt.attributeEffects)
                        .map(
                          ([k, v]) => k + ":" + formatDelta(v)
                        )
                        .join(", ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
