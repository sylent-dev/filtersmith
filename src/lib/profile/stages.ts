// The six stages of the progression: the answers of question 1 (« Where you play »), and the
// six files of the pack, each with a loot level of its own (specs.md, The pack of filters).
//
// A loot level is never tied to the level of the character: NeverSink's file follows the level
// of the area by itself, so a stage only says which of his seven files a filter starts from.
//
// Two words, one a layer: a « severity » names a file of NeverSink (`Severity`, `baseFileOf`,
// `PackFile.severity`); a « loot level » is what the player sets with the slider, the severity
// of the file of a stage (`suggestedLootLevel`, `lootLevelOf`, `Profile.lootShift`).
import { notchesBetween, shiftSeverity, type Severity } from "../severity";

/** The first choice of question 1. */
export const PLACES = ["campaign", "maps"] as const;
export type Place = (typeof PLACES)[number];

/**
 * The stages in the order the player goes through them, each with the loot level suggested for
 * it. No two stages suggest the same level, none of the campaign suggests Very Strict or above
 * (NeverSink's README), and Uber Plus Strict is never suggested: the tests hold the three.
 */
const STAGE_LIST = [
  { id: "acts-1-to-3", place: "campaign", suggested: "soft" },
  { id: "acts-4-to-6", place: "campaign", suggested: "regular" },
  { id: "maps-tier-1-to-5", place: "maps", suggested: "semi-strict" },
  { id: "maps-tier-6-to-10", place: "maps", suggested: "strict" },
  { id: "maps-tier-11-to-14", place: "maps", suggested: "very-strict" },
  { id: "maps-tier-15-up", place: "maps", suggested: "uber-strict" },
] as const;

/** The name of a stage in the code, in the answers of the player and in its file name. */
export type StageId = (typeof STAGE_LIST)[number]["id"];

export interface Stage {
  readonly id: StageId;
  readonly place: Place;
  /** The loot level of its file when the player hasn't moved the slider. */
  readonly suggested: Severity;
}

export const STAGES: readonly Stage[] = STAGE_LIST;

/** The stage of a player who hasn't answered: a beginner starts the campaign. */
export const DEFAULT_STAGE: StageId = "acts-1-to-3";

/** The archive the six files are downloaded in. */
export const PACK_ARCHIVE = "filtersmith-filters.zip";

function stageOf(id: StageId): Stage {
  const stage = STAGES.find((candidate) => candidate.id === id);
  // The type holds every id: only a value forced past it gets here.
  if (stage === undefined) throw new RangeError(`No stage is named ${id}.`);
  return stage;
}

/** The stages of a place, in their order: the second choice of question 1. */
export function stagesOf(place: Place): readonly StageId[] {
  return STAGES.filter((stage) => stage.place === place).map(({ id }) => id);
}

/** Where a stage is: the first choice of question 1 that goes with it. */
export function placeOf(id: StageId): Place {
  return stageOf(id).place;
}

/** The loot level suggested for a stage. */
export function suggestedLootLevel(id: StageId): Severity {
  return stageOf(id).suggested;
}

/**
 * The loot level of the file of a stage, for a player who moved the slider by `shift` notches
 * (0: the suggestion). The same shift moves every file of the pack.
 */
export function lootLevelOf(id: StageId, shift: number): Severity {
  return shiftSeverity(stageOf(id).suggested, shift);
}

/**
 * The shift a player asks for when they set the slider to `level` at a stage. From a level an
 * end of the scale held (`sliderOf`), it is the shift of the level they now see: what the end
 * held back is forgotten.
 */
export function shiftTo(id: StageId, level: Severity): number {
  return notchesBetween(stageOf(id).suggested, level);
}

/** What the slider of question 8 shows at a stage (specs.md, Home page, its states). */
export interface Slider {
  /** The loot level the slider stands on: the one of the file of the stage. */
  readonly level: Severity;
  /**
   * Whether the card says « changed by you », with the link back to the suggestion: for any
   * shift, even one an end of the scale holds at the suggestion of the stage, since the other
   * files of the pack are moved.
   */
  readonly changed: boolean;
  /** Whether an end of the scale holds the level: the shift asks for more than it can show. */
  readonly stopped: boolean;
}

export function sliderOf(id: StageId, shift: number): Slider {
  const level = lootLevelOf(id, shift);
  return {
    level,
    changed: shift !== 0,
    stopped: shiftTo(id, level) !== shift,
  };
}

/**
 * The name of the filter of a stage, as the list of the game shows it: small letters, digits and
 * hyphens, with its rank in front so that the list shows the stages in order
 * (`filtersmith-3-maps-tier-1-to-5`).
 */
export function filterNameOf(id: StageId): string {
  const rank = STAGES.indexOf(stageOf(id)) + 1;
  return `filtersmith-${rank}-${id}`;
}

/** The name of the file of a stage (`filtersmith-3-maps-tier-1-to-5.filter`). */
export function fileNameOf(id: StageId): string {
  return `${filterNameOf(id)}.filter`;
}

/** A file of the pack: its stage, the severity of the base it starts from, its name. */
export interface PackFile {
  readonly stage: StageId;
  readonly severity: Severity;
  readonly fileName: string;
}

/**
 * The six files of the pack for a shift of the slider, in the order of the stages. The pack
 * always holds the six under the same names: at the ends of the slider, the files stopped by
 * the softest or the strictest severity share it.
 */
export function packOf(shift: number): readonly PackFile[] {
  return STAGES.map(({ id }) => ({
    stage: id,
    severity: lootLevelOf(id, shift),
    fileName: fileNameOf(id),
  }));
}
