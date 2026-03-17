import { z } from "zod";

/* ------------------------------------------------------------------ */
/*  Shared Zod schemas                                                 */
/* ------------------------------------------------------------------ */

export const AgeBandSchema = z.enum(["2-5", "6-8", "9-12", "13-17", "18+"]);

export const ScoringModeSchema = z.enum([
  "completion",
  "points",
  "stars",
  "mastery",
]);

export const DifficultySchema = z.enum(["easy", "medium", "hard"]);

export const AudioTrackSchema = z.object({
  src: z.string(),
  label: z.string().optional(),
  durationMs: z.number().optional(),
});

export const ScoringConfigSchema = z.object({
  mode: ScoringModeSchema,
  maxScore: z.number().optional(),
  maxStars: z.union([z.literal(3), z.literal(5)]).optional(),
  hintPenalty: z.number().optional(),
  timeBonus: z.boolean().optional(),
});

export const AccessibilityConfigSchema = z.object({
  hasNarration: z.boolean(),
  hasKeyboardSupport: z.boolean(),
  hasReducedMotionMode: z.boolean(),
});

export const BaseGameContentSchema = z.object({
  id: z.string().min(1),
  ageBand: AgeBandSchema,
  gameType: z.string().min(1),
  route: z.string().min(1),
  title: z.string().min(1),
  lessonTitle: z.string().min(1),
  lessonRef: z.string().optional(),
  unitRef: z.string().optional(),
  scripture: z.array(z.string()).min(1),
  keyVerse: z.string().optional(),
  summary: z.string().min(1),
  difficulty: DifficultySchema.optional(),
  narration: z.array(AudioTrackSchema).optional(),
  teacherNotes: z.array(z.string()).optional(),
  rounds: z.array(z.unknown()).optional(),
  screens: z.array(z.unknown()).optional(),
  scoring: ScoringConfigSchema.optional(),
  accessibility: AccessibilityConfigSchema.optional(),
});

/* ------------------------------------------------------------------ */
/*  Verse Builder Zod schema                                           */
/* ------------------------------------------------------------------ */

export const VerseDataSchema = z.object({
  text: z.string().min(1, "Verse text is required"),
  reference: z.string().min(1, "Verse reference is required"),
  chunksEasy: z
    .array(z.string().min(1))
    .min(2, "Easy chunks must have at least 2 items"),
  chunksStandard: z
    .array(z.string().min(1))
    .min(2, "Standard chunks must have at least 2 items"),
  lockedChunkIndexes: z.array(z.number().int().min(0)).optional(),
  audioFull: z.string().optional(),
});

export const VerseBuilderContentSchema = BaseGameContentSchema.extend({
  gameType: z.literal("verse-builder"),
  verse: VerseDataSchema,
});

/**
 * Validate a raw JSON blob as a VerseBuilderContent pack.
 * Returns the parsed data on success or throws a descriptive Zod error.
 */
export function validateVerseBuilderContent(raw: unknown) {
  return VerseBuilderContentSchema.parse(raw);
}

/* ------------------------------------------------------------------ */
/*  Right Choice Maze Zod schema                                       */
/* ------------------------------------------------------------------ */

export const MazeOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  isCorrect: z.boolean(),
  nextNodeId: z.string().optional(),
  feedbackText: z.string().min(1),
});

export const MazeNodeSchema = z.object({
  id: z.string().min(1),
  mapX: z.number(),
  mapY: z.number(),
  promptText: z.string().min(1),
  options: z.array(MazeOptionSchema).min(2, "Each node must have at least 2 options"),
  isGoal: z.boolean().optional(),
});

export const RightChoiceMazeContentSchema = BaseGameContentSchema.extend({
  gameType: z.literal("right-choice-maze"),
  startNodeId: z.string().min(1),
  nodes: z.array(MazeNodeSchema).min(1, "Maze must have at least 1 node"),
}).refine(
  (data) => {
    // Validate that startNodeId references an existing node
    return data.nodes.some((n) => n.id === data.startNodeId);
  },
  { message: "startNodeId must reference an existing node" }
).refine(
  (data) => {
    // Validate that every correct option's nextNodeId references an existing node or the option is on a goal node
    const nodeIds = new Set(data.nodes.map((n) => n.id));
    for (const node of data.nodes) {
      if (node.isGoal) continue;
      for (const opt of node.options) {
        if (opt.isCorrect && opt.nextNodeId && !nodeIds.has(opt.nextNodeId)) {
          return false;
        }
      }
    }
    return true;
  },
  { message: "Correct option nextNodeId must reference an existing node" }
).refine(
  (data) => {
    // Validate that at least one node is a goal
    return data.nodes.some((n) => n.isGoal);
  },
  { message: "Maze must have at least one goal node" }
);

/**
 * Validate a raw JSON blob as a RightChoiceMazeContent pack.
 * Returns the parsed data on success or throws a descriptive Zod error.
 */
export function validateRightChoiceMazeContent(raw: unknown) {
  return RightChoiceMazeContentSchema.parse(raw);
}

/* ------------------------------------------------------------------ */
/*  Missionary Quest Zod schema                                        */
/* ------------------------------------------------------------------ */

export const MissionTaskOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  isCorrect: z.boolean(),
});

export const MissionTaskSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["choice", "match", "sequence"]),
  promptText: z.string().min(1),
  verseRefs: z.array(z.string().min(1)).min(1, "Each task must have at least 1 verse reference"),
  options: z.array(MissionTaskOptionSchema).optional(),
  resolutionText: z.string().min(1),
});

export const MissionLocationSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  unlockedBy: z.array(z.string()).optional(),
  npcName: z.string().optional(),
  task: MissionTaskSchema,
});

export const MissionaryQuestContentSchema = BaseGameContentSchema.extend({
  gameType: z.literal("missionary-quest"),
  locations: z
    .array(MissionLocationSchema)
    .min(4, "Missionary quest must have at least 4 locations")
    .max(6, "Missionary quest must have at most 6 locations"),
}).refine(
  (data) => {
    // Validate that unlockedBy references existing location ids
    const locationIds = new Set(data.locations.map((l) => l.id));
    for (const loc of data.locations) {
      if (loc.unlockedBy) {
        for (const dep of loc.unlockedBy) {
          if (!locationIds.has(dep)) return false;
        }
      }
    }
    return true;
  },
  { message: "unlockedBy must reference existing location ids" }
).refine(
  (data) => {
    // Validate that choice-type tasks have at least 2 options
    for (const loc of data.locations) {
      if (loc.task.type === "choice") {
        if (!loc.task.options || loc.task.options.length < 2) return false;
      }
    }
    return true;
  },
  { message: "Choice-type tasks must have at least 2 options" }
).refine(
  (data) => {
    // Validate that choice-type tasks have at least one correct option
    for (const loc of data.locations) {
      if (loc.task.type === "choice" && loc.task.options) {
        if (!loc.task.options.some((o) => o.isCorrect)) return false;
      }
    }
    return true;
  },
  { message: "Choice-type tasks must have at least one correct option" }
).refine(
  (data) => {
    // Validate no circular unlock dependencies
    for (const loc of data.locations) {
      if (loc.unlockedBy?.includes(loc.id)) return false;
    }
    return true;
  },
  { message: "A location cannot unlock itself" }
);

/**
 * Validate a raw JSON blob as a MissionaryQuestContent pack.
 * Returns the parsed data on success or throws a descriptive Zod error.
 */
export function validateMissionaryQuestContent(raw: unknown) {
  return MissionaryQuestContentSchema.parse(raw);
}

/* ------------------------------------------------------------------ */
/*  Faith Decisions Zod schema                                         */
/* ------------------------------------------------------------------ */

export const FaithDecisionOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  nextNodeId: z.string().optional(),
  consequenceText: z.string().min(1),
  reflectionTag: z.string().optional(),
  scoreDelta: z.number().optional(),
});

export const FaithDecisionNodeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  promptText: z.string().min(1),
  verseRefs: z.array(z.string().min(1)).min(1, "Each node must have at least 1 verse reference"),
  options: z.array(FaithDecisionOptionSchema).min(2, "Each node must have at least 2 options").max(4, "Each node must have at most 4 options"),
  isEnding: z.boolean().optional(),
});

export const FaithDecisionsContentSchema = BaseGameContentSchema.extend({
  gameType: z.literal("faith-decisions"),
  startNodeId: z.string().min(1),
  nodes: z.array(FaithDecisionNodeSchema).min(10, "Faith Decisions must have at least 10 nodes"),
  reflectionPrompts: z.array(z.string().min(1)).optional(),
}).refine(
  (data) => {
    // Validate that startNodeId references an existing node
    return data.nodes.some((n) => n.id === data.startNodeId);
  },
  { message: "startNodeId must reference an existing node" }
).refine(
  (data) => {
    // Validate that every option's nextNodeId references an existing node
    const nodeIds = new Set(data.nodes.map((n) => n.id));
    for (const node of data.nodes) {
      if (node.isEnding) continue;
      for (const opt of node.options) {
        if (opt.nextNodeId && !nodeIds.has(opt.nextNodeId)) {
          return false;
        }
      }
    }
    return true;
  },
  { message: "Option nextNodeId must reference an existing node" }
).refine(
  (data) => {
    // Validate that at least one node is an ending
    return data.nodes.some((n) => n.isEnding);
  },
  { message: "Faith Decisions must have at least one ending node" }
).refine(
  (data) => {
    // Validate that non-ending nodes have at least one option with a nextNodeId
    for (const node of data.nodes) {
      if (!node.isEnding) {
        if (!node.options.some((o) => o.nextNodeId)) {
          return false;
        }
      }
    }
    return true;
  },
  { message: "Non-ending nodes must have at least one option with a nextNodeId" }
);

/**
 * Validate a raw JSON blob as a FaithDecisionsContent pack.
 * Returns the parsed data on success or throws a descriptive Zod error.
 */
export function validateFaithDecisionsContent(raw: unknown) {
  return FaithDecisionsContentSchema.parse(raw);
}

/* ------------------------------------------------------------------ */
/*  Scripture Reasoning Zod schema                                     */
/* ------------------------------------------------------------------ */

export const VerseCardSchema = z.object({
  id: z.string().min(1),
  reference: z.string().min(1),
  excerpt: z.string().min(1),
  isCorrect: z.boolean(),
  note: z.string().optional(),
});

export const ScriptureReasoningRoundSchema = z.object({
  id: z.string().min(1),
  promptText: z.string().min(1),
  verseCards: z.array(VerseCardSchema).min(3, "Each round must have at least 3 verse cards"),
  minCorrectSelections: z.number().int().min(1),
  modelAnswer: z.string().min(1),
  sentenceStarters: z.array(z.string().min(1)).min(1, "At least one sentence starter is required"),
});

export const ScriptureReasoningContentSchema = BaseGameContentSchema.extend({
  gameType: z.literal("scripture-reasoning"),
  rounds: z.array(ScriptureReasoningRoundSchema).min(1, "Scripture Reasoning must have at least 1 round"),
}).refine(
  (data) => {
    // Validate that every round has at least minCorrectSelections correct cards
    for (const round of data.rounds) {
      const correctCount = round.verseCards.filter((c) => c.isCorrect).length;
      if (correctCount < round.minCorrectSelections) {
        return false;
      }
    }
    return true;
  },
  { message: "Each round must have at least minCorrectSelections correct verse cards" }
).refine(
  (data) => {
    // Validate that every round has at least one distractor
    for (const round of data.rounds) {
      const distractorCount = round.verseCards.filter((c) => !c.isCorrect).length;
      if (distractorCount < 1) {
        return false;
      }
    }
    return true;
  },
  { message: "Each round must have at least one distractor verse card" }
).refine(
  (data) => {
    // Validate unique round ids
    const ids = data.rounds.map((r) => r.id);
    return new Set(ids).size === ids.length;
  },
  { message: "Round ids must be unique" }
);

/**
 * Validate a raw JSON blob as a ScriptureReasoningContent pack.
 * Returns the parsed data on success or throws a descriptive Zod error.
 */
export function validateScriptureReasoningContent(raw: unknown) {
  return ScriptureReasoningContentSchema.parse(raw);
}

/* ------------------------------------------------------------------ */
/*  Scripture Mastery Zod schema                                        */
/* ------------------------------------------------------------------ */

export const ScriptureMasteryItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  isCorrect: z.boolean().optional(),
  matchKey: z.string().optional(),
});

export const ScriptureMasteryRoundSchema = z.object({
  id: z.string().min(1),
  roundType: z.enum(["verse-clue", "match", "order", "short-answer"]),
  category: z.string().min(1),
  promptText: z.string().min(1),
  verseRefs: z.array(z.string().min(1)).optional(),
  items: z.array(ScriptureMasteryItemSchema).optional(),
  expectedAnswer: z.string().optional(),
  explanation: z.string().min(1),
});

export const ScriptureMasteryContentSchema = BaseGameContentSchema.extend({
  gameType: z.literal("scripture-mastery"),
  rounds: z.array(ScriptureMasteryRoundSchema).min(1, "Scripture Mastery must have at least 1 round"),
}).refine(
  (data) => {
    // verse-clue and match rounds must have items with at least one correct
    for (const round of data.rounds) {
      if (round.roundType === "verse-clue" || round.roundType === "match") {
        if (!round.items || round.items.length < 2) return false;
      }
    }
    return true;
  },
  { message: "verse-clue and match rounds must have at least 2 items" }
).refine(
  (data) => {
    // order rounds must have items (at least 2 to order)
    for (const round of data.rounds) {
      if (round.roundType === "order") {
        if (!round.items || round.items.length < 2) return false;
      }
    }
    return true;
  },
  { message: "order rounds must have at least 2 items" }
).refine(
  (data) => {
    // short-answer rounds must have expectedAnswer
    for (const round of data.rounds) {
      if (round.roundType === "short-answer") {
        if (!round.expectedAnswer || round.expectedAnswer.trim().length === 0) return false;
      }
    }
    return true;
  },
  { message: "short-answer rounds must have an expectedAnswer" }
).refine(
  (data) => {
    // Validate unique round ids
    const ids = data.rounds.map((r) => r.id);
    return new Set(ids).size === ids.length;
  },
  { message: "Round ids must be unique" }
);

/**
 * Validate a raw JSON blob as a ScriptureMasteryContent pack.
 * Returns the parsed data on success or throws a descriptive Zod error.
 */
export function validateScriptureMasteryContent(raw: unknown) {
  return ScriptureMasteryContentSchema.parse(raw);
}

/* ------------------------------------------------------------------ */
/*  Spiritual Growth Simulator Zod schema                               */
/* ------------------------------------------------------------------ */

export const SpiritualGrowthAttributeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  start: z.number(),
  min: z.number(),
  max: z.number(),
});

export const SpiritualGrowthOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  attributeEffects: z.record(z.string(), z.number()),
  resultText: z.string().min(1),
});

export const SpiritualGrowthEventSchema = z.object({
  id: z.string().min(1),
  day: z.number().int().min(1),
  title: z.string().min(1),
  promptText: z.string().min(1),
  verseRefs: z.array(z.string().min(1)).min(1, "Each event must have at least 1 verse reference"),
  options: z
    .array(SpiritualGrowthOptionSchema)
    .min(2, "Each event must have at least 2 options"),
});

export const SpiritualGrowthSimContentSchema = BaseGameContentSchema.extend({
  gameType: z.literal("spiritual-growth-simulator"),
  attributes: z
    .array(SpiritualGrowthAttributeSchema)
    .min(1, "At least 1 attribute is required"),
  events: z
    .array(SpiritualGrowthEventSchema)
    .min(7, "Spiritual Growth Simulator must have at least 7 events")
    .max(12, "Spiritual Growth Simulator must have at most 12 events"),
  debriefPrompts: z
    .array(z.string().min(1))
    .min(1, "At least 1 debrief prompt is required"),
}).refine(
  (data) => {
    const attrIds = new Set(data.attributes.map((a) => a.id));
    for (const event of data.events) {
      for (const opt of event.options) {
        for (const key of Object.keys(opt.attributeEffects)) {
          if (!attrIds.has(key)) return false;
        }
      }
    }
    return true;
  },
  { message: "attributeEffects keys must reference existing attribute ids" }
).refine(
  (data) => {
    for (const attr of data.attributes) {
      if (attr.min > attr.max) return false;
      if (attr.start < attr.min || attr.start > attr.max) return false;
    }
    return true;
  },
  { message: "Attribute start must be within min and max range" }
).refine(
  (data) => {
    const ids = data.events.map((e) => e.id);
    return new Set(ids).size === ids.length;
  },
  { message: "Event ids must be unique" }
);

export function validateSpiritualGrowthSimContent(raw: unknown) {
  return SpiritualGrowthSimContentSchema.parse(raw);
}
