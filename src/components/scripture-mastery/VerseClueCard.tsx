"use client";

import React, { useState, useCallback } from "react";
import type { ScriptureMasteryItem } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  VerseClueCard – select correct verse(s) from a list                */
/* ------------------------------------------------------------------ */

interface VerseClueCardProps {
  items: ScriptureMasteryItem[];
  onSubmit: (selectedIds: string[]) => void;
  teacherMode: boolean;
  difficulty: "easy" | "medium" | "hard";
}

export default function VerseClueCard({
  items,
  onSubmit,
  teacherMode,
  difficulty,
}: Readonly<VerseClueCardProps>) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleItem = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSubmit = useCallback(() => {
    onSubmit(Array.from(selected));
  }, [onSubmit, selected]);

  const correctCount = items.filter((i) => i.isCorrect).length;

  return (
    <div className="w-full space-y-3">
      {difficulty === "easy" && (
        <p className="text-center text-xs text-green-600">
          💡 Hint: Select {correctCount} correct answer{correctCount === 1 ? "" : "s"}
        </p>
      )}
      <fieldset className="grid gap-3 sm:grid-cols-2" aria-label="Verse selection">
        {items.map((item) => {
          const isSelected = selected.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleItem(item.id)}
              aria-pressed={isSelected}
              className={`min-h-[44px] rounded-lg border-2 p-4 text-left text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                isSelected
                  ? "border-indigo-500 bg-indigo-50 text-indigo-900"
                  : "border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:bg-indigo-50/50"
              }`}
            >
              <span className="mr-2">{isSelected ? "✅" : "⬜"}</span>
              {item.label}
              {teacherMode && (
                <span className={`ml-2 text-xs ${item.isCorrect ? "text-green-600" : "text-red-400"}`}>
                  {item.isCorrect ? "(correct)" : "(distractor)"}
                </span>
              )}
            </button>
          );
        })}
      </fieldset>
      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={selected.size === 0}
          className={`min-h-[44px] rounded-xl px-8 py-3 text-lg font-bold shadow-md transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
            selected.size > 0
              ? "bg-indigo-600 text-white hover:bg-indigo-700"
              : "cursor-not-allowed bg-gray-300 text-gray-500"
          }`}
        >
          Submit Selection
        </button>
      </div>
    </div>
  );
}
