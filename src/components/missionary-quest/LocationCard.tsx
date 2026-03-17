"use client";

import React from "react";
import type { MissionLocation } from "@/lib/types";

interface LocationCardProps {
  location: MissionLocation;
  onBeginMission: () => void;
}

/**
 * Card shown when a player selects a location on the map.
 * Displays context about the location and an NPC greeting
 * before the player begins the mission task.
 */
export default function LocationCard({
  location,
  onBeginMission,
}: Readonly<LocationCardProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      {/* Location header */}
      <div className="w-full rounded-xl border-2 border-amber-200 bg-white p-6 shadow-md">
        <h3 className="mb-2 text-center text-xl font-bold text-amber-900">
          📍 {location.name}
        </h3>
        <p className="text-center text-sm text-gray-600">
          {location.description}
        </p>
      </div>

      {/* NPC dialogue */}
      {location.npcName && (
        <div className="w-full rounded-xl border-2 border-blue-200 bg-blue-50 p-5 shadow">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-2xl" aria-hidden="true">
              👤
            </span>
            <span className="font-bold text-blue-800">
              {location.npcName} says:
            </span>
          </div>
          <p className="text-sm italic text-blue-900">
            &ldquo;{location.task.promptText}&rdquo;
          </p>
        </div>
      )}

      {/* Begin mission button */}
      <button
        type="button"
        onClick={onBeginMission}
        className="min-h-[44px] min-w-[160px] rounded-xl bg-amber-500 px-6 py-3 text-base font-bold text-white shadow transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
      >
        🎯 Start Mission
      </button>
    </div>
  );
}
