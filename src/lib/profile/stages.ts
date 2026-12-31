// The six stages of the progression: the answers of question 1 (« Progression »), and the
// six files of the pack, each with a loot level of its own (specs.md, The pack of filters).
//
// A loot level is never tied to the level of the character: NeverSink's file follows the level
// of the area by itself, so a stage only says which loot level its filter has.
//
// Two words, one a layer: a « severity » names a file of NeverSink (`Severity`, `baseFileOf`); a
// « loot level » is what the player sets with the slider (`LootLevel`, `lootLevelOf`,
// `PackFile.level`, `Profile.lootShift`), and starts from one of his files (`severityFor`).
import { shiftLevel, type LootLevel } from "../severity";

/** Where a stage is played: the campaign has areas and flasks of its own, the maps waystones. */
export type Place = "campaign" | "maps";

/**
 * The notches the slider of question 8 has on each side of its middle, the suggestion (specs.md,
 * The pack of filters): the first acts go up to Strict, the last maps down to Semi-Strict.
 */
export const MAX_SHIFT = 3;

/**
 * The stages in the order the player goes through them, each with the loot level suggested for
 * it. No two stages suggest the same level, none of the campaign suggests Very Strict or above
 * (NeverSink's README), and neither Uber Plus Strict nor Pinnacle Strict is ever suggested: the
 * tests hold the three.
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
  readonly suggested: LootLevel;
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

/** Where a stage is played. */
export function placeOf(id: StageId): Place {
  return stageOf(id).place;
}

/**
 * The loot level of the file of a stage, for a player who moved the slider by `shift` notches
 * (0: the suggestion). The same shift moves every file of the pack.
 */
export function lootLevelOf(id: StageId, shift: number): LootLevel {
  return shiftLevel(stageOf(id).suggested, shift);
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

/** A file of the pack: its stage, its loot level, its name. */
export interface PackFile {
  readonly stage: StageId;
  readonly level: LootLevel;
  readonly fileName: string;
}

/**
 * The six files of the pack for a shift of the slider, in the order of the stages. The pack
 * always holds the six under the same names: at the ends of the slider, the files stopped by
 * the softest or the strictest level share it.
 */
export function packOf(shift: number): readonly PackFile[] {
  return STAGES.map(({ id }) => ({
    stage: id,
    level: lootLevelOf(id, shift),
    fileName: fileNameOf(id),
  }));
}
