"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import GameShell from "@/components/game-shell/GameShell";
import QuestIntroScreen from "@/components/missionary-quest/QuestIntroScreen";
import TownMap from "@/components/missionary-quest/TownMap";
import LocationCard from "@/components/missionary-quest/LocationCard";
import MissionTaskRenderer from "@/components/missionary-quest/MissionTaskRenderer";
import QuestSummary from "@/components/missionary-quest/QuestSummary";
import QuestTeacherPanel from "@/components/missionary-quest/QuestTeacherPanel";

import { loadMissionaryQuestContent } from "@/lib/content";
import { trackEvent } from "@/lib/analytics";
import { computeMissionaryScore } from "@/lib/scoring";
import {
  loadProgress,
  saveProgress,
  getTeacherMode,
  setTeacherMode as persistTeacherMode,
} from "@/lib/storage";
import type { GameState, MissionaryQuestContent, MissionLocation } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Missionary Quest – Game Page                                       */
/* ------------------------------------------------------------------ */

type QuestPhase = "map" | "location" | "task";

export default function MissionaryQuestPage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const lessonId = params.lessonId;

  /* ---- State ---- */
  const [gameState, setGameState] = useState<GameState>("loading");
  const [content, setContent] = useState<MissionaryQuestContent | null>(null);
  const [isTeacherMode, setIsTeacherMode] = useState(() => {
    if (globalThis.window === undefined) return false;
    return getTeacherMode();
  });

  // Quest-specific state
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [activeLocationId, setActiveLocationId] = useState<string | null>(null);
  const [phase, setPhase] = useState<QuestPhase>("map");
  const [hintUses, setHintUses] = useState(0);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [viewMode, setViewMode] = useState<"map" | "list">("map");

  // Key used to force-remount on restart
  const [boardKey, setBoardKey] = useState(0);

  /* ---- Derived ---- */
  const locationMap = useMemo(() => {
    if (!content) return new Map<string, MissionLocation>();
    return new Map(content.locations.map((l) => [l.id, l]));
  }, [content]);

  const activeLocation = useMemo(
    () => (activeLocationId ? locationMap.get(activeLocationId) ?? null : null),
    [locationMap, activeLocationId]
  );

  /** Compute which locations are unlocked based on completed missions. */
  const unlockedIds = useMemo(() => {
    if (!content) return [] as string[];
    const completedSet = new Set(completedIds);
    return content.locations
      .filter((loc) => {
        // If no dependencies, it's available from the start
        if (!loc.unlockedBy || loc.unlockedBy.length === 0) return true;
        // All dependencies must be completed
        return loc.unlockedBy.every((dep) => completedSet.has(dep));
      })
      .map((loc) => loc.id);
  }, [content, completedIds]);

  /* ---- Progress percentage ---- */
  const progress = useMemo(() => {
    if (!content) return 0;
    return Math.round((completedIds.length / content.locations.length) * 100);
  }, [completedIds, content]);

  /* ---- Score ---- */
  const score = useMemo(() => {
    if (!content) return 0;
    return computeMissionaryScore(
      completedIds.length,
      content.locations.length,
      hintUses,
      content.scoring?.maxScore ?? 100,
      content.scoring?.hintPenalty ?? 5
    );
  }, [completedIds, content, hintUses]);

  /* ---- Load content ---- */
  useEffect(() => {
    let cancelled = false;

    loadMissionaryQuestContent(lessonId)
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

  /* ---- Check if all missions complete (called from handleTaskComplete) ---- */
  const checkQuestCompletion = useCallback(
    (newCompletedIds: string[]) => {
      if (!content) return;
      if (newCompletedIds.length < content.locations.length) return;

      setGameState("completed");

      const prev = loadProgress(content.id);
      const finalScore = computeMissionaryScore(
        newCompletedIds.length,
        content.locations.length,
        hintUses,
        content.scoring?.maxScore ?? 100,
        content.scoring?.hintPenalty ?? 5
      );
      saveProgress({
        contentId: content.id,
        startedAt: prev?.startedAt ?? new Date().toISOString(),
        completedAt: new Date().toISOString(),
        percentComplete: 100,
        bestScore: Math.max(prev?.bestScore ?? 0, finalScore),
        attempts: prev?.attempts ?? 1,
        hintUses,
      });

      trackEvent({
        name: "game_completed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: { score: finalScore, hintUses, mistakes: mistakesCount },
      });

      trackEvent({
        name: "missionary_summary_viewed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
      });
    },
    [content, hintUses, mistakesCount]
  );

  /* ---- Handlers ---- */

  const handleStart = useCallback(() => {
    if (!content) return;
    setGameState("playing");
    setPhase("map");
    setCompletedIds([]);
    setHintUses(0);
    setMistakesCount(0);
    setActiveLocationId(null);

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
  }, [content]);

  const handleSelectLocation = useCallback(
    (locationId: string) => {
      if (!content) return;
      setActiveLocationId(locationId);
      setPhase("location");

      trackEvent({
        name: "missionary_location_opened",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: { locationId },
      });
    },
    [content]
  );

  const handleBeginMission = useCallback(() => {
    setPhase("task");

    if (content && activeLocationId) {
      trackEvent({
        name: "round_started",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: activeLocationId,
      });
    }
  }, [content, activeLocationId]);

  const handleTaskComplete = useCallback(() => {
    if (!content || !activeLocationId) return;

    const newCompletedIds = [...completedIds, activeLocationId];
    setCompletedIds(newCompletedIds);
    setPhase("map");
    setActiveLocationId(null);

    trackEvent({
      name: "missionary_task_completed",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
      metadata: { locationId: activeLocationId },
    });

    trackEvent({
      name: "round_completed",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
      roundId: activeLocationId,
    });

    // Save intermediate progress
    const prev = loadProgress(content.id);
    saveProgress({
      contentId: content.id,
      startedAt: prev?.startedAt ?? new Date().toISOString(),
      percentComplete: Math.round(
        (newCompletedIds.length / content.locations.length) * 100
      ),
      attempts: prev?.attempts ?? 1,
      hintUses,
    });

    // Check if all missions are now complete
    checkQuestCompletion(newCompletedIds);
  }, [content, activeLocationId, completedIds, hintUses, checkQuestCompletion]);

  const handleWrongChoice = useCallback(() => {
    if (!content) return;
    setMistakesCount((c) => c + 1);

    trackEvent({
      name: "incorrect_attempt",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
      metadata: { locationId: activeLocationId ?? "" },
    });
  }, [content, activeLocationId]);

  const handleHintUsed = useCallback(() => {
    if (!content) return;
    setHintUses((c) => c + 1);

    trackEvent({
      name: "hint_used",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
      metadata: { locationId: activeLocationId ?? "" },
    });
  }, [content, activeLocationId]);

  const handleForceComplete = useCallback(
    (locationId: string) => {
      if (!content) return;
      if (!completedIds.includes(locationId)) {
        const newCompletedIds = [...completedIds, locationId];
        setCompletedIds(newCompletedIds);
        checkQuestCompletion(newCompletedIds);
      }

      trackEvent({
        name: "teacher_mode_enabled",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: { forceCompleted: locationId },
      });
    },
    [content, completedIds, checkQuestCompletion]
  );

  const handleBackToMap = useCallback(() => {
    setPhase("map");
    setActiveLocationId(null);
  }, []);

  const handleToggleView = useCallback(() => {
    setViewMode((prev) => (prev === "map" ? "list" : "map"));
  }, []);

  const handleRestart = useCallback(() => {
    setGameState("intro");
    setCompletedIds([]);
    setActiveLocationId(null);
    setPhase("map");
    setHintUses(0);
    setMistakesCount(0);
    setBoardKey((k) => k + 1);

    if (content) {
      trackEvent({
        name: "restart_clicked",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
      });
    }
  }, [content]);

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
      lessonTitle={content?.lessonTitle ?? "Loading…"}
      gameTitle={content?.title ?? "Missionary Quest"}
      ageBand={content?.ageBand ?? "9-12"}
      state={gameState}
      progress={progress}
      teacherMode={isTeacherMode}
      onRestart={handleRestart}
      onHome={handleHome}
      onToggleTeacherMode={handleToggleTeacherMode}
    >
      {/* Intro */}
      {gameState === "intro" && content && (
        <QuestIntroScreen content={content} onStart={handleStart} />
      )}

      {/* Playing */}
      {gameState === "playing" && content && (
        <div key={boardKey} className="flex w-full flex-col items-center gap-6">
          {/* Map phase */}
          {phase === "map" && (
            <TownMap
              locations={content.locations}
              completedIds={completedIds}
              unlockedIds={unlockedIds}
              activeLocationId={activeLocationId}
              onSelectLocation={handleSelectLocation}
              viewMode={viewMode}
              onToggleView={handleToggleView}
            />
          )}

          {/* Location entry phase */}
          {phase === "location" && activeLocation && (
            <div className="flex w-full flex-col items-center gap-4">
              <button
                type="button"
                onClick={handleBackToMap}
                className="min-h-[44px] self-start rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
              >
                ← Back to Map
              </button>
              <LocationCard
                location={activeLocation}
                onBeginMission={handleBeginMission}
              />
            </div>
          )}

          {/* Task phase */}
          {phase === "task" && activeLocation && (
            <div className="flex w-full flex-col items-center gap-4">
              <button
                type="button"
                onClick={handleBackToMap}
                className="min-h-[44px] self-start rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
              >
                ← Back to Map
              </button>
              <MissionTaskRenderer
                task={activeLocation.task}
                teacherMode={isTeacherMode}
                onComplete={handleTaskComplete}
                onWrongChoice={handleWrongChoice}
                onHintUsed={handleHintUsed}
              />
            </div>
          )}

          {/* Live region for screen readers */}
          <div aria-live="polite" className="sr-only">
            {completedIds.length} of {content.locations.length} missions
            completed.
            {hintUses > 0 && ` ${hintUses} hints used.`}
          </div>

          {/* Teacher panel during play */}
          {isTeacherMode && (
            <div className="mt-4">
              <QuestTeacherPanel
                content={content}
                completedIds={completedIds}
                onForceComplete={handleForceComplete}
              />
            </div>
          )}
        </div>
      )}

      {/* Completed */}
      {gameState === "completed" && content && (
        <>
          <QuestSummary
            content={content}
            completedIds={completedIds}
            score={score}
            hintUses={hintUses}
            onRestart={handleRestart}
            onHome={handleHome}
          />
          {isTeacherMode && (
            <div className="mt-6">
              <QuestTeacherPanel
                content={content}
                completedIds={completedIds}
              />
            </div>
          )}
        </>
      )}
    </GameShell>
  );
}
