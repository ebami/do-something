"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import GameShell from "@/components/game-shell/GameShell";
import FaithDecisionsIntroScreen from "@/components/faith-decisions/FaithDecisionsIntroScreen";
import ScenarioNodeCard from "@/components/faith-decisions/ScenarioNodeCard";
import ConsequencePanel from "@/components/faith-decisions/ConsequencePanel";
import PathSummaryScreen from "@/components/faith-decisions/PathSummaryScreen";
import FaithDecisionsTeacherPanel from "@/components/faith-decisions/FaithDecisionsTeacherPanel";

import { loadFaithDecisionsContent } from "@/lib/content";
import { trackEvent } from "@/lib/analytics";
import { computeFaithDecisionsScore } from "@/lib/scoring";
import {
  loadProgress,
  saveProgress,
  getTeacherMode,
  setTeacherMode as persistTeacherMode,
} from "@/lib/storage";
import type {
  GameState,
  FaithDecisionsContent,
  FaithDecisionNode,
  FaithDecisionOption,
} from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Faith Decisions – Game Page                                        */
/* ------------------------------------------------------------------ */

type PlayPhase = "scenario" | "consequence";

interface PathEntry {
  nodeId: string;
  option: FaithDecisionOption;
}

export default function FaithDecisionsPage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const lessonId = params.lessonId;

  /* ---- State ---- */
  const [gameState, setGameState] = useState<GameState>("loading");
  const [content, setContent] = useState<FaithDecisionsContent | null>(null);
  const [isTeacherMode, setIsTeacherMode] = useState(() => {
    if (globalThis.window === undefined) return false;
    return getTeacherMode();
  });

  // Game-specific state
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [playPhase, setPlayPhase] = useState<PlayPhase>("scenario");
  const [lastSelectedOption, setLastSelectedOption] = useState<FaithDecisionOption | null>(null);
  const [path, setPath] = useState<PathEntry[]>([]);
  const [boardKey, setBoardKey] = useState(0);

  /* ---- Derived ---- */
  const nodeMap = useMemo(() => {
    if (!content) return new Map<string, FaithDecisionNode>();
    return new Map(content.nodes.map((n) => [n.id, n]));
  }, [content]);

  const currentNode = useMemo(
    () => (currentNodeId ? nodeMap.get(currentNodeId) ?? null : null),
    [nodeMap, currentNodeId]
  );

  const visitedNodeIds = useMemo(
    () => path.map((p) => p.nodeId),
    [path]
  );

  /* ---- Progress percentage ---- */
  const progress = useMemo(() => {
    if (!content) return 0;
    // Approximate: path length relative to total nodes (linear approximation)
    return Math.min(100, Math.round((path.length / content.nodes.length) * 100));
  }, [path, content]);

  /* ---- Load content ---- */
  useEffect(() => {
    let cancelled = false;

    loadFaithDecisionsContent(lessonId)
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

  const handleStart = useCallback(() => {
    if (!content) return;
    setGameState("playing");
    setCurrentNodeId(content.startNodeId);
    setPlayPhase("scenario");
    setPath([]);
    setLastSelectedOption(null);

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

  const handleSelectOption = useCallback(
    (option: FaithDecisionOption) => {
      if (!content || !currentNodeId) return;

      // Record in path
      const newPath = [...path, { nodeId: currentNodeId, option }];
      setPath(newPath);
      setLastSelectedOption(option);
      setPlayPhase("consequence");

      trackEvent({
        name: "faith_decision_option_selected",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: currentNodeId,
        metadata: {
          optionId: option.id,
          scoreDelta: option.scoreDelta ?? 0,
          reflectionTag: option.reflectionTag ?? "",
        },
      });

      trackEvent({
        name: "round_completed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: currentNodeId,
      });

      // Save intermediate progress
      const prev = loadProgress(content.id);
      saveProgress({
        contentId: content.id,
        startedAt: prev?.startedAt ?? new Date().toISOString(),
        percentComplete: Math.min(
          99,
          Math.round((newPath.length / content.nodes.length) * 100)
        ),
        attempts: prev?.attempts ?? 1,
        hintUses: 0,
      });
    },
    [content, currentNodeId, path]
  );

  const handleContinue = useCallback(() => {
    if (!content || !lastSelectedOption || !currentNodeId) return;

    const node = nodeMap.get(currentNodeId);
    const isEnding = node?.isEnding ?? !lastSelectedOption.nextNodeId;

    if (isEnding) {
      // Game complete
      setGameState("completed");

      const maxScore = content.scoring?.maxScore ?? 20;
      const allPath = path; // path already includes this step
      const scoreDeltas = allPath.map((p) => p.option.scoreDelta ?? 0);
      const finalScore = computeFaithDecisionsScore(scoreDeltas, maxScore);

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
        name: "faith_decision_path_completed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: {
          score: finalScore,
          pathLength: allPath.length,
        },
      });

      trackEvent({
        name: "game_completed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        metadata: {
          score: finalScore,
          pathLength: allPath.length,
        },
      });
    } else {
      // Move to next node
      const nextId = lastSelectedOption.nextNodeId!;
      setCurrentNodeId(nextId);
      setPlayPhase("scenario");
      setLastSelectedOption(null);

      trackEvent({
        name: "round_started",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: nextId,
      });
    }
  }, [content, lastSelectedOption, currentNodeId, nodeMap, path]);

  const handleReflectionOpened = useCallback(() => {
    if (!content) return;
    trackEvent({
      name: "faith_decision_reflection_opened",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
    });
  }, [content]);

  const handleRestart = useCallback(() => {
    setGameState("intro");
    setCurrentNodeId(null);
    setPlayPhase("scenario");
    setPath([]);
    setLastSelectedOption(null);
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
      gameTitle={content?.title ?? "Faith Decisions"}
      ageBand={content?.ageBand ?? "13-17"}
      state={gameState}
      progress={progress}
      teacherMode={isTeacherMode}
      onRestart={handleRestart}
      onHome={handleHome}
      onToggleTeacherMode={handleToggleTeacherMode}
    >
      {/* Intro */}
      {gameState === "intro" && content && (
        <FaithDecisionsIntroScreen content={content} onStart={handleStart} />
      )}

      {/* Playing */}
      {gameState === "playing" && content && currentNode && (
        <div key={boardKey} className="flex w-full flex-col items-center gap-6">
          {/* Scenario phase */}
          {playPhase === "scenario" && (
            <ScenarioNodeCard
              node={currentNode}
              onSelectOption={handleSelectOption}
              teacherMode={isTeacherMode}
            />
          )}

          {/* Consequence phase */}
          {playPhase === "consequence" && lastSelectedOption && (
            <ConsequencePanel
              option={lastSelectedOption}
              node={currentNode}
              isEnding={currentNode.isEnding ?? !lastSelectedOption.nextNodeId}
              onContinue={handleContinue}
            />
          )}

          {/* Live region for screen readers */}
          <div aria-live="polite" className="sr-only">
            Scenario {path.length} of approximately {content.nodes.length}.
            Currently on: {currentNode.title}.
          </div>

          {/* Teacher panel during play */}
          {isTeacherMode && (
            <div className="mt-4">
              <FaithDecisionsTeacherPanel
                content={content}
                currentNodeId={currentNodeId ?? undefined}
                visitedNodeIds={visitedNodeIds}
              />
            </div>
          )}
        </div>
      )}

      {/* Completed */}
      {gameState === "completed" && content && (
        <>
          <PathSummaryScreen
            content={content}
            path={path}
            onRestart={handleRestart}
            onHome={handleHome}
            teacherMode={isTeacherMode}
            onReflectionOpened={handleReflectionOpened}
          />
          {isTeacherMode && (
            <div className="mt-6">
              <FaithDecisionsTeacherPanel
                content={content}
                visitedNodeIds={visitedNodeIds}
              />
            </div>
          )}
        </>
      )}
    </GameShell>
  );
}
