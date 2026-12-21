// The gear of a build, in the words of the filter (specs.md, The rules of the build): the item
// classes of the base each weapon of question 3 stands for, the four pieces of armour, and the
// conditions that tell the six families of armour bases of question 4 apart.
//
// The names are those of NeverSink's base, written exactly: names.ts checks them against the
// file a filter is generated from, and the test of the rules against the 7 files.
import { bare, buildRule } from "../parser/build";
import type { ConditionLine, RuleLine } from "../parser/syntax";
import { readValues, type Value } from "../parser/values";
import {
  DEFENCES,
  WEAPONS,
  type Defence,
  type Weapon,
} from "../profile/profile";

/**
 * The item classes of each weapon. A shield is any of the three kinds of the base, whatever its
 * family of defence: question 4 is about the pieces of armour, not about the off hand.
 */
export const WEAPON_CLASSES: Readonly<Record<Weapon, readonly string[]>> = {
  crossbow: ["Crossbows"],
  bow: ["Bows"],
  spear: ["Spears"],
  quarterstaff: ["Quarterstaves"],
  "one-hand-mace": ["One Hand Maces"],
  "two-hand-mace": ["Two Hand Maces"],
  "one-hand-sword": ["One Hand Swords"],
  "two-hand-sword": ["Two Hand Swords"],
  dagger: ["Daggers"],
  sceptre: ["Sceptres"],
  wand: ["Wands"],
  staff: ["Staves"],
  talisman: ["Talismans"],
  trap: ["Traps"],
  shield: ["Tower Shields", "Targes", "Crest Shields"],
  buckler: ["Bucklers"],
  quiver: ["Quivers"],
  focus: ["Foci"],
};

/** The four pieces of armour a family of question 4 is about. */
export const ARMOUR_CLASSES: readonly string[] = [
  "Body Armours",
  "Boots",
  "Gloves",
  "Helmets",
];

/**
 * A part of the gear, in the names of the file the rules are written on (names.ts): the gear of
 * a build for the rule that highlights, the gear it leaves for the rule that hides.
 */
export interface Gear {
  /** The item classes of the weapons; none: no rule on the weapons. */
  readonly weaponClasses: readonly string[];
  /** The item classes of the pieces of armour. */
  readonly armourClasses: readonly string[];
  /** The families of armour bases; none: no rule on the armour. */
  readonly defences: readonly Defence[];
}

/** The item classes of the weapons, in the order of the questionnaire, each one once. */
export function weaponClassesOf(weapons: readonly Weapon[]): string[] {
  return WEAPONS.filter((weapon) => weapons.includes(weapon)).flatMap(
    (weapon) => WEAPON_CLASSES[weapon],
  );
}

/**
 * The three conditions on the defences of a base, in the order NeverSink writes them: an armour
 * base has one or two of them, and its family is which ones.
 */
const BASE_KEYWORDS = [
  "BaseEnergyShield",
  "BaseEvasion",
  "BaseArmour",
] as const;
type BaseKeyword = (typeof BASE_KEYWORDS)[number];

/** The defences the bases of each family have. */
const BASES_OF: Readonly<Record<Defence, readonly BaseKeyword[]>> = {
  armour: ["BaseArmour"],
  evasion: ["BaseEvasion"],
  "energy-shield": ["BaseEnergyShield"],
  "armour-evasion": ["BaseArmour", "BaseEvasion"],
  "armour-energy-shield": ["BaseArmour", "BaseEnergyShield"],
  "evasion-energy-shield": ["BaseEvasion", "BaseEnergyShield"],
};

/** `BaseArmour > 0`: the base has this defence. */
const SOME: readonly Value[] = [bare(">"), bare("0")];
/** `BaseEvasion 0`: the base doesn't have it. */
const NONE: readonly Value[] = [bare("0")];

function isBaseKeyword(keyword: string): keyword is BaseKeyword {
  return (BASE_KEYWORDS as readonly string[]).includes(keyword);
}

/**
 * The three conditions of a family, as NeverSink writes them in his own blocks:
 * `BaseEnergyShield 0`, `BaseEvasion 0`, `BaseArmour > 0` for the armour bases.
 */
export function defenceConditions(defence: Defence): RuleLine[] {
  const bases = BASES_OF[defence];
  return BASE_KEYWORDS.map((keyword) =>
    buildRule(keyword, bases.includes(keyword) ? SOME : NONE),
  );
}

/** `> 0` → true, `0` → false, anything else → nothing: the two shapes the base writes. */
function readHas(line: ConditionLine): boolean | undefined {
  const values = readValues(line.tail)?.map((value) =>
    value.quoted ? undefined : value.text,
  );
  if (values?.length === 1 && values[0] === "0") return false;
  if (values?.length === 2 && values[0] === ">" && values[1] === "0")
    return true;
  return undefined;
}

/**
 * The family of armour bases the conditions of a block name: `"none"` when the block has no
 * condition on the defences of a base, a family when it has the three of one, and nothing
 * (`undefined`) for anything else (one condition alone, a value over 0, the same one twice):
 * what the rules don't read, they don't narrow.
 */
export function defenceOf(
  lines: readonly RuleLine[],
): Defence | "none" | undefined {
  const has = new Map<BaseKeyword, boolean>();
  let count = 0;
  for (const line of lines) {
    if (line.kind !== "condition" || !isBaseKeyword(line.keyword)) continue;
    const read = readHas(line);
    if (read === undefined) return undefined;
    has.set(line.keyword, read);
    count += 1;
  }
  if (count === 0) return "none";
  if (count !== BASE_KEYWORDS.length || has.size !== BASE_KEYWORDS.length)
    return undefined;
  return DEFENCES.find((defence) =>
    BASE_KEYWORDS.every(
      (keyword) => has.get(keyword) === BASES_OF[defence].includes(keyword),
    ),
  );
}
