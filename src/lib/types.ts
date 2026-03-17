/* ------------------------------------------------------------------ */
/*  Shared types for the Sunday School game platform                   */
/* ------------------------------------------------------------------ */

/** Supported age bands */
export type AgeBand = "2-5" | "6-8" | "9-12" | "13-17" | "18+";

/** Scoring mode */
export type ScoringMode = "completion" | "points" | "stars" | "mastery";

/** Difficulty level */
export type Difficulty = "easy" | "medium" | "hard";

/** Audio track descriptor */
export type AudioTrack = {
  src: string;
  label?: string;
  durationMs?: number;
};

/** Scoring block that lives inside every content pack */
export type ScoringConfig = {
  mode: ScoringMode;
  maxScore?: number;
  maxStars?: 3 | 5;
  hintPenalty?: number;
  timeBonus?: boolean;
};

/** Accessibility flags */
export type AccessibilityConfig = {
  hasNarration: boolean;
  hasKeyboardSupport: boolean;
  hasReducedMotionMode: boolean;
};

/** Base content pack – every game-specific pack extends this. */
export type BaseGameContent = {
  id: string;
  ageBand: AgeBand;
  gameType: string;
  route: string;
  title: string;
  lessonTitle: string;
  lessonRef?: string;
  unitRef?: string;
  scripture: string[];
  keyVerse?: string;
  summary: string;
  difficulty?: Difficulty;
  narration?: AudioTrack[];
  teacherNotes?: string[];
  rounds?: unknown[];
  screens?: unknown[];
  scoring?: ScoringConfig;
  accessibility?: AccessibilityConfig;
};

/* ------------------------------------------------------------------ */
/*  Verse Builder content model                                        */
/* ------------------------------------------------------------------ */

export type VerseData = {
  text: string;
  reference: string;
  chunksEasy: string[];
  chunksStandard: string[];
  lockedChunkIndexes?: number[];
  audioFull?: string;
};

export type VerseBuilderContent = BaseGameContent & {
  gameType: "verse-builder";
  verse: VerseData;
};

/* ------------------------------------------------------------------ */
/*  Right Choice Maze content model                                    */
/* ------------------------------------------------------------------ */

export type MazeOption = {
  id: string;
  label: string;
  isCorrect: boolean;
  nextNodeId?: string;
  feedbackText: string;
};

export type MazeNode = {
  id: string;
  mapX: number;
  mapY: number;
  promptText: string;
  options: MazeOption[];
  isGoal?: boolean;
};

export type RightChoiceMazeContent = BaseGameContent & {
  gameType: "right-choice-maze";
  startNodeId: string;
  nodes: MazeNode[];
};

/* ------------------------------------------------------------------ */
/*  Missionary Quest content model                                     */
/* ------------------------------------------------------------------ */

export type MissionTaskOption = {
  id: string;
  label: string;
  isCorrect: boolean;
};

export type MissionTask = {
  id: string;
  type: "choice" | "match" | "sequence";
  promptText: string;
  verseRefs: string[];
  options?: MissionTaskOption[];
  resolutionText: string;
};

export type MissionLocation = {
  id: string;
  name: string;
  description: string;
  unlockedBy?: string[];
  npcName?: string;
  task: MissionTask;
};

export type MissionaryQuestContent = BaseGameContent & {
  gameType: "missionary-quest";
  locations: MissionLocation[];
};

/* ------------------------------------------------------------------ */
/*  Faith Decisions content model                                      */
/* ------------------------------------------------------------------ */

export type FaithDecisionOption = {
  id: string;
  label: string;
  nextNodeId?: string;
  consequenceText: string;
  reflectionTag?: string;
  scoreDelta?: number;
};

export type FaithDecisionNode = {
  id: string;
  title: string;
  promptText: string;
  verseRefs: string[];
  options: FaithDecisionOption[];
  isEnding?: boolean;
};

export type FaithDecisionsContent = BaseGameContent & {
  gameType: "faith-decisions";
  startNodeId: string;
  nodes: FaithDecisionNode[];
  reflectionPrompts?: string[];
};

/* ------------------------------------------------------------------ */
/*  Scripture Reasoning content model                                   */
/* ------------------------------------------------------------------ */

export type VerseCard = {
  id: string;
  reference: string;
  excerpt: string;
  isCorrect: boolean;
  note?: string;
};

export type ScriptureReasoningRound = {
  id: string;
  promptText: string;
  verseCards: VerseCard[];
  minCorrectSelections: number;
  modelAnswer: string;
  sentenceStarters: string[];
};

export type ScriptureReasoningContent = BaseGameContent & {
  gameType: "scripture-reasoning";
  rounds: ScriptureReasoningRound[];
};

/* ------------------------------------------------------------------ */
/*  Scripture Mastery content model                                     */
/* ------------------------------------------------------------------ */

export type ScriptureMasteryItem = {
  id: string;
  label: string;
  isCorrect?: boolean;
  matchKey?: string;
};

export type ScriptureMasteryRound = {
  id: string;
  roundType: "verse-clue" | "match" | "order" | "short-answer";
  category: string;
  promptText: string;
  verseRefs?: string[];
  items?: ScriptureMasteryItem[];
  expectedAnswer?: string;
  explanation: string;
};

export type ScriptureMasteryContent = BaseGameContent & {
  gameType: "scripture-mastery";
  rounds: ScriptureMasteryRound[];
};

/* ------------------------------------------------------------------ */
/*  Spiritual Growth Simulator content model                            */
/* ------------------------------------------------------------------ */

export type SpiritualGrowthAttribute = {
  id: string;
  label: string;
  start: number;
  min: number;
  max: number;
};

export type SpiritualGrowthOption = {
  id: string;
  label: string;
  attributeEffects: Record<string, number>;
  resultText: string;
};

export type SpiritualGrowthEvent = {
  id: string;
  day: number;
  title: string;
  promptText: string;
  verseRefs: string[];
  options: SpiritualGrowthOption[];
};

export type SpiritualGrowthSimContent = BaseGameContent & {
  gameType: "spiritual-growth-simulator";
  attributes: SpiritualGrowthAttribute[];
  events: SpiritualGrowthEvent[];
  debriefPrompts: string[];
};

/* ------------------------------------------------------------------ */
/*  LocalStorage models                                                */
/* ------------------------------------------------------------------ */

export type GameProgressRecord = {
  contentId: string;
  startedAt: string;
  completedAt?: string;
  percentComplete: number;
  bestScore?: number;
  bestStars?: number;
  attempts: number;
  hintUses: number;
  teacherModeLastUsed?: boolean;
};

/* ------------------------------------------------------------------ */
/*  Analytics                                                          */
/* ------------------------------------------------------------------ */

export type AnalyticsEvent = {
  name: string;
  contentId: string;
  gameType: string;
  ageBand: string;
  roundId?: string;
  timestamp: string;
  metadata?: Record<string, string | number | boolean>;
};

/* ------------------------------------------------------------------ */
/*  Game state machine                                                 */
/* ------------------------------------------------------------------ */

export type GameState =
  | "loading"
  | "content-error"
  | "intro"
  | "playing"
  | "paused"
  | "completed";
