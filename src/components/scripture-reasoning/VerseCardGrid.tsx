"use client";

import React from "react";
import type { VerseCard } from "@/lib/types";

interface VerseCardGridProps {
  cards: VerseCard[];
  selectedIds: Set<string>;
  onToggle: (cardId: string) => void;
  disabled?: boolean;
  teacherMode?: boolean;
  showResults?: boolean;
}

export default function VerseCardGrid({
  cards,
  selectedIds,
  onToggle,
  disabled = false,
  teacherMode = false,
  showResults = false,
}: Readonly<VerseCardGridProps>) {
  return (
    <fieldset
      className="grid w-full max-w-xl gap-3 sm:grid-cols-2"
      aria-label="Verse cards"
    >
      <legend className="sr-only">Select supporting verse cards</legend>
      {cards.map((card) => {
        const isSelected = selectedIds.has(card.id);

        let borderColor = "border-gray-200";
        let bgColor = "bg-white";

        if (showResults) {
          if (card.isCorrect && isSelected) {
            borderColor = "border-green-400";
            bgColor = "bg-green-50";
          } else if (card.isCorrect && !isSelected) {
            borderColor = "border-amber-400";
            bgColor = "bg-amber-50";
          } else if (!card.isCorrect && isSelected) {
            borderColor = "border-red-400";
            bgColor = "bg-red-50";
          }
        } else if (isSelected) {
          borderColor = "border-teal-500";
          bgColor = "bg-teal-50";
        }

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onToggle(card.id)}
            disabled={disabled}
            aria-pressed={isSelected}
            className={`min-h-[44px] rounded-lg border-2 ${borderColor} ${bgColor} p-4 text-left shadow-sm transition focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
              disabled
                ? "cursor-default opacity-80"
                : "hover:border-teal-400 hover:bg-teal-50"
            }`}
          >
            <p className="mb-1 text-xs font-bold text-teal-700">
              📖 {card.reference}
            </p>
            <p className="text-sm leading-relaxed text-gray-700">
              &ldquo;{card.excerpt}&rdquo;
            </p>

            {/* Selection indicator */}
            {isSelected && !showResults && (
              <span className="mt-2 inline-block rounded-full bg-teal-600 px-2 py-0.5 text-xs font-medium text-white">
                ✓ Selected
              </span>
            )}

            {/* Result indicators */}
            {showResults && card.isCorrect && isSelected && (
              <span className="mt-2 inline-block rounded-full bg-green-600 px-2 py-0.5 text-xs font-medium text-white">
                ✓ Correct
              </span>
            )}
            {showResults && card.isCorrect && !isSelected && (
              <span className="mt-2 inline-block rounded-full bg-amber-600 px-2 py-0.5 text-xs font-medium text-white">
                Missed
              </span>
            )}
            {showResults && !card.isCorrect && isSelected && (
              <span className="mt-2 inline-block rounded-full bg-red-600 px-2 py-0.5 text-xs font-medium text-white">
                ✗ Distractor
              </span>
            )}

            {/* Teacher mode: show note */}
            {teacherMode && card.note && (
              <p className="mt-2 text-xs italic text-blue-500">
                Teacher: {card.note}
              </p>
            )}
          </button>
        );
      })}
    </fieldset>
  );
}
