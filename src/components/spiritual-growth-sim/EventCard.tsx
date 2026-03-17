"use client";

import React from "react";
import type { SpiritualGrowthEvent, SpiritualGrowthOption } from "@/lib/types";

interface EventCardProps {
  event: SpiritualGrowthEvent;
  eventIndex: number;
  totalEvents: number;
  onSelectOption: (option: SpiritualGrowthOption) => void;
  disabled?: boolean;
}

export default function EventCard({
  event,
  eventIndex,
  totalEvents,
  onSelectOption,
  disabled = false,
}: Readonly<EventCardProps>) {
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      {/* Day and progress header */}
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
          Day {event.day}
        </span>
        <span className="text-xs text-gray-500">
          Event {eventIndex + 1} of {totalEvents}
        </span>
      </div>

      {/* Event title and prompt */}
      <div className="rounded-xl border border-emerald-200 bg-white p-6 shadow-md">
        <h3 className="mb-3 text-xl font-bold text-emerald-900">
          {event.title}
        </h3>
        <p className="mb-4 text-sm leading-relaxed text-gray-700">
          {event.promptText}
        </p>

        {/* Verse references */}
        <div className="mb-4 flex flex-wrap gap-2">
          {event.verseRefs.map((ref) => (
            <span
              key={ref}
              className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
            >
              📖 {ref}
            </span>
          ))}
        </div>

        {/* Options */}
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-600">
            How do you respond?
          </p>
          {event.options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectOption(option)}
              disabled={disabled}
              className="min-h-[44px] w-full rounded-lg border-2 border-emerald-200 bg-emerald-50 px-5 py-3 text-left text-sm font-medium text-emerald-800 transition hover:border-emerald-400 hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
