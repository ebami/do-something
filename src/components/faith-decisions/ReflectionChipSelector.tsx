"use client";

import React, { useState } from "react";

interface ReflectionChipSelectorProps {
  prompts: string[];
  onOpen?: () => void;
}

/** Predefined chip answers for reflection prompts (V1 – no free text). */
const CHIP_OPTIONS = [
  "Strongly agree",
  "Agree",
  "Not sure",
  "Disagree",
  "I want to discuss this",
];

/**
 * Structured reflection screen with predefined answer chips.
 * For ages 13+, typed reflection stays local only.
 */
export default function ReflectionChipSelector({
  prompts,
  onOpen,
}: Readonly<ReflectionChipSelectorProps>) {
  const [selections, setSelections] = useState<Record<number, string>>({});
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    if (!opened) {
      setOpened(true);
      onOpen?.();
    }
  };

  const handleSelect = (promptIndex: number, chip: string) => {
    setSelections((prev) => ({ ...prev, [promptIndex]: chip }));
  };

  if (!opened) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        className="min-h-[44px] rounded-xl border-2 border-dashed border-indigo-300 px-6 py-3 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2"
      >
        💬 Open Reflection Prompts
      </button>
    );
  }

  return (
    <div className="w-full max-w-xl space-y-6">
      <h3 className="text-lg font-bold text-indigo-900">💬 Reflect</h3>

      {prompts.map((prompt, idx) => (
        <div key={prompt} className="rounded-lg bg-white p-4 shadow">
          <p className="mb-3 text-sm font-medium text-gray-800">{prompt}</p>
          <div className="flex flex-wrap gap-2">
            {CHIP_OPTIONS.map((chip) => {
              const selected = selections[idx] === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSelect(idx, chip)}
                  aria-pressed={selected}
                  className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 ${
                    selected
                      ? "bg-indigo-600 text-white"
                      : "bg-indigo-100 text-indigo-800 hover:bg-indigo-200"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
