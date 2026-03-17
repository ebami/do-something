"use client";

import React from "react";
import type { MazeNode } from "@/lib/types";

interface MazeMapProps {
  nodes: MazeNode[];
  visitedNodeIds: string[];
  currentNodeId: string;
}

/**
 * Visual map of the maze showing nodes as friendly icons.
 * Visited nodes show as completed, the current node pulses,
 * and future nodes are dimmed.
 */
export default function MazeMap({
  nodes,
  visitedNodeIds,
  currentNodeId,
}: Readonly<MazeMapProps>) {
  const visitedSet = new Set(visitedNodeIds);

  return (
    <div className="w-full max-w-2xl" aria-label="Maze progress map">
      {/* Text status for accessibility */}
      <p className="mb-2 text-center text-xs font-medium text-gray-500">
        Checkpoint {visitedNodeIds.length + 1} of {nodes.length}
      </p>

      {/* Visual node path */}
      <div className="flex items-center justify-center gap-1 overflow-x-auto px-2 py-3">
        {nodes.map((node, i) => {
          const isCurrent = node.id === currentNodeId;
          const isVisited = visitedSet.has(node.id);
          const isGoal = node.isGoal;

          let icon: string;
          let style: string;
          let ariaText: string;

          if (isVisited) {
            icon = "⭐";
            style = "bg-green-100 border-green-400 text-green-700 scale-100";
            ariaText = `Checkpoint ${i + 1}: completed`;
          } else if (isCurrent) {
            icon = "🐑";
            style =
              "bg-amber-100 border-amber-500 text-amber-700 scale-110 animate-bounce";
            ariaText = `Checkpoint ${i + 1}: you are here`;
          } else if (isGoal) {
            icon = "🏁";
            style = "bg-gray-100 border-gray-300 text-gray-400";
            ariaText = `Checkpoint ${i + 1}: goal`;
          } else {
            icon = "🔵";
            style = "bg-gray-50 border-gray-200 text-gray-300";
            ariaText = `Checkpoint ${i + 1}: ahead`;
          }

          return (
            <React.Fragment key={node.id}>
              {i > 0 && (
                <div
                  className={`h-1 w-4 shrink-0 rounded sm:w-6 ${
                    isVisited || isCurrent ? "bg-amber-400" : "bg-gray-200"
                  }`}
                  aria-hidden="true"
                />
              )}
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-lg transition-all sm:h-12 sm:w-12 sm:text-xl ${style}`}
                aria-label={ariaText}
                role="img"
              >
                {icon}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
