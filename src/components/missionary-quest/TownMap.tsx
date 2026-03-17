"use client";

import React from "react";
import type { MissionLocation } from "@/lib/types";

interface TownMapProps {
  locations: MissionLocation[];
  completedIds: string[];
  unlockedIds: string[];
  activeLocationId: string | null;
  onSelectLocation: (locationId: string) => void;
  viewMode: "map" | "list";
  onToggleView: () => void;
}

/** Derive the visual state of a location. */
type LocationState = "active" | "completed" | "unlocked" | "locked";

function getLocationState(
  locId: string,
  activeLocationId: string | null,
  completedSet: Set<string>,
  unlockedSet: Set<string>
): LocationState {
  if (locId === activeLocationId) return "active";
  if (completedSet.has(locId)) return "completed";
  if (unlockedSet.has(locId)) return "unlocked";
  return "locked";
}

function getCardClasses(state: LocationState): string {
  switch (state) {
    case "active":
      return "border-amber-500 bg-amber-50 ring-2 ring-amber-400";
    case "completed":
      return "border-green-300 bg-green-50";
    case "unlocked":
      return "border-amber-300 bg-white hover:border-amber-500 hover:bg-amber-50";
    case "locked":
      return "cursor-not-allowed border-gray-200 bg-gray-100 opacity-60";
  }
}

function getListCardClasses(state: LocationState): string {
  switch (state) {
    case "active":
      return "border-amber-500 bg-amber-50";
    case "completed":
      return "border-green-300 bg-green-50";
    case "unlocked":
      return "border-amber-200 bg-white hover:bg-amber-50";
    case "locked":
      return "cursor-not-allowed border-gray-200 bg-gray-100 opacity-60";
  }
}

function getLabelColor(state: LocationState): string {
  switch (state) {
    case "completed":
      return "text-green-700";
    case "locked":
      return "text-gray-400";
    default:
      return "text-amber-800";
  }
}

function getIcon(state: LocationState, locId: string): string {
  switch (state) {
    case "completed":
      return "✅";
    case "locked":
      return "🔒";
    default:
      return getLocationIcon(locId);
  }
}

function getAriaLabel(name: string, state: LocationState, description?: string): string {
  let suffix = "";
  if (state === "completed") suffix = " (completed)";
  else if (state === "locked") suffix = " (locked)";
  if (description) return `${name}: ${description}${suffix}`;
  return `${name}${suffix}`;
}

/** Pick an icon for a location based on id keyword */
function getLocationIcon(id: string): string {
  if (id.includes("house") || id.includes("home") || id.includes("elderly"))
    return "🏠";
  if (id.includes("park")) return "🌳";
  if (id.includes("school")) return "🏫";
  if (id.includes("church")) return "⛪";
  if (id.includes("food") || id.includes("pantry")) return "🍞";
  if (id.includes("hospital")) return "🏥";
  return "📍";
}

/**
 * Town map showing mission locations.
 * Supports both a visual map view and an accessible list fallback.
 */
export default function TownMap({
  locations,
  completedIds,
  unlockedIds,
  activeLocationId,
  onSelectLocation,
  viewMode,
  onToggleView,
}: Readonly<TownMapProps>) {
  const completedSet = new Set(completedIds);
  const unlockedSet = new Set(unlockedIds);

  return (
    <div className="w-full max-w-2xl">
      {/* View toggle */}
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-600">
          {completedIds.length} / {locations.length} missions completed
        </p>
        <button
          type="button"
          onClick={onToggleView}
          className="min-h-[44px] rounded-lg bg-amber-100 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
          aria-label={`Switch to ${viewMode === "map" ? "list" : "map"} view`}
        >
          {viewMode === "map" ? "📋 List View" : "🗺️ Map View"}
        </button>
      </div>

      {viewMode === "map" ? (
        <MapView
          locations={locations}
          completedSet={completedSet}
          unlockedSet={unlockedSet}
          activeLocationId={activeLocationId}
          onSelectLocation={onSelectLocation}
        />
      ) : (
        <ListView
          locations={locations}
          completedSet={completedSet}
          unlockedSet={unlockedSet}
          activeLocationId={activeLocationId}
          onSelectLocation={onSelectLocation}
        />
      )}
    </div>
  );
}

/* ---- Map view (visual grid) ---- */

function MapView({
  locations,
  completedSet,
  unlockedSet,
  activeLocationId,
  onSelectLocation,
}: Readonly<{
  locations: MissionLocation[];
  completedSet: Set<string>;
  unlockedSet: Set<string>;
  activeLocationId: string | null;
  onSelectLocation: (id: string) => void;
}>) {
  return (
    <fieldset
      className="grid grid-cols-2 gap-3 border-none p-0 sm:grid-cols-3"
      aria-label="Town map locations"
    >
      {locations.map((loc) => {
        const state = getLocationState(loc.id, activeLocationId, completedSet, unlockedSet);
        const isLocked = state === "locked";

        return (
          <button
            key={loc.id}
            type="button"
            onClick={() => !isLocked && onSelectLocation(loc.id)}
            disabled={isLocked}
            className={`flex min-h-[100px] flex-col items-center justify-center gap-2 rounded-xl border-2 p-4 text-center shadow transition
              ${getCardClasses(state)}
              focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2`}
            aria-label={getAriaLabel(loc.name, state)}
          >
            <span className="text-2xl" aria-hidden="true">
              {getIcon(state, loc.id)}
            </span>
            <span className={`text-xs font-semibold ${getLabelColor(state)}`}>
              {loc.name}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}

/* ---- List view (accessible fallback) ---- */

function ListView({
  locations,
  completedSet,
  unlockedSet,
  activeLocationId,
  onSelectLocation,
}: Readonly<{
  locations: MissionLocation[];
  completedSet: Set<string>;
  unlockedSet: Set<string>;
  activeLocationId: string | null;
  onSelectLocation: (id: string) => void;
}>) {
  return (
    <ul className="space-y-2" aria-label="Mission locations list">
      {locations.map((loc) => {
        const state = getLocationState(loc.id, activeLocationId, completedSet, unlockedSet);
        const isLocked = state === "locked";

        return (
          <li key={loc.id}>
            <button
              type="button"
              onClick={() => !isLocked && onSelectLocation(loc.id)}
              disabled={isLocked}
              className={`flex w-full min-h-[56px] items-center gap-4 rounded-lg border-2 px-4 py-3 text-left transition
                ${getListCardClasses(state)}
                focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2`}
              aria-label={getAriaLabel(loc.name, state, loc.description)}
            >
              <span className="text-xl" aria-hidden="true">
                {getIcon(state, loc.id)}
              </span>
              <div className="flex-1">
                <p className={`font-semibold ${getLabelColor(state)}`}>
                  {loc.name}
                </p>
                <p className="text-xs text-gray-500">{loc.description}</p>
              </div>
              {loc.npcName && !isLocked && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                  {loc.npcName}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
