"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import GameShell from "@/components/game-shell/GameShell";
import IntroScreen from "@/components/verse-builder/IntroScreen";
import VerseBuilderBoard from "@/components/verse-builder/VerseBuilderBoard";
import CompletionScreen from "@/components/verse-builder/CompletionScreen";
import TeacherPanel from "@/components/verse-builder/TeacherPanel";

import { loadVerseBuilderContent } from "@/lib/content";
import { trackEvent } from "@/lib/analytics";
import { computeStars } from "@/lib/scoring";
import {
  loadProgress,
  saveProgress,
  getTeacherMode,
  setTeacherMode as persistTeacherMode,
} from "@/lib/storage";
import type { GameState, VerseBuilderContent } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Verse Builder – Game Page                                          */
/* ------------------------------------------------------------------ */

export default function VerseBuilderPage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const lessonId = params.lessonId;

  /* ---- State ---- */
  const [gameState, setGameState] = useState<GameState>("loading");
  const [content, setContent] = useState<VerseBuilderContent | null>(null);
  const [difficulty, setDifficulty] = useState<"easy" | "standard">("easy");
  /* ---- Restore teacher-mode preference on mount ---- */
  const [isTeacherMode, setIsTeacherMode] = useState(() => {
    if (globalThis.window === undefined) return false;
    return getTeacherMode();
  });
  const [hintUses, setHintUses] = useState(0);
  const [stars, setStars] = useState<1 | 2 | 3>(3);
  const [progress, setProgress] = useState(0);

  // Key used to force-remount the board on restart
  const [boardKey, setBoardKey] = useState(0);

  /* ---- Load content ---- */
  useEffect(() => {
    let cancelled = false;

    loadVerseBuilderContent(lessonId)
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

  const handleSelectDifficulty = useCallback(
    (mode: "easy" | "standard") => {
      setDifficulty(mode);
      setGameState("playing");
      setProgress(0);
      setHintUses(0);

      if (content) {
        // Increment attempts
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
          metadata: { difficulty: mode },
        });
      }
    },
    [content]
  );

  const handleComplete = useCallback(
    (hints: number) => {
      const earned = computeStars(hints);
      setHintUses(hints);
      setStars(earned);
      setProgress(100);
      setGameState("completed");

      if (content) {
        const prev = loadProgress(content.id);
        saveProgress({
          contentId: content.id,
          startedAt: prev?.startedAt ?? new Date().toISOString(),
          completedAt: new Date().toISOString(),
          percentComplete: 100,
          bestStars: Math.max(prev?.bestStars ?? 0, earned),
          attempts: prev?.attempts ?? 1,
          hintUses: hints,
        });

        trackEvent({
          name: "verse_builder_completed",
          contentId: content.id,
          gameType: content.gameType,
          ageBand: content.ageBand,
          metadata: { starsEarned: earned, hintUses: hints },
        });

        trackEvent({
          name: "game_completed",
          contentId: content.id,
          gameType: content.gameType,
          ageBand: content.ageBand,
          metadata: { starsEarned: earned },
        });
      }
    },
    [content]
  );

  const handleRestart = useCallback(() => {
    setGameState("intro");
    setProgress(0);
    setHintUses(0);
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
      gameTitle={content?.title ?? "Verse Builder"}
      ageBand={content?.ageBand ?? "6-8"}
      state={gameState}
      progress={progress}
      teacherMode={isTeacherMode}
      onRestart={handleRestart}
      onHome={handleHome}
      onToggleTeacherMode={handleToggleTeacherMode}
    >
      {/* Intro */}
      {gameState === "intro" && content && (
        <IntroScreen
          content={content}
          onSelectDifficulty={handleSelectDifficulty}
        />
      )}

      {/* Playing */}
      {gameState === "playing" && content && (
        <>
          <VerseBuilderBoard
            key={boardKey}
            content={content}
            difficulty={difficulty}
            teacherMode={isTeacherMode}
            onComplete={handleComplete}
          />
          {isTeacherMode && (
            <div className="mt-6">
              <TeacherPanel content={content} difficulty={difficulty} />
            </div>
          )}
        </>
      )}

      {/* Completed */}
      {gameState === "completed" && content && (
        <>
          <CompletionScreen
            content={content}
            stars={stars}
            hintUses={hintUses}
            onRestart={handleRestart}
            onHome={handleHome}
          />
          {isTeacherMode && (
            <div className="mt-6">
              <TeacherPanel content={content} difficulty={difficulty} />
            </div>
          )}
        </>
      )}
    </GameShell>
  );
}
