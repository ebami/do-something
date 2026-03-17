"use client";

import React, { useState } from "react";

interface SentenceStarterBuilderProps {
  starters: string[];
  onComplete: (chips: Record<number, string>) => void;
  disabled?: boolean;
}

const COMPLETION_CHIPS = [
  "God calls us to action",
  "faith requires obedience",
  "we are accountable to God",
  "Scripture confirms this truth",
  "believers must be ready",
  "testimony has power",
  "love is shown through deeds",
  "Christ identifies with the needy",
];

export default function SentenceStarterBuilder({
  starters,
  onComplete,
  disabled = false,
}: Readonly<SentenceStarterBuilderProps>) {
  const [selections, setSelections] = useState<Record<number, string>>({});
  const [typedText, setTypedText] = useState<Record<number, string>>({});
  const [useTyped, setUseTyped] = useState(false);

  const handleChipSelect = (starterIdx: number, chip: string) => {
    const next = { ...selections, [starterIdx]: chip };
    setSelections(next);
  };

  const handleTypedChange = (starterIdx: number, text: string) => {
    setTypedText((prev) => ({ ...prev, [starterIdx]: text }));
  };

  const currentSelections = useTyped ? typedText : selections;
  const filledCount = Object.keys(currentSelections).filter(
    (k) => currentSelections[Number(k)]?.trim()
  ).length;
  const allFilled = filledCount >= starters.length;

  return (
    <div className="w-full max-w-xl space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-teal-800">
          ✍️ Build Your Explanation
        </h3>
        <button
          type="button"
          onClick={() => setUseTyped((p) => !p)}
          className="min-h-[44px] rounded-lg bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-1"
        >
          {useTyped ? "Switch to Chips" : "Switch to Typing"}
        </button>
      </div>

      {starters.map((starter, idx) => (
        <div key={starter} className="rounded-lg bg-white p-4 shadow">
          <p className="mb-2 text-sm font-medium text-gray-800">{starter}</p>

          {useTyped ? (
            <textarea
              value={typedText[idx] ?? ""}
              onChange={(e) => handleTypedChange(idx, e.target.value)}
              disabled={disabled}
              placeholder="Type your reasoning…"
              rows={2}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm text-gray-700 placeholder-gray-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {COMPLETION_CHIPS.map((chip) => {
                const isSelected = selections[idx] === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleChipSelect(idx, chip)}
                    disabled={disabled}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-1 ${
                      isSelected
                        ? "bg-teal-600 text-white"
                        : "bg-teal-100 text-teal-800 hover:bg-teal-200"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ))}

      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          {filledCount} of {starters.length} sentence starters completed
        </p>
        <button
          type="button"
          onClick={() => onComplete(currentSelections)}
          disabled={disabled || !allFilled}
          className={`min-h-[44px] rounded-xl px-6 py-3 text-sm font-bold shadow-md transition focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
            allFilled
              ? "bg-teal-600 text-white hover:bg-teal-700"
              : "cursor-not-allowed bg-gray-300 text-gray-500"
          }`}
        >
          Submit Explanation →
        </button>
      </div>
    </div>
  );
}
