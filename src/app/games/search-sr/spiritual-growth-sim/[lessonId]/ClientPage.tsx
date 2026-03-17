"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import GameShell from "@/components/game-shell/GameShell";
import GrowthSimIntroScreen from "@/components/spiritual-growth-sim/GrowthSimIntroScreen";
import EventCard from "@/components/spiritual-growth-sim/EventCard";
import ChoiceImpactPanel from "@/components/spiritual-growth-sim/ChoiceImpactPanel";
import AttributeDashboard from "@/components/spiritual-growth-sim/AttributeDashboard";
import DebriefReport from "@/components/spiritual-growth-sim/DebriefReport";
import GrowthSimTeacherPanel from "@/components/spiritual-growth-sim/GrowthSimTeacherPanel";

import { loadSpiritualGrowthSimContent } from "@/lib/content";
import { trackEvent } from "@/lib/analytics";
import { computeGrowthSimScore } from "@/lib/scoring";
import {
  loadProgress,
  saveProgress,
  getTeacherMode,
  setTeacherMode as persistTeacherMode,
} from "@/lib/storage";
import type {
  GameState,
  SpiritualGrowthSimContent,
  SpiritualGrowthOption,
} from "@/lib/types";
import type { EventChoice } from "@/components/spiritual-growth-sim/DebriefReport";

/* ------------------------------------------------------------------ */
/*  Spiritual Growth Simulator - Game Page                              */
/* ------------------------------------------------------------------ */

export default function SpiritualGrowthSimPage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const lessonId = params.lessonId;

  /* ---- State ---- */
  const [gameState, setGameState] = useState<GameState>("loading");
  const [content, setContent] = useState<SpiritualGrowthSimContent | null>(null);
  const [isTeacherMode, setIsTeacherMode] = useState(() => {
    if (globalThis.window === undefined) return false;
    return getTeacherMode();
  });

  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [attributeValues, setAttributeValues] = useState<Record<string, number>>({});
  const [attributeSnapshots, setAttributeSnapshots] = useState<Record<string, number>[]>([]);
  const [choices, setChoices] = useState<EventChoice[]>([]);
  const [selectedOption, setSelectedOption] = useState<SpiritualGrowthOption | null>(null);
  const [showImpact, setShowImpact] = useState(false);
  const [boardKey, setBoardKey] = useState(0);

  // For compare-run in teacher mode
  const [previousRun, setPreviousRun] = useState<{
    attributeValues: Record<string, number>;
    choices: EventChoice[];
  } | null>(null);

  /* ---- Derived ---- */
  const events = useMemo(() => content?.events ?? [], [content]);
  const currentEvent = useMemo(
    () => events[currentEventIndex] ?? null,
    [events, currentEventIndex]
  );

  const progress = useMemo(() => {
    if (events.length === 0) return 0;
    return Math.min(100, Math.round((currentEventIndex / events.length) * 100));
  }, [currentEventIndex, events]);

  /* ---- Load content ---- */
  useEffect(() => {
    let cancelled = false;
    loadSpiritualGrowthSimContent(lessonId)
      .then((data) => {
        if (cancelled) return;
        setContent(data);
        setGameState("intro");
        trackEvent({
          name: "game_loaded",
          contentId: data.id,
          gameType: data.gameType,
          ageBand: data.ageBand,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Content load error:", err);
        setGameState("content-error");
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  /* ---- Handlers ---- */
  const startGame = useCallback(() => {
    if (!content) return;

    // Initialize attributes from content
    const initValues: Record<string, number> = {};
    for (const attr of content.attributes) {
      initValues[attr.id] = attr.start;
    }
    setAttributeValues(initValues);
    setAttributeSnapshots([{ ...initValues }]);
    setChoices([]);
    setSelectedOption(null);
    setShowImpact(false);
    setCurrentEventIndex(0);
    setGameState("playing");

    const prev = loadProgress(content.id);
    saveProgress({
      contentId: content.id,
      startedAt: prev?.startedAt ?? new Date().toISOString(),
      percentComplete: 0,
      attempts: (prev?.attempts ?? 0) + 1,
      hintUses: 0,
    });
    trackEvent({
      name: "intro_started",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
    });
    trackEvent({
      name: "round_started",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
      roundId: content.events[0]?.id,
    });
  }, [content]);

  const handleSelectOption = useCallback(
    (option: SpiritualGrowthOption) => {
      if (!currentEvent || !content) return;

      // Apply attribute effects
      const newValues = { ...attributeValues };
      for (const [attrId, delta] of Object.entries(option.attributeEffects)) {
        const attr = content.attributes.find((a) => a.id === attrId);
        if (attr) {
          newValues[attrId] = Math.max(
            attr.min,
            Math.min(attr.max, (newValues[attrId] ?? attr.start) + delta)
          );
        }
      }
      setAttributeValues(newValues);
      setAttributeSnapshots((prev) => [...prev, { ...newValues }]);

      // Record the choice
      const choice: EventChoice = {
        eventId: currentEvent.id,
        eventTitle: currentEvent.title,
        day: currentEvent.day,
        chosenOptionId: option.id,
        chosenLabel: option.label,
        resultText: option.resultText,
        attributeEffects: option.attributeEffects,
      };
      setChoices((prev) => [...prev, choice]);
      setSelectedOption(option);
      setShowImpact(true);

      // Analytics
      trackEvent({
        name: "growth_sim_event_resolved",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: currentEvent.id,
        metadata: { optionId: option.id, day: currentEvent.day },
      });

      // Fire attribute change events
      for (const [attrId, delta] of Object.entries(option.attributeEffects)) {
        trackEvent({
          name: "growth_sim_attribute_changed",
          contentId: content.id,
          gameType: content.gameType,
          ageBand: content.ageBand,
          roundId: currentEvent.id,
          metadata: { attribute: attrId, delta, newValue: newValues[attrId] ?? 0 },
        });
      }

      trackEvent({
        name: "round_completed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: currentEvent.id,
      });

      // Update progress
      const prev = loadProgress(content.id);
      const allChoices = [...choices, choice];
      saveProgress({
        contentId: content.id,
        startedAt: prev?.startedAt ?? new Date().toISOString(),
        percentComplete: Math.min(
          99,
          Math.round((allChoices.length / events.length) * 100)
        ),
        attempts: prev?.attempts ?? 1,
        hintUses: 0,
      });
    },
    [currentEvent, content, attributeValues, choices, events]
  );

  const handleContinue = useCallback(() => {
    if (!content) return;
    const nextIdx = currentEventIndex + 1;
    const isLast = nextIdx >= events.length;

    setShowImpact(false);
    setSelectedOption(null);

    if (isLast) {
      setGameState("completed");

      const maxScore = content.scoring?.maxScore ?? 100;
      const startValues: Record<string, number> = {};
      for (const attr of content.attributes) {
        startValues[attr.id] = attr.start;
      }
      const finalScore = computeGrowthSimScore(
        attributeSnapshots,
        startValues,
        maxScore
      );

      const prev = loadProgress(content.id);
      saveProgress({
        contentId: content.id,
        startedAt: prev?.startedAt ?? new Date().toISOString(),
        completedAt: new Date().toISOString(),
        percentComplete: 100,
        bestScore: Math.max(prev?.bestScore ?? 0, finalScore),
        attempts: prev?.attempts ?? 1,
        hintUses: 0,
      });

      trackEvent({
        name: "game_completed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: { score: finalScore, eventsCompleted: choices.length },
      });

      trackEvent({
        name: "growth_sim_debrief_viewed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
      });
    } else {
      setCurrentEventIndex(nextIdx);
      trackEvent({
        name: "round_started",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: events[nextIdx]?.id,
      });
    }
  }, [content, currentEventIndex, events, attributeSnapshots, choices]);

  const handleRestart = useCallback(() => {
    // Save current run for comparison before restarting
    if (choices.length > 0) {
      setPreviousRun({
        attributeValues: { ...attributeValues },
        choices: [...choices],
      });

      trackEvent({
        name: "growth_sim_compare_run_started",
        contentId: content?.id ?? "",
        gameType: content?.gameType ?? "",
        ageBand: content?.ageBand ?? "",
      });
    }

    setGameState("intro");
    setCurrentEventIndex(0);
    setChoices([]);
    setAttributeValues({});
    setAttributeSnapshots([]);
    setSelectedOption(null);
    setShowImpact(false);
    setBoardKey((k) => k + 1);

    if (content) {
      trackEvent({
        name: "restart_clicked",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
      });
    }
  }, [content, choices, attributeValues]);

  const handleHome = useCallback(() => {
    router.push("/");
  }, [router]);

  const handleToggleTeacherMode = useCallback(() => {
    setIsTeacherMode((prev: boolean) => {
      const next = !prev;
      persistTeacherMode(next);
      if (content && next) {
        trackEvent({
          name: "teacher_mode_enabled",
          contentId: content.id,
          gameType: content.gameType,
          ageBand: content.ageBand,
        });
      }
      return next;
    });
  }, [content]);

  /* ---- Render ---- */
  return (
    <GameShell
      lessonTitle={content?.lessonTitle ?? "Loading..."}
      gameTitle={content?.title ?? "Spiritual Growth Simulator"}
      ageBand={content?.ageBand ?? "18+"}
      state={gameState}
      progress={progress}
      teacherMode={isTeacherMode}
      onRestart={handleRestart}
      onHome={handleHome}
      onToggleTeacherMode={handleToggleTeacherMode}
    >
      {/* Intro */}
      {gameState === "intro" && content && (
        <GrowthSimIntroScreen content={content} onStart={startGame} />
      )}

      {/* Playing */}
      {gameState === "playing" && content && currentEvent && (
        <div key={boardKey} className="flex w-full flex-col items-center gap-6">
          {/* Compact attribute dashboard */}
          <AttributeDashboard
            attributes={content.attributes}
            currentValues={attributeValues}
            compact
          />

          {/* Event or impact panel */}
          {!showImpact ? (
            <EventCard
              event={currentEvent}
              eventIndex={currentEventIndex}
              totalEvents={events.length}
              onSelectOption={handleSelectOption}
            />
          ) : (
            selectedOption && (
              <ChoiceImpactPanel
                chosenOption={selectedOption}
                attributes={content.attributes}
                currentValues={attributeValues}
                onContinue={handleContinue}
                isLastEvent={currentEventIndex >= events.length - 1}
              />
            )
          )}

          {/* Accessibility live region */}
          <div aria-live="polite" className="sr-only">
            Event {currentEventIndex + 1} of {events.length}.
            Day {currentEvent.day}. {currentEvent.title}.
          </div>

          {/* Teacher panel */}
          {isTeacherMode && (
            <div className="mt-4">
              <GrowthSimTeacherPanel
                content={content}
                currentEventIndex={currentEventIndex}
                choices={choices}
                attributeValues={attributeValues}
              />
            </div>
          )}
        </div>
      )}

      {/* Completed */}
      {gameState === "completed" && content && (
        <>
          <DebriefReport
            content={content}
            attributeValues={attributeValues}
            attributeSnapshots={attributeSnapshots}
            choices={choices}
            onRestart={handleRestart}
            onHome={handleHome}
            teacherMode={isTeacherMode}
            previousRun={previousRun}
          />
          {isTeacherMode && (
            <div className="mt-6">
              <GrowthSimTeacherPanel
                content={content}
                choices={choices}
                attributeValues={attributeValues}
              />
            </div>
          )}
        </>
      )}
    </GameShell>
  );
}