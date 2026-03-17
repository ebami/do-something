"use client";

import React, { useState, useCallback } from "react";
import type { ScriptureMasteryItem } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  ProofChainOrderer – drag-like reorder via move buttons             */
/* ------------------------------------------------------------------ */

interface ProofChainOrdererProps {
  items: ScriptureMasteryItem[];
  onSubmit: (orderedIds: string[]) => void;
  teacherMode: boolean;
}

export default function ProofChainOrderer({
  items,
  onSubmit,
  teacherMode,
}: Readonly<ProofChainOrdererProps>) {
  // Start with shuffled order
  const [order, setOrder] = useState<ScriptureMasteryItem[]>(() => {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  });

  const moveUp = useCallback((index: number) => {
    if (index <= 0) return;
    setOrder((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  }, []);

  const moveDown = useCallback((index: number) => {
    setOrder((prev) => {
      if (index >= prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  }, []);

  const handleSubmit = useCallback(() => {
    onSubmit(order.map((item) => item.id));
  }, [onSubmit, order]);

  return (
    <div className="w-full space-y-3">
      <p className="text-center text-xs text-gray-500">
        Use the arrow buttons to arrange items in the correct order (top to bottom).
      </p>

      <ol className="space-y-2" aria-label="Reorderable items">
        {order.map((item, idx) => {
          const correctPosition = items.findIndex((i) => i.id === item.id);
          return (
            <li
              key={item.id}
              className="flex items-center gap-2 rounded-lg border-2 border-gray-200 bg-white p-3 shadow-sm list-none"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                {idx + 1}
              </span>
              <span className="flex-1 text-sm font-medium text-gray-800">
                {item.label}
                {teacherMode && (
                  <span className="ml-2 text-xs text-blue-400">
                    [correct: #{correctPosition + 1}]
                  </span>
                )}
              </span>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => moveUp(idx)}
                  disabled={idx === 0}
                  aria-label={`Move ${item.label} up`}
                  className={`flex h-8 w-8 items-center justify-center rounded text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    idx === 0
                      ? "cursor-not-allowed text-gray-300"
                      : "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
                  }`}
                >
                  ▲
                </button>
                <button
                  type="button"
                  onClick={() => moveDown(idx)}
                  disabled={idx === order.length - 1}
                  aria-label={`Move ${item.label} down`}
                  className={`flex h-8 w-8 items-center justify-center rounded text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    idx === order.length - 1
                      ? "cursor-not-allowed text-gray-300"
                      : "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
                  }`}
                >
                  ▼
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleSubmit}
          className="min-h-[44px] rounded-xl bg-indigo-600 px-8 py-3 text-lg font-bold text-white shadow-md transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Submit Order
        </button>
      </div>
    </div>
  );
}
