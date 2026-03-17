"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import GameShell from "@/components/game-shell/GameShell";
import MazeIntroScreen from "@/components/right-choice-maze/MazeIntroScreen";
import MazeMap from "@/components/right-choice-maze/MazeMap";
import DecisionCard from "@/components/right-choice-maze/DecisionCard";
import MazeCompletionScreen from "@/components/right-choice-maze/MazeCompletionScreen";
import MazeTeacherPanel from "@/components/right-choice-maze/MazeTeacherPanel";

import { loadRightChoiceMazeContent } from "@/lib/content";
import { trackEvent } from "@/lib/analytics";
import { computeMazeStars } from "@/lib/scoring";
import {
  loadProgress,
  saveProgress,
  getTeacherMode,
  setTeacherMode as persistTeacherMode,
} from "@/lib/storage";
import type { GameState, RightChoiceMazeContent, MazeOption } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Right Choice Maze – Game Page                                      */
/* ------------------------------------------------------------------ */

export default function RightChoiceMazePage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const lessonId = params.lessonId;

  /* ---- State ---- */
  const [gameState, setGameState] = useState<GameState>("loading");
  const [content, setContent] = useState<RightChoiceMazeContent | null>(null);
  const [isTeacherMode, setIsTeacherMode] = useState(() => {
    if (globalThis.window === undefined) return false;
    return getTeacherMode();
  });

  // Maze-specific state
  const [currentNodeId, setCurrentNodeId] = useState<string>("");
  const [visitedNodeIds, setVisitedNodeIds] = useState<string[]>([]);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [teacherReveals, setTeacherReveals] = useState(0);
  const [stars, setStars] = useState<1 | 2 | 3>(3);

  // Key used to force-remount on restart
  const [boardKey, setBoardKey] = useState(0);

  /* ---- Derived ---- */
  const nodeMap = useMemo(() => {
    if (!content) return new Map();
    return new Map(content.nodes.map((n) => [n.id, n]));
  }, [content]);

  const currentNode = useMemo(
    () => nodeMap.get(currentNodeId) ?? null,
    [nodeMap, currentNodeId]
  );

  /* ---- Load content ---- */
  useEffect(() => {
    let cancelled = false;

    loadRightChoiceMazeContent(lessonId)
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

  /* ---- Compute progress ---- */
  const progress = useMemo(() => {
    if (!content) return 0;
    const total = content.nodes.length;
    const visited = visitedNodeIds.length;
    return Math.round((visited / total) * 100);
  }, [visitedNodeIds, content]);

  /* ---- Handlers ---- */

  const handleStart = useCallback(() => {
    if (!content) return;
    setCurrentNodeId(content.startNodeId);
    setVisitedNodeIds([]);
    setMistakesCount(0);
    setTeacherReveals(0);
    setGameState("playing");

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
    });

    trackEvent({
      name: "maze_node_entered",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
      metadata: { nodeId: content.startNodeId },
    });
  }, [content]);

  const handleCorrectChoice = useCallback(
    (option: MazeOption) => {
      if (!content) return;

      trackEvent({
        name: "maze_choice_selected",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: {
          nodeId: currentNodeId,
          optionId: option.id,
          isCorrect: true,
        },
      });

      // Mark current node as visited
      setVisitedNodeIds((prev) => [...prev, currentNodeId]);

      // Check if this was a goal node
      const node = nodeMap.get(currentNodeId);
      if (node?.isGoal) {
        // Game complete!
        const earned = computeMazeStars(mistakesCount, teacherReveals);
        setStars(earned);
        setGameState("completed");

        const prev = loadProgress(content.id);
        saveProgress({
          contentId: content.id,
          startedAt: prev?.startedAt ?? new Date().toISOString(),
          completedAt: new Date().toISOString(),
          percentComplete: 100,
          bestStars: Math.max(prev?.bestStars ?? 0, earned),
          attempts: prev?.attempts ?? 1,
          hintUses: mistakesCount,
        });

        trackEvent({
          name: "maze_goal_reached",
          contentId: content.id,
          gameType: content.gameType,
          ageBand: content.ageBand,
          metadata: { starsEarned: earned, mistakes: mistakesCount },
        });

        trackEvent({
          name: "game_completed",
          contentId: content.id,
          gameType: content.gameType,
          ageBand: content.ageBand,
          metadata: { starsEarned: earned },
        });
        return;
      }

      // Advance to next node
      if (option.nextNodeId) {
        setCurrentNodeId(option.nextNodeId);

        trackEvent({
          name: "maze_node_entered",
          contentId: content.id,
          gameType: content.gameType,
          ageBand: content.ageBand,
          metadata: { nodeId: option.nextNodeId },
        });
      }
    },
    [content, currentNodeId, nodeMap, mistakesCount, teacherReveals]
  );

  const handleWrongChoice = useCallback(
    (option: MazeOption) => {
      if (!content) return;
      setMistakesCount((c) => c + 1);

      trackEvent({
        name: "maze_choice_selected",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: {
          nodeId: currentNodeId,
          optionId: option.id,
          isCorrect: false,
        },
      });

      trackEvent({
        name: "incorrect_attempt",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: { nodeId: currentNodeId, optionId: option.id },
      });
    },
    [content, currentNodeId]
  );

  const handleJumpToNode = useCallback(
    (nodeId: string) => {
      if (!content) return;
      setCurrentNodeId(nodeId);
      setTeacherReveals((c) => c + 1);

      trackEvent({
        name: "teacher_mode_enabled",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: { jumpedToNode: nodeId },
      });
    },
    [content]
  );

  const handleRestart = useCallback(() => {
    setGameState("intro");
    setMistakesCount(0);
    setTeacherReveals(0);
    setVisitedNodeIds([]);
    setCurrentNodeId("");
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
      gameTitle={content?.title ?? "Right Choice Maze"}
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
        <MazeIntroScreen content={content} onStart={handleStart} />
      )}

      {/* Playing */}
      {gameState === "playing" && content && currentNode && (
        <div key={boardKey} className="flex w-full flex-col items-center gap-6">
          <MazeMap
            nodes={content.nodes}
            visitedNodeIds={visitedNodeIds}
            currentNodeId={currentNodeId}
          />

          <DecisionCard
            key={currentNodeId}
            node={currentNode}
            teacherMode={isTeacherMode}
            onCorrectChoice={handleCorrectChoice}
            onWrongChoice={handleWrongChoice}
          />

          {/* Live region for screen readers */}
          <div aria-live="polite" className="sr-only">
            At checkpoint {visitedNodeIds.length + 1} of {content.nodes.length}.
            {mistakesCount > 0 && ` ${mistakesCount} retries so far.`}
          </div>

          {isTeacherMode && (
            <div className="mt-4">
              <MazeTeacherPanel
                content={content}
                currentNodeId={currentNodeId}
                onJumpToNode={handleJumpToNode}
              />
            </div>
          )}
        </div>
      )}

      {/* Completed */}
      {gameState === "completed" && content && (
        <>
          <MazeCompletionScreen
            content={content}
            stars={stars}
            mistakesCount={mistakesCount}
            visitedNodeIds={visitedNodeIds}
            onRestart={handleRestart}
            onHome={handleHome}
          />
          {isTeacherMode && (
            <div className="mt-6">
              <MazeTeacherPanel content={content} />
            </div>
          )}
        </>
      )}
    </GameShell>
  );
}
