"use client";

import React from "react";
import type { VerseCard } from "@/lib/types";

interface SelectedVerseTrayProps {
  selectedCards: VerseCard[];
  anchorCardId: string | null;
  onSetAnchor: (cardId: string) => void;
  onRemove: (cardId: string) => void;
  disabled?: boolean;
}

export default function SelectedVerseTray({
  selectedCards,
  anchorCardId,
  onSetAnchor,
  onRemove,
  disabled = false,
}: Readonly<SelectedVerseTrayProps>) {
  if (selectedCards.length === 0) {
    return (
      <div className="w-full max-w-xl rounded-lg border-2 border-dashed border-gray-300 p-6 text-center">
        <p className="text-sm text-gray-500">
          Select verse cards above to build your case.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl">
      <h3 className="mb-2 text-sm font-bold text-teal-800">
        📋 Your Selected Verses ({selectedCards.length})
      </h3>
      <p className="mb-3 text-xs text-gray-500">
        Click the ⭐ to mark your best leading verse.
      </p>
      <ol className="space-y-2">
        {selectedCards.map((card, idx) => {
          const isAnchor = card.id === anchorCardId;
          return (
            <li
              key={card.id}
              className={`flex items-center gap-3 rounded-lg border-2 p-3 ${
                isAnchor
                  ? "border-yellow-400 bg-yellow-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-700">
                {idx + 1}
              </span>
              <div className="flex-1">
                <p className="text-xs font-bold text-teal-700">
                  {card.reference}
                </p>
                <p className="text-xs text-gray-600 line-clamp-1">
                  {card.excerpt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSetAnchor(card.id)}
                disabled={disabled}
                aria-label={`Set ${card.reference} as leading verse`}
                aria-pressed={isAnchor}
                className={`min-h-[44px] min-w-[44px] rounded-lg px-2 text-lg transition focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-1 ${
                  isAnchor
                    ? "bg-yellow-400 text-white"
                    : "bg-gray-100 text-gray-400 hover:bg-yellow-100"
                }`}
              >
                ⭐
              </button>
              <button
                type="button"
                onClick={() => onRemove(card.id)}
                disabled={disabled}
                aria-label={`Remove ${card.reference}`}
                className="min-h-[44px] min-w-[44px] rounded-lg bg-gray-100 px-2 text-lg text-gray-400 transition hover:bg-red-100 hover:text-red-500 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-1"
              >
                ✕
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
