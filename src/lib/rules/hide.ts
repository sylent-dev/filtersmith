// The gear the build doesn't use, hidden (specs.md, The rules of the build).
//
// Filtersmith adds blocks that hide in front of the ordinary gear of NeverSink, in three places:
// the normal and magic gear of the campaign, from act 2; the normal and magic gear of the maps;
// the rares of the maps. Everything he places before these places (the exotic bases, the craft
// bases of a high level, the rares of a high unidentified tier, the jewellery…) is out of their
// reach, with no list of exceptions to keep after each patch.
//
// What he still shows after the ordinary gear is named in each block, so that the block leaves
// it: in the maps, an item with a socket or some quality, and an item the game always shows (his
// one block about them stands between the two places of the maps); for the rares, an
// unidentified tier of 2 or more. Every block holds the first three lines, also where his
// placement already does the work (the items with a socket or some quality in the campaign, the
// always-shown items in the two later places): a second guard there, which holds if he moves a
// block.
//
// Nothing of NeverSink's changes: his blocks stay where they are, line for line.
import { bare, buildRule, EMPTY_LINE, quoted } from "../parser/build";
import { isType, readMarkers } from "../parser/markers";
import type { Block, Entry, FilterFile, RuleLine } from "../parser/syntax";
import { defenceConditions, type Gear } from "./gear";
import { OWN_BLOCK } from "./own";

/**
 * The first area where the gear the build doesn't use is hidden: act 2. NeverSink's own rules of
 * the first act stop at the level 16 (`AreaLevel <= 16`).
 */
export const FIRST_AREA_HIDDEN = 17;

/** The first area of the maps: NeverSink's rules of the campaign stop at the level 64. */
export const FIRST_AREA_OF_MAPS = 65;

/** One of the three places where Filtersmith hides. */
interface Place {
  /** Whether a block of NeverSink is the first of the ordinary gear of this place. */
  readonly isFirst: (block: Block) => boolean;
  /** The conditions of the place, around those of the gear, in the order NeverSink writes. */
  readonly before: readonly RuleLine[];
  readonly rarity: RuleLine;
  readonly after: readonly RuleLine[];
}

const rule = (
  keyword: Parameters<typeof buildRule>[0],
  ...values: string[]
): RuleLine => buildRule(keyword, values.map(bare));

/**
 * What every block that hides leaves shown: an item with a socket or some quality, in the lines
 * of NeverSink's own blocks that hide by weapon and by family
 * (`$type->endgame->conditionalhiders`), and an item the game always shows.
 *
 * Two of these lines are ones the game hasn't read in his files: he writes `Sockets 0` in blocks
 * turned off only (turned on: `Sockets > 0`, `>= 2`, `>= 3`), and `AlwaysShow` with `True`
 * alone. The test of the rule holds the two facts, and the test in the game validates the lines.
 */
const KEPT: readonly RuleLine[] = [
  rule("Sockets", "0"),
  rule("Quality", "0"),
  rule("AlwaysShow", "False"),
];

const NORMAL_AND_MAGIC = rule("Rarity", "Normal", "Magic");

const hasType = (block: Block, path: readonly string[]): boolean =>
  isType(readMarkers(block.tail).type, path);

const names = (block: Block, keyword: string): boolean =>
  block.lines.some((line) => line.keyword === keyword);

/**
 * The three places, in the order of the file. Each one is told by the category (`$type`) of the
 * first block of NeverSink it takes over from, turned on or off: a strict file turns some of
 * them off and keeps them where they are.
 */
const PLACES: readonly Place[] = [
  {
    // The normal and magic gear of the maps, tier by tier of base types. The blocks of the same
    // category that ask for an item level are the craft bases of a high level, placed before.
    isFirst: (block) =>
      hasType(block, ["endgame", "normalcraft", "any"]) &&
      !names(block, "ItemLevel"),
    before: KEPT,
    rarity: NORMAL_AND_MAGIC,
    after: [rule("AreaLevel", ">=", String(FIRST_AREA_OF_MAPS))],
  },
  {
    // The rares of the maps, tier by tier of base types. A rare of an unidentified tier of 2 or
    // more stays shown: NeverSink shows before these tiers only those of his three best tiers
    // of bases, and of a tier 4 or more on any base.
    isFirst: (block) => hasType(block, ["rr"]),
    before: [...KEPT, rule("UnidentifiedItemTier", "<=", "1")],
    rarity: rule("Rarity", "Rare"),
    after: [rule("AreaLevel", ">=", String(FIRST_AREA_OF_MAPS))],
  },
  {
    // The normal and magic gear of the campaign, by family and by weapon class. Nothing is
    // hidden in act 1, and never a rare.
    isFirst: (block) =>
      hasType(block, ["leveling", "normalmagic", "armours"]) ||
      hasType(block, ["leveling", "normalmagic", "weapons"]),
    before: KEPT,
    rarity: NORMAL_AND_MAGIC,
    after: [
      rule("AreaLevel", ">=", String(FIRST_AREA_HIDDEN)),
      rule("AreaLevel", "<=", String(FIRST_AREA_OF_MAPS - 1)),
    ],
  },
];

/**
 * What a hidden item looks like while the player holds the key that shows every item: the lines
 * of NeverSink's own layers that hide (`$type->hidelayer`), which the theme leaves as they are.
 */
const HIDDEN_LOOK: readonly RuleLine[] = [
  rule("SetFontSize", "18"),
  rule("SetBorderColor", "0", "0", "0", "0"),
  rule("SetBackgroundColor", "20", "20", "0", "0"),
  rule("DisableDropSound", "True"),
];

/** A block that hides, its conditions in the order NeverSink writes them in his own. */
function hideBlock(
  label: string,
  place: Place,
  family: readonly RuleLine[],
  classes: readonly string[],
): Block {
  return {
    kind: "block",
    keyword: "Hide",
    disabled: false,
    tail: `${OWN_BLOCK}gear the build doesn't use (${label})`,
    lines: [
      ...place.before,
      ...family,
      place.rarity,
      buildRule("Class", [bare("=="), ...classes.map(quoted)]),
      ...place.after,
      ...HIDDEN_LOOK,
    ],
  };
}

/** The blocks of a place: the weapons first, then each family, as the copies of the rares. */
function blocksOf(place: Place, gear: Gear): Block[] {
  const blocks: Block[] = [];
  if (gear.weaponClasses.length > 0)
    blocks.push(hideBlock("weapons", place, [], gear.weaponClasses));
  if (gear.armourClasses.length > 0)
    for (const defence of gear.defences)
      blocks.push(
        hideBlock(
          defence,
          place,
          defenceConditions(defence),
          gear.armourClasses,
        ),
      );
  return blocks;
}

/**
 * How many of the places of the rule a file holds: `PLACE_COUNT` on a base the rule was tested
 * on. A place a later base no longer holds gets no block, and nothing says so in the file: the
 * tests fail on it, and the local command prints it (scripts/generate-filters.ts).
 */
export function countPlaces(file: FilterFile): number {
  return PLACES.filter(({ isFirst }) =>
    file.entries.some((entry) => entry.kind === "block" && isFirst(entry)),
  ).length;
}

/** The number of places of the rule. */
export const PLACE_COUNT = PLACES.length;

/**
 * The same filter with the gear the build doesn't use hidden: `gear` is the gear the build
 * leaves, the weapons and the families left unticked. The file it is given is left as it was;
 * with no weapon and no family left, it is returned as it is. A place the file doesn't
 * hold gets no block: nothing more is hidden there.
 */
export function hideUnused(file: FilterFile, gear: Gear): FilterFile {
  const pending = new Set(PLACES);
  const entries = file.entries.flatMap((entry): Entry[] => {
    if (entry.kind !== "block") return [entry];
    const place = [...pending].find(({ isFirst }) => isFirst(entry));
    if (!place) return [entry];
    pending.delete(place);
    return [
      ...blocksOf(place, gear).flatMap((block) => [block, EMPTY_LINE]),
      entry,
    ];
  });
  return entries.length === file.entries.length ? file : { ...file, entries };
}
