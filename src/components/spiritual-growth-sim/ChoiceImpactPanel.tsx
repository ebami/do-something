"use client";

import React from "react";
import type { SpiritualGrowthOption, SpiritualGrowthAttribute } from "@/lib/types";

function formatDelta(delta: number): string {
  if (delta > 0) return `+${String(delta)}`;
  return String(delta);
}

interface ChoiceImpactPanelProps {
  chosenOption: SpiritualGrowthOption;
  attributes: SpiritualGrowthAttribute[];
  currentValues: Record<string, number>;
  onContinue: () => void;
  isLastEvent: boolean;
}

export default function ChoiceImpactPanel({
  chosenOption,
  attributes,
  currentValues,
  onContinue,
  isLastEvent,
}: Readonly<ChoiceImpactPanelProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      {/* Result text */}
      <div className="rounded-xl border border-emerald-200 bg-white p-6 shadow-md">
        <h3 className="mb-2 text-lg font-bold text-emerald-900">
          Result: {chosenOption.label}
        </h3>
        <p className="mb-4 text-sm leading-relaxed text-gray-700">
          {chosenOption.resultText}
        </p>

        {/* Attribute changes */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-600">
            Attribute Changes:
          </p>
          {Object.entries(chosenOption.attributeEffects).map(
            ([attrId, delta]) => {
              const attr = attributes.find((a) => a.id === attrId);
              if (!attr) return null;
              const currentVal = currentValues[attrId] ?? attr.start;
              const isPositive = delta > 0;
              return (
                <div
                  key={attrId}
                  className="flex items-center gap-3 rounded-lg bg-gray-50 px-4 py-2"
                >
                  <span className="w-28 text-sm font-medium text-gray-700">
                    {attr.label}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      isPositive ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {formatDelta(delta as number)}
                  </span>
                  <div className="flex-1">
                    <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isPositive ? "bg-green-400" : "bg-red-400"
                        }`}
                        style={{
                          width: `${(currentVal / attr.max) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {currentVal}/{attr.max}
                  </span>
                </div>
              );
            }
          )}
        </div>
      </div>

      {/* Continue button */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onContinue}
          className="min-h-[44px] rounded-xl bg-emerald-600 px-8 py-3 text-base font-bold text-white shadow transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          {isLastEvent ? "View Your Week Summary" : "Continue to Next Event"}
        </button>
      </div>
    </div>
  );
}
