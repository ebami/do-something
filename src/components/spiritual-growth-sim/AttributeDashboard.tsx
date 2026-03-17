"use client";

import React from "react";
import type { SpiritualGrowthAttribute } from "@/lib/types";
import { interpretAttributeLevel } from "@/lib/scoring";

interface AttributeDashboardProps {
  attributes: SpiritualGrowthAttribute[];
  currentValues: Record<string, number>;
  compact?: boolean;
}

const LEVEL_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  strong: { color: "text-green-700", bg: "bg-green-400", label: "Strong" },
  steady: { color: "text-amber-700", bg: "bg-amber-400", label: "Steady" },
  "needs-attention": { color: "text-red-600", bg: "bg-red-400", label: "Needs Attention" },
};

export default function AttributeDashboard({
  attributes,
  currentValues,
  compact = false,
}: Readonly<AttributeDashboardProps>) {
  if (compact) {
    return (
      <div className="flex flex-wrap justify-center gap-3">
        {attributes.map((attr) => {
          const val = currentValues[attr.id] ?? attr.start;
          const level = interpretAttributeLevel(val, attr.max);
          const style = LEVEL_STYLES[level];
          return (
            <div
              key={attr.id}
              className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs shadow-sm"
            >
              <span className="font-medium text-gray-700">{attr.label}</span>
              <span className={`font-bold ${style.color}`}>
                {val}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl space-y-3 rounded-xl border border-emerald-200 bg-white p-5 shadow">
      <h3 className="text-lg font-bold text-emerald-900">
        📊 Spiritual Health Dashboard
      </h3>
      {attributes.map((attr) => {
        const val = currentValues[attr.id] ?? attr.start;
        const level = interpretAttributeLevel(val, attr.max);
        const style = LEVEL_STYLES[level];
        return (
          <div key={attr.id} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">{attr.label}</span>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-semibold ${style.color}`}>
                  {style.label}
                </span>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-600">
                  {val}/{attr.max}
                </span>
              </div>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className={`h-full rounded-full transition-all ${style.bg}`}
                style={{ width: `${(val / attr.max) * 100}%` }}
                aria-hidden="true"
              />
            </div>
            <span className="sr-only">{attr.label}: {val} out of {attr.max}</span>
          </div>
        );
      })}
    </div>
  );
}
