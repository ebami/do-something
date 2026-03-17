/* ------------------------------------------------------------------ */
/*  Verse-builder scoring logic                                        */
/* ------------------------------------------------------------------ */

/**
 * Calculate stars earned based on hints used.
 *
 * - 3 stars: no hints
 * - 2 stars: 1–2 hints
 * - 1 star : 3+ hints
 */
export function computeStars(hintUses: number): 1 | 2 | 3 {
  if (hintUses === 0) return 3;
  if (hintUses <= 2) return 2;
  return 1;
}

/* ------------------------------------------------------------------ */
/*  Right Choice Maze scoring logic                                    */
/* ------------------------------------------------------------------ */

/**
 * Calculate stars for the Right Choice Maze.
 *
 * - Star 1: completion (always awarded once goal is reached)
 * - Star 2: no teacher reveals used
 * - Star 3: no wrong retries
 */
export function computeMazeStars(
  mistakesCount: number,
  teacherReveals: number
): 1 | 2 | 3 {
  if (mistakesCount === 0 && teacherReveals === 0) return 3;
  if (teacherReveals === 0) return 2;
  return 1;
}

/* ------------------------------------------------------------------ */
/*  Missionary Quest scoring logic                                     */
/* ------------------------------------------------------------------ */

/**
 * Calculate points for the Missionary Quest.
 *
 * Points are earned per completed mission, with a penalty per hint use.
 */
export function computeMissionaryScore(
  completedCount: number,
  totalCount: number,
  hintUses: number,
  maxScore: number,
  hintPenalty: number
): number {
  if (totalCount === 0) return 0;
  const pointsPerMission = maxScore / totalCount;
  const base = Math.round(completedCount * pointsPerMission);
  return Math.max(0, base - hintUses * hintPenalty);
}

/**
 * Calculate stars for the Missionary Quest.
 *
 * - 3 stars: all missions completed with no hints
 * - 2 stars: all missions completed with 1–2 hints
 * - 1 star:  partial completion or 3+ hints
 */
export function computeMissionaryStars(
  completedCount: number,
  totalCount: number,
  hintUses: number
): 1 | 2 | 3 {
  if (completedCount >= totalCount && hintUses === 0) return 3;
  if (completedCount >= totalCount && hintUses <= 2) return 2;
  return 1;
}

/* ------------------------------------------------------------------ */
/*  Faith Decisions scoring logic                                      */
/* ------------------------------------------------------------------ */

/**
 * Calculate the cumulative score for a Faith Decisions game.
 *
 * The score is the sum of `scoreDelta` values from each chosen option,
 * clamped to [0, maxScore].
 */
export function computeFaithDecisionsScore(
  scoreDeltas: number[],
  maxScore: number
): number {
  const total = scoreDeltas.reduce((sum, d) => sum + d, 0);
  return Math.max(0, Math.min(maxScore, total));
}

/**
 * Produce a qualitative mastery label for Faith Decisions.
 *
 * - "exemplary"  ≥ 80 % of max score
 * - "growing"    ≥ 50 %
 * - "beginning"  < 50 %
 */
export function computeFaithDecisionsMastery(
  score: number,
  maxScore: number
): "exemplary" | "growing" | "beginning" {
  if (maxScore <= 0) return "beginning";
  const pct = score / maxScore;
  if (pct >= 0.8) return "exemplary";
  if (pct >= 0.5) return "growing";
  return "beginning";
}

/* ------------------------------------------------------------------ */
/*  Scripture Reasoning scoring logic                                   */
/* ------------------------------------------------------------------ */

/** Input for scoring a single reasoning round. */
export type ReasoningRoundInput = {
  correctSelected: number;
  totalCorrect: number;
  totalSelected: number;
  bestAnchorCorrect: boolean;
  startersUsed: number;
  totalStarters: number;
  pointsPerRound: number;
};

/**
 * Score a single reasoning round.
 *
 * Breakdown (per-round, out of `pointsPerRound`):
 * - 40 % verse relevance  (correct selections)
 * - 20 % ordering / best-anchor selection
 * - 40 % explanation completeness (sentence starters used)
 *
 * Returns a raw score in [0, pointsPerRound].
 */
export function computeReasoningRoundScore(
  input: ReasoningRoundInput,
  hintPenalty: number = 0
): number {
  const {
    correctSelected, totalCorrect, totalSelected,
    bestAnchorCorrect, startersUsed, totalStarters, pointsPerRound,
  } = input;

  if (totalCorrect === 0 || totalStarters === 0) return 0;

  // Verse relevance: proportion of correct cards selected minus penalty for incorrect picks
  const precision = totalSelected > 0 ? correctSelected / totalSelected : 0;
  const recall = correctSelected / totalCorrect;
  const relevanceScore = Math.min(1, precision * recall) * 0.4;

  // Ordering / anchor selection
  const orderingScore = bestAnchorCorrect ? 0.2 : 0;

  // Explanation completeness
  const explanationScore = Math.min(1, startersUsed / totalStarters) * 0.4;

  const raw = (relevanceScore + orderingScore + explanationScore) * pointsPerRound;
  return Math.max(0, Math.round(raw - hintPenalty));
}

/**
 * Calculate overall mastery score across all reasoning rounds.
 */
export function computeReasoningTotalScore(
  roundScores: number[],
  maxScore: number
): number {
  const total = roundScores.reduce((sum, s) => sum + s, 0);
  return Math.min(maxScore, Math.max(0, total));
}

/**
 * Produce a mastery label for Scripture Reasoning.
 * Uses stricter thresholds than Faith Decisions: 85 % exemplary, 60 % growing.
 */
export function computeReasoningMastery(
  score: number,
  maxScore: number
): "exemplary" | "growing" | "beginning" {
  if (maxScore <= 0) return "beginning";
  const pct = score / maxScore;
  if (pct >= 0.85) return "exemplary";
  if (pct >= 0.6) return "growing";
  return "beginning";
}
