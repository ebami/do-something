"use client";

import React, { useState, useCallback } from "react";
import type { ScriptureMasteryItem } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  DoctrineMatchBoard – pair items with their matchKeys               */
/* ------------------------------------------------------------------ */

interface DoctrineMatchBoardProps {
  items: ScriptureMasteryItem[];
  onSubmit: (pairs: string[]) => void;
  teacherMode: boolean;
}

export default function DoctrineMatchBoard({
  items,
  onSubmit,
  teacherMode,
}: Readonly<DoctrineMatchBoardProps>) {
  // Extract unique matchKeys
  const matchKeys = Array.from(new Set(items.map((i) => i.matchKey).filter(Boolean))) as string[];

  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  const handleItemClick = useCallback((itemId: string) => {
    setActiveItemId(itemId);
  }, []);

  const handleMatchKeyClick = useCallback(
    (matchKey: string) => {
      if (!activeItemId) return;
      setAssignments((prev) => ({
        ...prev,
        [activeItemId]: matchKey,
      }));
      setActiveItemId(null);
    },
    [activeItemId]
  );

  const handleSubmit = useCallback(() => {
    const pairs = Object.entries(assignments).map(
      ([itemId, matchKey]) => `${itemId}:${matchKey}`
    );
    onSubmit(pairs);
  }, [onSubmit, assignments]);

  const assignedCount = Object.keys(assignments).length;
  const totalItems = items.length;

  return (
    <div className="w-full space-y-4">
      <p className="text-center text-xs text-gray-500">
        Click an item, then click its matching reference. ({assignedCount}/{totalItems} matched)
      </p>

      {/* Items to match */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-gray-700">Concepts:</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {items.map((item) => {
            const isActive = activeItemId === item.id;
            const assignedTo = assignments[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item.id)}
                className={`min-h-[44px] rounded-lg border-2 p-3 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${(() => {
                  if (isActive) return "border-indigo-500 bg-indigo-100 font-bold text-indigo-900";
                  if (assignedTo) return "border-green-300 bg-green-50 text-green-800";
                  return "border-gray-200 bg-white text-gray-700 hover:border-indigo-300";
                })()}`}
              >
                {item.label}
                {assignedTo && (
                  <span className="ml-2 text-xs text-green-600">→ {assignedTo}</span>
                )}
                {teacherMode && item.matchKey && (
                  <span className="ml-2 text-xs text-blue-400">[{item.matchKey}]</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Match targets */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-gray-700">References:</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {matchKeys.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleMatchKeyClick(key)}
              disabled={!activeItemId}
              className={`min-h-[44px] rounded-lg border-2 p-3 text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                activeItemId
                  ? "border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                  : "border-gray-200 bg-gray-50 text-gray-500"
              }`}
            >
              📖 {key}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={assignedCount < totalItems}
          className={`min-h-[44px] rounded-xl px-8 py-3 text-lg font-bold shadow-md transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
            assignedCount >= totalItems
              ? "bg-indigo-600 text-white hover:bg-indigo-700"
              : "cursor-not-allowed bg-gray-300 text-gray-500"
          }`}
        >
          Submit Matches
        </button>
      </div>
    </div>
  );
}
