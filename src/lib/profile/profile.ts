// The answers of the player to the questionnaire (specs.md, The questionnaire): a plain object,
// serialisable to JSON, which the site keeps in the browser between two visits and a link may
// carry later.
//
// The suggested answers add no rule that hides an item: what the profile hides is always
// something the player asked for.
import { readItems, type PastedItem } from "../items/list";
import { notchesBetween, type LootLevel } from "../severity";
import { THEME_IDS, type Theme, type ThemeId } from "../themes/theme";
import { DEFAULT_THEME, THEMES } from "../themes/themes";
import {
  levelsFromScrolls,
  readLevels,
  type CurrencyLevels,
} from "./currencies";
import {
  DEFAULT_STAGE,
  lootLevelOf,
  MAX_SHIFT,
  STAGES,
  type StageId,
} from "./stages";

/** The 10 classes of question 2: the 8 of the early access, then the 2 that came with the 1.0. */
export const CLASSES = [
  "warrior",
  "ranger",
  "witch",
  "sorceress",
  "mercenary",
  "monk",
  "huntress",
  "druid",
  "shadow",
  "duelist",
] as const;
export type CharacterClass = (typeof CLASSES)[number];

/** The weapons of question 3 held in the main hand. */
export const MAIN_HAND_WEAPONS = [
  "crossbow",
  "bow",
  "spear",
  "quarterstaff",
  "one-hand-mace",
  "two-hand-mace",
  "one-hand-sword",
  "two-hand-sword",
  "dagger",
  "sceptre",
  "wand",
  "staff",
  "talisman",
  "trap",
] as const;

/** The weapons of question 3 held in the off hand. */
export const OFF_HAND_WEAPONS = [
  "shield",
  "buckler",
  "quiver",
  "focus",
] as const;

export const WEAPONS = [...MAIN_HAND_WEAPONS, ...OFF_HAND_WEAPONS] as const;
export type Weapon = (typeof WEAPONS)[number];

/** The six families of armour bases of question 4. */
export const DEFENCES = [
  "armour",
  "evasion",
  "energy-shield",
  "armour-evasion",
  "armour-energy-shield",
  "evasion-energy-shield",
] as const;
export type Defence = (typeof DEFENCES)[number];

/** The answers of question 5. */
export const ECONOMIES = ["trade", "ssf"] as const;
export type Economy = (typeof ECONOMIES)[number];

export interface Profile {
  /** Question 1: where the player plays, one of the six stages of the pack. */
  readonly stage: StageId;
  /** Question 2, in the order of `CLASSES`, each one once. */
  readonly classes: readonly CharacterClass[];
  /** Question 3, in the order of `WEAPONS`, each one once. */
  readonly weapons: readonly Weapon[];
  /** Question 4, in the order of `DEFENCES`, each one once. */
  readonly defences: readonly Defence[];
  /** Question 5. */
  readonly economy: Economy;
  /**
   * Question 6, as the player answered it. In SSF the question is turned off and the bases
   * stay shown whatever it holds: read `showsCraftBases`, not this answer.
   */
  readonly craft: boolean;
  /**
   * Question 7: the lines the player touched, whose level holds in the six filters. The others
   * follow the loot level of each filter: read `levelOf` (currencies.ts), not this answer.
   */
  readonly currencies: CurrencyLevels;
  /**
   * Question 8: the notches the player moved the slider by, from the suggestion (0) towards
   * « Less loot » when positive; a whole number within `MAX_SHIFT` on each side. It moves every
   * file of the pack (stages.ts), and stays when the player changes their stage.
   */
  readonly lootShift: number;
  /** Question 9: the name of the theme, which `themeOf` gives. */
  readonly theme: ThemeId;
  /**
   * Your items, the optional group after the questions (specs.md, Your items): the items the
   * player pasted, in the order they were added, at most `MAX_ITEMS`, each one once.
   */
  readonly items: readonly PastedItem[];
}

/**
 * The suggested answers: the profile of a visitor who hasn't answered yet. Frozen, with its
 * lists: what holds a profile and changes it must not change the suggestions with it.
 */
export const DEFAULT_PROFILE: Profile = Object.freeze({
  stage: DEFAULT_STAGE,
  classes: Object.freeze([]),
  weapons: Object.freeze([]),
  defences: Object.freeze([]),
  economy: "trade",
  craft: true,
  currencies: Object.freeze({}),
  lootShift: 0,
  theme: DEFAULT_THEME.id,
  items: Object.freeze([]),
});

/**
 * Whether the bases worth crafting on stay shown: when the player crafts, and always in SSF,
 * where everything they use comes from their own drops (specs.md, Trade or SSF). Hidden for a
 * « No » in trade alone: an answer the questionnaire doesn't have hides nothing.
 */
export function showsCraftBases(profile: Profile): boolean {
  return profile.economy !== "trade" || profile.craft !== false;
}

/**
 * Whether the rares of the build stay shown in the maps where a loot level hides their tier: in
 * SSF (specs.md, Trade or SSF), but in Pinnacle Strict, which shows them at tier 5 alone
 * (rules/pinnacle.ts). The file, the card and the preview read it here.
 */
export function showsEveryBuildRare(
  profile: Profile,
  level: LootLevel,
): boolean {
  return profile.economy === "ssf" && level !== "pinnacle-strict";
}

/**
 * The answers of a question with several, once one of them is ticked or unticked: each one once,
 * in the order of the questionnaire (`answers`), as a profile holds them.
 */
export function withAnswer<Answer extends string>(
  answers: readonly Answer[],
  now: readonly Answer[],
  answer: Answer,
  ticked: boolean,
): Answer[] {
  return answers.filter((one) => (one === answer ? ticked : now.includes(one)));
}

/**
 * What the card of the loot level adds in SSF (specs.md, The loot levels): what an answer keeps
 * shown though the level of the card says it hides it. The shards, from Semi-Strict, the first
 * level that hides them; with them the rares of the build, once a weapon or a family is ticked,
 * where the level lets SSF show them (`showsEveryBuildRare`). Nothing in trade, nor at a softer
 * level.
 */
export function keptInSsf(
  profile: Profile,
): "shards" | "shards-and-rares" | null {
  const level = lootLevelOf(profile.stage, profile.lootShift);
  if (profile.economy !== "ssf" || notchesBetween("semi-strict", level) < 0)
    return null;
  const hasBuild = profile.weapons.length + profile.defences.length > 0;
  return hasBuild && showsEveryBuildRare(profile, level)
    ? "shards-and-rares"
    : "shards";
}

/**
 * A profile from a value read back from JSON, whatever it holds: each answer that is still one
 * of the questionnaire is kept, every other takes its suggestion, and what the questionnaire
 * no longer asks is dropped (specs.md, Main action). It never throws: the value comes from the
 * storage of a browser, which an older version of the site or anything else may have written.
 * The profile and its lists are new ones, which the caller may change.
 */
export function readProfile(value: unknown): Profile {
  const stored = isRecord(value) ? value : {};
  return {
    stage: oneOf(stageIds(), stored.stage) ?? DEFAULT_PROFILE.stage,
    classes: someOf(CLASSES, stored.classes) ?? [...DEFAULT_PROFILE.classes],
    weapons: someOf(WEAPONS, stored.weapons) ?? [...DEFAULT_PROFILE.weapons],
    defences: someOf(DEFENCES, stored.defences) ?? [
      ...DEFAULT_PROFILE.defences,
    ],
    economy: oneOf(ECONOMIES, stored.economy) ?? DEFAULT_PROFILE.economy,
    craft:
      typeof stored.craft === "boolean" ? stored.craft : DEFAULT_PROFILE.craft,
    // `scrolls` held this answer until version 1.0.0; a profile saved since has no such field.
    currencies: isRecord(stored.currencies)
      ? readLevels(stored.currencies)
      : levelsFromScrolls(stored.scrolls),
    lootShift: shiftIn(stored.lootShift) ?? DEFAULT_PROFILE.lootShift,
    theme: oneOf(THEME_IDS, stored.theme) ?? DEFAULT_PROFILE.theme,
    items: readItems(stored.items),
  };
}

/**
 * A profile from the text the site stored, or from nothing (`null`: no visit yet). A text that
 * isn't JSON gives the suggested answers.
 */
export function parseProfile(text: string | null): Profile {
  if (text === null) return readProfile(undefined);
  try {
    return readProfile(JSON.parse(text));
  } catch {
    return readProfile(undefined);
  }
}

/**
 * The theme of a profile, the one the preview draws and the file is written in. The suggested one
 * for a name no theme has, which `readProfile` never gives.
 */
export function themeOf(profile: Pick<Profile, "theme">): Theme {
  return THEMES.find(({ id }) => id === profile.theme) ?? DEFAULT_THEME;
}

function stageIds(): readonly StageId[] {
  return STAGES.map((stage) => stage.id);
}

/** What may hold answers: a list is one too, and holds none under their names. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * The notches of the slider, when `value` is a whole number. One beyond the slider is brought back
 * to its end: until version 1.0.0 it went to six notches, and the taste it says stays true.
 */
function shiftIn(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isInteger(value)) return undefined;
  // `+ 0`: JSON reads `-0`, which is no shift at all.
  return Math.min(Math.max(value, -MAX_SHIFT), MAX_SHIFT) + 0;
}

/** `value` when it is one of the answers, nothing otherwise. */
function oneOf<Answer extends string>(
  answers: readonly Answer[],
  value: unknown,
): Answer | undefined {
  return answers.find((answer) => answer === value);
}

/**
 * The answers a stored list holds, each one once and in the order of the questionnaire; nothing
 * when `value` isn't a list. A text that is no longer an answer is left out.
 */
function someOf<Answer extends string>(
  answers: readonly Answer[],
  value: unknown,
): Answer[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return answers.filter((answer) => value.includes(answer));
}
