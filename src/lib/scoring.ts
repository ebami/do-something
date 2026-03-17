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

/* ------------------------------------------------------------------ */
/*  Scripture Mastery scoring logic                                     */
/* ------------------------------------------------------------------ */

/**
 * Score a single mastery round based on round type.
 *
 * - verse-clue / match: proportion of correct selections
 * - order: 1 if exact order, 0.5 if ≥50% correct positions, else 0
 * - short-answer: keyword-based rubric match
 *
 * Returns a score in [0, pointsPerRound].
 */
export function computeMasteryRoundScore(
  roundType: "verse-clue" | "match" | "order" | "short-answer",
  correctSelections: number,
  totalExpected: number,
  pointsPerRound: number,
  hintPenalty: number = 0
): number {
  if (totalExpected === 0) return 0;
  const ratio = Math.min(1, correctSelections / totalExpected);
  const raw = ratio * pointsPerRound;
  return Math.max(0, Math.round(raw - hintPenalty));
}

/**
 * Score an order round by checking how many items are in the correct position.
 */
export function computeOrderScore(
  playerOrder: string[],
  correctOrder: string[],
  pointsPerRound: number,
  hintPenalty: number = 0
): number {
  if (correctOrder.length === 0) return 0;
  let correctPositions = 0;
  for (let i = 0; i < correctOrder.length; i++) {
    if (playerOrder[i] === correctOrder[i]) correctPositions++;
  }
  const ratio = correctPositions / correctOrder.length;
  const raw = ratio * pointsPerRound;
  return Math.max(0, Math.round(raw - hintPenalty));
}

/**
 * Score a short-answer round by checking keyword matches.
 *
 * Splits the expected answer into keywords and checks how many
 * appear in the player's response (case-insensitive).
 */
export function computeShortAnswerScore(
  playerAnswer: string,
  expectedAnswer: string,
  pointsPerRound: number,
  hintPenalty: number = 0
): number {
  const keywords = expectedAnswer
    .toLowerCase()
    .split(/[,;|]+/)
    .map((k) => k.trim())
    .filter(Boolean);
  if (keywords.length === 0) return 0;
  const lower = playerAnswer.toLowerCase();
  const matches = keywords.filter((kw) => lower.includes(kw)).length;
  const ratio = matches / keywords.length;
  const raw = ratio * pointsPerRound;
  return Math.max(0, Math.round(raw - hintPenalty));
}

/**
 * Calculate overall mastery total across all scripture mastery rounds.
 */
export function computeScriptureMasteryTotal(
  roundScores: number[],
  maxScore: number
): number {
  const total = roundScores.reduce((sum, s) => sum + s, 0);
  return Math.min(maxScore, Math.max(0, total));
}

/**
 * Produce a mastery label for Scripture Mastery.
 *
 * - "exemplary"  ≥ 80 % of max score
 * - "growing"    ≥ 50 %
 * - "beginning"  < 50 %
 */
export function computeScriptureMasteryLabel(
  score: number,
  maxScore: number
): "exemplary" | "growing" | "beginning" {
  if (maxScore <= 0) return "beginning";
  const pct = score / maxScore;
  if (pct >= 0.8) return "exemplary";
  if (pct >= 0.5) return "growing";
  return "beginning";
}

/**
 * Aggregate mastery results by category.
 * Returns a map from category to { earned, possible, percentage }.
 */
export function aggregateCategoryMastery(
  roundCategories: string[],
  roundScores: number[],
  roundMaxScores: number[]
): Record<string, { earned: number; possible: number; percentage: number }> {
  const map: Record<string, { earned: number; possible: number }> = {};
  for (let i = 0; i < roundCategories.length; i++) {
    const cat = roundCategories[i];
    if (!map[cat]) map[cat] = { earned: 0, possible: 0 };
    map[cat].earned += roundScores[i];
    map[cat].possible += roundMaxScores[i];
  }
  const result: Record<string, { earned: number; possible: number; percentage: number }> = {};
  for (const [cat, { earned, possible }] of Object.entries(map)) {
    result[cat] = {
      earned,
      possible,
      percentage: possible > 0 ? Math.round((earned / possible) * 100) : 0,
    };
  }
  return result;
}

/* ------------------------------------------------------------------ */
/*  Spiritual Growth Simulator scoring logic                            */
/* ------------------------------------------------------------------ */

/**
 * Compute the total mastery score for the spiritual growth simulator.
 * Score is based on total positive attribute changes across all events.
 */
export function computeGrowthSimScore(
  attributeSnapshots: Record<string, number>[],
  startValues: Record<string, number>,
  maxScore: number
): number {
  if (attributeSnapshots.length === 0) return 0;
  const final = attributeSnapshots.at(-1)!;
  let totalGrowth = 0;
  let totalRange = 0;
  for (const [key, startVal] of Object.entries(startValues)) {
    const endVal = final[key] ?? startVal;
    totalGrowth += endVal - startVal;
    totalRange += 10; // each attribute has a theoretical +/- range
  }
  if (totalRange === 0) return 0;
  const normalized = (totalGrowth + totalRange) / (2 * totalRange);
  return Math.max(0, Math.min(maxScore, Math.round(normalized * maxScore)));
}

/**
 * Produce a mastery label for the spiritual growth simulator.
 */
export function computeGrowthSimMastery(
  score: number,
  maxScore: number
): "exemplary" | "growing" | "beginning" {
  if (maxScore <= 0) return "beginning";
  const pct = score / maxScore;
  if (pct >= 0.75) return "exemplary";
  if (pct >= 0.45) return "growing";
  return "beginning";
}

/**
 * Interpret an individual attribute value into a qualitative label.
 */
export function interpretAttributeLevel(
  value: number,
  max: number
): "strong" | "steady" | "needs-attention" {
  if (max <= 0) return "needs-attention";
  const pct = value / max;
  if (pct >= 0.7) return "strong";
  if (pct >= 0.4) return "steady";
  return "needs-attention";
}
