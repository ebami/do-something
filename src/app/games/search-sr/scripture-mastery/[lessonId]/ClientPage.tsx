"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import GameShell from "@/components/game-shell/GameShell";
import ScriptureMasteryIntroScreen from "@/components/scripture-mastery/ScriptureMasteryIntroScreen";
import MasteryRoundRenderer from "@/components/scripture-mastery/MasteryRoundRenderer";
import StudyReport from "@/components/scripture-mastery/StudyReport";
import ScriptureMasteryTeacherPanel from "@/components/scripture-mastery/ScriptureMasteryTeacherPanel";

import { loadScriptureMasteryContent } from "@/lib/content";
import { trackEvent } from "@/lib/analytics";
import {
  computeMasteryRoundScore,
  computeOrderScore,
  computeShortAnswerScore,
  computeScriptureMasteryTotal,
  aggregateCategoryMastery,
} from "@/lib/scoring";
import {
  loadProgress,
  saveProgress,
  getTeacherMode,
  setTeacherMode as persistTeacherMode,
} from "@/lib/storage";
import type {
  GameState,
  ScriptureMasteryContent,
  ScriptureMasteryRound,
} from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Scripture Mastery – Game Page                                       */
/* ------------------------------------------------------------------ */

export type MasteryRoundResult = {
  roundId: string;
  category: string;
  roundType: string;
  score: number;
  pointsPerRound: number;
  correct: boolean;
};

export default function ScriptureMasteryPage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const lessonId = params.lessonId;

  /* ---- State ---- */
  const [gameState, setGameState] = useState<GameState>("loading");
  const [content, setContent] = useState<ScriptureMasteryContent | null>(null);
  const [isTeacherMode, setIsTeacherMode] = useState(() => {
    if (globalThis.window === undefined) return false;
    return getTeacherMode();
  });

  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [roundResults, setRoundResults] = useState<MasteryRoundResult[]>([]);
  const [hintUses, setHintUses] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [currentRoundScore, setCurrentRoundScore] = useState(0);
  const [reviewMissedOnly, setReviewMissedOnly] = useState(false);
  const [boardKey, setBoardKey] = useState(0);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");

  /* ---- Derived ---- */
  const rounds = useMemo(() => {
    if (!content) return [] as ScriptureMasteryRound[];
    return content.rounds as ScriptureMasteryRound[];
  }, [content]);

  const activeRounds = useMemo(() => {
    if (!reviewMissedOnly) return rounds;
    const missedIds = new Set(
      roundResults.filter((r) => !r.correct).map((r) => r.roundId)
    );
    return rounds.filter((r) => missedIds.has(r.id));
  }, [rounds, reviewMissedOnly, roundResults]);

  const currentRound = useMemo(
    () => activeRounds[currentRoundIndex] ?? null,
    [activeRounds, currentRoundIndex]
  );

  const completedRoundIds = useMemo(
    () => roundResults.map((r) => r.roundId),
    [roundResults]
  );

  const progress = useMemo(() => {
    if (activeRounds.length === 0) return 0;
    return Math.min(100, Math.round((currentRoundIndex / activeRounds.length) * 100));
  }, [currentRoundIndex, activeRounds]);

  const pointsPerRound = useMemo(() => {
    if (rounds.length === 0) return 0;
    const maxScore = content?.scoring?.maxScore ?? 150;
    return Math.round(maxScore / rounds.length);
  }, [rounds, content]);

  /* ---- Load content ---- */
  useEffect(() => {
    let cancelled = false;
    loadScriptureMasteryContent(lessonId)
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
  const startGame = useCallback(
    (selectedDifficulty: "easy" | "medium" | "hard") => {
      if (!content) return;
      setDifficulty(selectedDifficulty);
      setGameState("playing");
      setCurrentRoundIndex(0);
      setRoundResults([]);
      setCurrentRoundScore(0);
      setHintUses(0);
      setShowExplanation(false);
      setReviewMissedOnly(false);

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
        metadata: { difficulty: selectedDifficulty },
      });
      trackEvent({
        name: "round_started",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: (content.rounds as ScriptureMasteryRound[])[0]?.id,
      });
    },
    [content]
  );

  const handleRoundSubmit = useCallback(
    (answer: { selectedIds?: string[]; orderedIds?: string[]; textAnswer?: string }) => {
      if (!currentRound || !content) return;
      const hintPenalty = hintUses > 0 ? (content.scoring?.hintPenalty ?? 5) : 0;
      let score = 0;

      if (currentRound.roundType === "verse-clue") {
        const correctItems = currentRound.items?.filter((i) => i.isCorrect) ?? [];
        const selected = answer.selectedIds ?? [];
        const correctCount = selected.filter((id) =>
          correctItems.some((ci) => ci.id === id)
        ).length;
        score = computeMasteryRoundScore(
          "verse-clue",
          correctCount,
          correctItems.length,
          pointsPerRound,
          hintPenalty
        );
      } else if (currentRound.roundType === "match") {
        // For match, selectedIds contains pairs encoded as "itemId:matchKey"
        const items = currentRound.items ?? [];
        const selected = answer.selectedIds ?? [];
        const correctCount = selected.filter((pair) => {
          const [itemId, matchKey] = pair.split(":");
          const item = items.find((i) => i.id === itemId);
          return item?.matchKey === matchKey;
        }).length;
        score = computeMasteryRoundScore(
          "match",
          correctCount,
          items.length,
          pointsPerRound,
          hintPenalty
        );
      } else if (currentRound.roundType === "order") {
        const correctOrder = (currentRound.items ?? []).map((i) => i.id);
        const playerOrder = answer.orderedIds ?? [];
        score = computeOrderScore(playerOrder, correctOrder, pointsPerRound, hintPenalty);
      } else if (currentRound.roundType === "short-answer") {
        const playerText = answer.textAnswer ?? "";
        const expected = currentRound.expectedAnswer ?? "";
        score = computeShortAnswerScore(playerText, expected, pointsPerRound, hintPenalty);
      }

      const isCorrect = score >= pointsPerRound * 0.5;
      setCurrentRoundScore(score);
      setShowExplanation(true);

      const result: MasteryRoundResult = {
        roundId: currentRound.id,
        category: currentRound.category,
        roundType: currentRound.roundType,
        score,
        pointsPerRound,
        correct: isCorrect,
      };

      setRoundResults((prev) => [...prev, result]);

      trackEvent({
        name: "scripture_mastery_round_submitted",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: currentRound.id,
        metadata: { score, correct: isCorrect, category: currentRound.category },
      });
      trackEvent({
        name: "round_completed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: currentRound.id,
        metadata: { score },
      });

      // Save progress
      const prev = loadProgress(content.id);
      const allResults = [...roundResults, result];
      saveProgress({
        contentId: content.id,
        startedAt: prev?.startedAt ?? new Date().toISOString(),
        percentComplete: Math.min(
          99,
          Math.round((allResults.length / activeRounds.length) * 100)
        ),
        attempts: prev?.attempts ?? 1,
        hintUses,
      });
    },
    [currentRound, content, pointsPerRound, hintUses, roundResults, activeRounds]
  );

  const handleContinue = useCallback(() => {
    if (!content) return;
    const nextIdx = currentRoundIndex + 1;
    const isLast = nextIdx >= activeRounds.length;

    if (isLast) {
      setGameState("completed");

      const maxScore = content.scoring?.maxScore ?? 150;
      const allScores = roundResults.map((r) => r.score);
      const finalScore = computeScriptureMasteryTotal(allScores, maxScore);

      const prev = loadProgress(content.id);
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
        metadata: {
          score: finalScore,
          roundsCompleted: roundResults.length,
          difficulty,
        },
      });
    } else {
      setCurrentRoundIndex(nextIdx);
      setShowExplanation(false);
      setCurrentRoundScore(0);

      trackEvent({
        name: "round_started",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: activeRounds[nextIdx]?.id,
      });
    }
  }, [content, currentRoundIndex, activeRounds, roundResults, hintUses, difficulty]);

  const handleHint = useCallback(() => {
    if (!currentRound || !content) return;
    setHintUses((h) => h + 1);
    trackEvent({
      name: "hint_used",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
      roundId: currentRound.id,
    });
  }, [currentRound, content]);

  const handleRetryMissed = useCallback(() => {
    if (!content) return;
    setReviewMissedOnly(true);
    setCurrentRoundIndex(0);
    setShowExplanation(false);
    setCurrentRoundScore(0);
    setGameState("playing");
    setBoardKey((k) => k + 1);

    trackEvent({
      name: "scripture_mastery_retry_missed_started",
      contentId: content.id,
      gameType: content.gameType,
      ageBand: content.ageBand,
    });
  }, [content]);

  const handleRestart = useCallback(() => {
    setGameState("intro");
    setCurrentRoundIndex(0);
    setRoundResults([]);
    setCurrentRoundScore(0);
    setHintUses(0);
    setShowExplanation(false);
    setReviewMissedOnly(false);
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

  /* ---- Category mastery for report ---- */
  const categoryMastery = useMemo(() => {
    return aggregateCategoryMastery(
      roundResults.map((r) => r.category),
      roundResults.map((r) => r.score),
      roundResults.map((r) => r.pointsPerRound)
    );
  }, [roundResults]);

  /* ---- Render ---- */
  return (
    <GameShell
      lessonTitle={content?.lessonTitle ?? "Loading…"}
      gameTitle={content?.title ?? "Scripture Mastery"}
      ageBand={content?.ageBand ?? "18+"}
      state={gameState}
      progress={progress}
      teacherMode={isTeacherMode}
      onRestart={handleRestart}
      onHome={handleHome}
      onToggleTeacherMode={handleToggleTeacherMode}
      onHelp={gameState === "playing" ? handleHint : undefined}
    >
      {/* Intro */}
      {gameState === "intro" && content && (
        <ScriptureMasteryIntroScreen
          content={content}
          onStart={startGame}
        />
      )}

      {/* Playing */}
      {gameState === "playing" && content && currentRound && (
        <div key={boardKey} className="flex w-full flex-col items-center gap-6">
          {/* Round header */}
          <div className="text-center">
            <p className="text-sm font-medium text-indigo-600">
              Round {currentRoundIndex + 1} of {activeRounds.length}
              {reviewMissedOnly && " (Review Missed)"}
            </p>
            <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
              {currentRound.category}
            </span>
          </div>

          <MasteryRoundRenderer
            round={currentRound}
            onSubmit={handleRoundSubmit}
            showExplanation={showExplanation}
            roundScore={currentRoundScore}
            pointsPerRound={pointsPerRound}
            onContinue={handleContinue}
            isLastRound={currentRoundIndex >= activeRounds.length - 1}
            teacherMode={isTeacherMode}
            difficulty={difficulty}
          />

          {/* Accessibility live region */}
          <div aria-live="polite" className="sr-only">
            Round {currentRoundIndex + 1} of {activeRounds.length}.
            Type: {currentRound.roundType}. Category: {currentRound.category}.
          </div>

          {/* Teacher panel */}
          {isTeacherMode && (
            <div className="mt-4">
              <ScriptureMasteryTeacherPanel
                content={content}
                currentRoundIndex={currentRoundIndex}
                completedRoundIds={completedRoundIds}
                roundResults={roundResults}
                categoryMastery={categoryMastery}
              />
            </div>
          )}
        </div>
      )}

      {/* Completed */}
      {gameState === "completed" && content && (
        <>
          <StudyReport
            content={content}
            roundResults={roundResults}
            categoryMastery={categoryMastery}
            hintUses={hintUses}
            onRestart={handleRestart}
            onHome={handleHome}
            onRetryMissed={handleRetryMissed}
            teacherMode={isTeacherMode}
          />
          {isTeacherMode && (
            <div className="mt-6">
              <ScriptureMasteryTeacherPanel
                content={content}
                completedRoundIds={completedRoundIds}
                roundResults={roundResults}
                categoryMastery={categoryMastery}
              />
            </div>
          )}
        </>
      )}
    </GameShell>
  );
}
