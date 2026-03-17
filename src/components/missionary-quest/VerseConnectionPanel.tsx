"use client";

import React from "react";

interface VerseConnectionPanelProps {
  verseRefs: string[];
  resolutionText: string;
}

/**
 * Panel that displays the Scripture connection after completing a mission.
 */
export default function VerseConnectionPanel({
  verseRefs,
  resolutionText,
}: Readonly<VerseConnectionPanelProps>) {
  return (
    <div className="w-full max-w-xl rounded-xl border-2 border-green-200 bg-green-50 p-5 shadow">
      <h4 className="mb-2 text-center font-bold text-green-800">
        📖 Scripture Connection
      </h4>

      {/* Verse references */}
      <div className="mb-3 flex flex-wrap justify-center gap-2">
        {verseRefs.map((ref) => (
          <span
            key={ref}
            className="rounded-full bg-green-200 px-3 py-1 text-xs font-semibold text-green-900"
          >
            {ref}
          </span>
        ))}
      </div>

      {/* Resolution text */}
      <p className="text-center text-sm text-green-900">
        {resolutionText}
      </p>
    </div>
  );
}
