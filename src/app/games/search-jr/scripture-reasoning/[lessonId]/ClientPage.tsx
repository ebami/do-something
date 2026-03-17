"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import GameShell from "@/components/game-shell/GameShell";
import ScriptureReasoningIntroScreen from "@/components/scripture-reasoning/ScriptureReasoningIntroScreen";
import ReasoningPrompt from "@/components/scripture-reasoning/ReasoningPrompt";
import VerseCardGrid from "@/components/scripture-reasoning/VerseCardGrid";
import SelectedVerseTray from "@/components/scripture-reasoning/SelectedVerseTray";
import SentenceStarterBuilder from "@/components/scripture-reasoning/SentenceStarterBuilder";
import ModelAnswerPanel from "@/components/scripture-reasoning/ModelAnswerPanel";
import MasterySummaryScreen from "@/components/scripture-reasoning/MasterySummaryScreen";
import ScriptureReasoningTeacherPanel from "@/components/scripture-reasoning/ScriptureReasoningTeacherPanel";
import type { RoundResult } from "@/components/scripture-reasoning/MasterySummaryScreen";

import { loadScriptureReasoningContent } from "@/lib/content";
import { trackEvent } from "@/lib/analytics";
import { computeReasoningRoundScore, computeReasoningTotalScore } from "@/lib/scoring";
import {
  loadProgress,
  saveProgress,
  getTeacherMode,
  setTeacherMode as persistTeacherMode,
} from "@/lib/storage";
import type {
  GameState,
  ScriptureReasoningContent,
  ScriptureReasoningRound,
} from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Scripture Reasoning – Game Page                                     */
/* ------------------------------------------------------------------ */

type PlayPhase = "selecting" | "building" | "review";
type GameMode = "practice" | "challenge";

export default function ScriptureReasoningPage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const lessonId = params.lessonId;

  /* ---- State ---- */
  const [gameState, setGameState] = useState<GameState>("loading");
  const [content, setContent] = useState<ScriptureReasoningContent | null>(null);
  const [isTeacherMode, setIsTeacherMode] = useState(() => {
    if (globalThis.window === undefined) return false;
    return getTeacherMode();
  });

  const [gameMode, setGameMode] = useState<GameMode>("practice");
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [playPhase, setPlayPhase] = useState<PlayPhase>("selecting");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [anchorCardId, setAnchorCardId] = useState<string | null>(null);
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [currentRoundScore, setCurrentRoundScore] = useState(0);
  const [hintUses, setHintUses] = useState(0);
  const [boardKey, setBoardKey] = useState(0);

  /* ---- Derived ---- */
  const rounds = useMemo(() => {
    if (!content) return [] as ScriptureReasoningRound[];
    return content.rounds as ScriptureReasoningRound[];
  }, [content]);

  const currentRound = useMemo(
    () => rounds[currentRoundIndex] ?? null,
    [rounds, currentRoundIndex]
  );

  const selectedCards = useMemo(() => {
    if (!currentRound) return [];
    return currentRound.verseCards.filter((c) => selectedIds.has(c.id));
  }, [currentRound, selectedIds]);

  const completedRoundIds = useMemo(
    () => roundResults.map((r) => r.roundId),
    [roundResults]
  );

  const progress = useMemo(() => {
    if (rounds.length === 0) return 0;
    const roundProgress = roundResults.length / rounds.length;
    let phaseBonus = 0;
    if (gameState === "playing") {
      if (playPhase === "building") phaseBonus = 0.3 / rounds.length;
      else if (playPhase === "review") phaseBonus = 0.7 / rounds.length;
    }
    return Math.min(100, Math.round((roundProgress + phaseBonus) * 100));
  }, [roundResults, rounds, gameState, playPhase]);

  const pointsPerRound = useMemo(() => {
    if (rounds.length === 0) return 0;
    const maxScore = content?.scoring?.maxScore ?? 100;
    return Math.round(maxScore / rounds.length);
  }, [rounds, content]);

  /* ---- Load content ---- */
  useEffect(() => {
    let cancelled = false;
    loadScriptureReasoningContent(lessonId)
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
    (mode: GameMode) => {
      if (!content) return;
      setGameMode(mode);
      setGameState("playing");
      setCurrentRoundIndex(0);
      setPlayPhase("selecting");
      setSelectedIds(new Set());
      setAnchorCardId(null);
      setRoundResults([]);
      setCurrentRoundScore(0);
      setHintUses(0);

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
        metadata: { mode },
      });
      trackEvent({
        name: "scripture_reasoning_round_started",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: (content.rounds as ScriptureReasoningRound[])[0]?.id,
      });
      trackEvent({
        name: "round_started",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: (content.rounds as ScriptureReasoningRound[])[0]?.id,
      });
    },
    [content]
  );

  const handleToggleCard = useCallback(
    (cardId: string) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(cardId)) {
          next.delete(cardId);
          if (anchorCardId === cardId) setAnchorCardId(null);
        } else {
          next.add(cardId);
        }
        return next;
      });
    },
    [anchorCardId]
  );

  const handleSetAnchor = useCallback((cardId: string) => {
    setAnchorCardId(cardId);
  }, []);

  const handleRemoveCard = useCallback(
    (cardId: string) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(cardId);
        return next;
      });
      if (anchorCardId === cardId) setAnchorCardId(null);
    },
    [anchorCardId]
  );

  const handleSubmitSelection = useCallback(() => {
    if (!currentRound || selectedIds.size === 0) return;
    setPlayPhase("building");

    if (content) {
      trackEvent({
        name: "scripture_reasoning_selection_submitted",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: currentRound.id,
        metadata: {
          selectedCount: selectedIds.size,
          correctCount: currentRound.verseCards.filter(
            (c) => c.isCorrect && selectedIds.has(c.id)
          ).length,
        },
      });
    }
  }, [currentRound, selectedIds, content]);

  const handleExplanationComplete = useCallback(
    (chips: Record<number, string>) => {
      if (!currentRound || !content) return;

      const correctSelected = currentRound.verseCards.filter(
        (c) => c.isCorrect && selectedIds.has(c.id)
      ).length;
      const totalCorrect = currentRound.verseCards.filter(
        (c) => c.isCorrect
      ).length;
      const totalSelected = selectedIds.size;

      // Check if anchor is a correct card
      const anchorCard = currentRound.verseCards.find(
        (c) => c.id === anchorCardId
      );
      const bestAnchorCorrect = anchorCard?.isCorrect ?? false;

      const startersUsed = Object.keys(chips).filter(
        (k) => chips[Number(k)]?.trim()
      ).length;
      const totalStarters = currentRound.sentenceStarters.length;

      const score = computeReasoningRoundScore(
        {
          correctSelected,
          totalCorrect,
          totalSelected,
          bestAnchorCorrect,
          startersUsed,
          totalStarters,
          pointsPerRound,
        },
        0
      );

      setCurrentRoundScore(score);

      const distractorsSelected = currentRound.verseCards.filter(
        (c) => !c.isCorrect && selectedIds.has(c.id)
      ).length;

      const result: RoundResult = {
        roundId: currentRound.id,
        correctSelected,
        totalCorrect,
        distractorsSelected,
        startersUsed,
        totalStarters,
        score,
        pointsPerRound,
      };

      setRoundResults((prev) => [...prev, result]);
      setPlayPhase("review");

      trackEvent({
        name: "round_completed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: currentRound.id,
        metadata: { score, correctSelected, totalCorrect },
      });

      // Save progress
      const prev = loadProgress(content.id);
      const allResults = [...roundResults, result];
      saveProgress({
        contentId: content.id,
        startedAt: prev?.startedAt ?? new Date().toISOString(),
        percentComplete: Math.min(
          99,
          Math.round((allResults.length / rounds.length) * 100)
        ),
        attempts: prev?.attempts ?? 1,
        hintUses,
      });
    },
    [
      currentRound,
      content,
      selectedIds,
      anchorCardId,
      pointsPerRound,
      roundResults,
      rounds,
      hintUses,
    ]
  );

  const handleContinue = useCallback(() => {
    if (!content) return;
    const nextIdx = currentRoundIndex + 1;
    const isLast = nextIdx >= rounds.length;

    if (isLast) {
      setGameState("completed");

      const maxScore = content.scoring?.maxScore ?? 100;
      const allScores = [...roundResults.map((r) => r.score)];
      const finalScore = computeReasoningTotalScore(allScores, maxScore);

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
          mode: gameMode,
        },
      });
    } else {
      setCurrentRoundIndex(nextIdx);
      setPlayPhase("selecting");
      setSelectedIds(new Set());
      setAnchorCardId(null);
      setCurrentRoundScore(0);

      trackEvent({
        name: "scripture_reasoning_round_started",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: rounds[nextIdx]?.id,
      });
      trackEvent({
        name: "round_started",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: rounds[nextIdx]?.id,
      });
    }
  }, [content, currentRoundIndex, rounds, roundResults, hintUses, gameMode]);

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

    // In practice mode, reveal model answer immediately
    if (gameMode === "practice") {
      trackEvent({
        name: "scripture_reasoning_model_answer_viewed",
        contentId: content.id,
        gameType: content.gameType,
        ageBand: content.ageBand,
        roundId: currentRound.id,
      });
    }
  }, [currentRound, content, gameMode]);

  const handleRestart = useCallback(() => {
    setGameState("intro");
    setCurrentRoundIndex(0);
    setPlayPhase("selecting");
    setSelectedIds(new Set());
    setAnchorCardId(null);
    setRoundResults([]);
    setCurrentRoundScore(0);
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
      gameTitle={content?.title ?? "Scripture Reasoning"}
      ageBand={content?.ageBand ?? "13-17"}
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
        <ScriptureReasoningIntroScreen
          content={content}
          onStartPractice={() => startGame("practice")}
          onStartChallenge={() => startGame("challenge")}
        />
      )}

      {/* Playing */}
      {gameState === "playing" && content && currentRound && (
        <div key={boardKey} className="flex w-full flex-col items-center gap-6">
          <ReasoningPrompt
            round={currentRound}
            roundIndex={currentRoundIndex}
            totalRounds={rounds.length}
          />

          {/* Phase: Selecting verse cards */}
          {playPhase === "selecting" && (
            <>
              <VerseCardGrid
                cards={currentRound.verseCards}
                selectedIds={selectedIds}
                onToggle={handleToggleCard}
                teacherMode={isTeacherMode}
                showResults={gameMode === "practice" && hintUses > 0}
              />

              <SelectedVerseTray
                selectedCards={selectedCards}
                anchorCardId={anchorCardId}
                onSetAnchor={handleSetAnchor}
                onRemove={handleRemoveCard}
              />

              <button
                type="button"
                onClick={handleSubmitSelection}
                disabled={selectedIds.size < currentRound.minCorrectSelections}
                className={`min-h-[44px] rounded-xl px-8 py-3 text-lg font-bold shadow-md transition focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                  selectedIds.size >= currentRound.minCorrectSelections
                    ? "bg-teal-600 text-white hover:bg-teal-700"
                    : "cursor-not-allowed bg-gray-300 text-gray-500"
                }`}
              >
                Lock In Selections →
              </button>
            </>
          )}

          {/* Phase: Building explanation */}
          {playPhase === "building" && (
            <>
              <VerseCardGrid
                cards={currentRound.verseCards}
                selectedIds={selectedIds}
                onToggle={() => {}}
                disabled
                teacherMode={isTeacherMode}
                showResults={gameMode === "practice"}
              />
              <SentenceStarterBuilder
                starters={currentRound.sentenceStarters}
                onComplete={handleExplanationComplete}
              />
            </>
          )}

          {/* Phase: Review model answer */}
          {playPhase === "review" && (
            <ModelAnswerPanel
              round={currentRound}
              selectedIds={selectedIds}
              roundScore={currentRoundScore}
              pointsPerRound={pointsPerRound}
              onContinue={handleContinue}
              isLastRound={currentRoundIndex >= rounds.length - 1}
              teacherMode={isTeacherMode}
            />
          )}

          {/* Accessibility live region */}
          <div aria-live="polite" className="sr-only">
            Round {currentRoundIndex + 1} of {rounds.length}. Phase:{" "}
            {playPhase}. {selectedIds.size} cards selected.
          </div>

          {/* Teacher panel */}
          {isTeacherMode && (
            <div className="mt-4">
              <ScriptureReasoningTeacherPanel
                content={content}
                currentRoundIndex={currentRoundIndex}
                completedRoundIds={completedRoundIds}
              />
            </div>
          )}
        </div>
      )}

      {/* Completed */}
      {gameState === "completed" && content && (
        <>
          <MasterySummaryScreen
            content={content}
            roundResults={roundResults}
            hintUses={hintUses}
            onRestart={handleRestart}
            onHome={handleHome}
            teacherMode={isTeacherMode}
          />
          {isTeacherMode && (
            <div className="mt-6">
              <ScriptureReasoningTeacherPanel
                content={content}
                completedRoundIds={completedRoundIds}
              />
            </div>
          )}
        </>
      )}
    </GameShell>
  );
}
