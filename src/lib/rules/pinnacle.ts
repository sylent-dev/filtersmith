// Pinnacle Strict, the loot level of Filtersmith's own (specs.md, Pinnacle Strict): NeverSink's
// strictest file, where the maps show the magic and rare weapons and armour of tier 5 alone, and
// the jewellery from tier 3.
//
// The game gives an unidentified magic or rare item a tier, up to 5 for the best
// (`UnidentifiedItemTier`). NeverSink sorts the gear by it in one place (`$type->ut`), after all he
// shows for another value: the exotic and the exceptional bases, the items corrupted twice, the
// identified ones with a sought-after modifier, the bases to chance. Filtersmith adds blocks
// that hide in front of that place, for the weapons and the armour, then for the jewellery: what
// has a value without its tier never reaches them. They name the tiers they hide and not his
// blocks, so that a lower tier he turns on in an update stays hidden.
//
// Then the pieces of tier 5 of the build: he shows the rares of tier 5 on his two best groups of
// bases, the magic ones on three, and turns the blocks of the others off. In front of each of these
// blocks turned off, its copies narrowed to the build show them, drawn as the theme draws his block.
//
// Nothing of NeverSink's changes: his blocks stay where they are, line for line.
import { bare, buildRule, EMPTY_LINE, quoted } from "../parser/build";
import { isType, readMarkers } from "../parser/markers";
import type { FileNames } from "../parser/names";
import type { Block, Entry, FilterFile } from "../parser/syntax";
import { readValues } from "../parser/values";
import { WEAPONS } from "../profile/profile";
import { ARMOUR_CLASSES, weaponClassesOf, type Gear } from "./gear";
import { FIRST_AREA_OF_MAPS } from "./hide";
import { narrowedToBuild } from "./highlight";
import { HIDDEN_LOOK } from "./look";
import { checkClasses, type RuledFilter } from "./names";
import { ownTail } from "./own";

/** The categories of NeverSink's blocks that sort the gear by its unidentified tier. */
const TIERED_TYPES: readonly (readonly string[])[] = [
  ["ut", "rare"],
  ["ut", "magic"],
];

/** The best tier: the one tier of the weapons and the armour that the level shows. */
const BEST_TIER = 5;

/**
 * The rarities the blocks hide, a block each: `Rarity Magic Rare` is a line he never writes, which
 * the game hasn't read (specs.md, The lines the game reads).
 */
const HIDDEN_RARITIES = ["Magic", "Rare"] as const;

/** The gear the blocks hide, and the first tier the level shows of it (the owner, on 2026-12-31). */
const SHOWN_FROM = [
  {
    gear: "weapons and armour",
    classes: [...weaponClassesOf(WEAPONS), ...ARMOUR_CLASSES],
    tier: BEST_TIER,
  },
  { gear: "jewellery", classes: ["Amulets", "Belts", "Rings"], tier: 3 },
] as const;

/** A block of NeverSink's that sorts the gear by its tier, turned on or off. */
function isTiered(entry: Entry): entry is Block {
  // A block of Filtersmith's has no category: it is never taken for one of his.
  if (entry.kind !== "block") return false;
  if (entry.lines.some((line) => line.kind === "continue")) return false;
  const { type } = readMarkers(entry.tail);
  return TIERED_TYPES.some((path) => isType(type, path));
}

/**
 * The same filter with the magic and rare gear of the lower tiers hidden in the maps, but an item
 * the game always shows, which NeverSink shows for that alone. Whether an identified item
 * has a tier, only the game says (specs.md, Pinnacle Strict). The file it is given is left as it
 * was; one that doesn't sort the gear by its tier is returned as it is, and the tests fail on it.
 */
export function hideLowerTiers(
  file: FilterFile,
  names: FileNames,
): RuledFilter {
  const place = file.entries.findIndex(isTiered);
  if (place === -1) return { file, leftOut: [] };
  const checked = SHOWN_FROM.map(({ gear, classes, tier }) => ({
    gear,
    tier,
    ...checkClasses(classes, names),
  }));
  const blocks = checked
    // A block with no class would hide the gear of every class.
    .filter(({ known }) => known.length > 0)
    .flatMap(({ gear, tier, known }) =>
      HIDDEN_RARITIES.map((rarity): Block => ({
        kind: "block",
        keyword: "Hide",
        disabled: false,
        tail: ownTail(
          "pinnacle",
          `${rarity.toLowerCase()} ${gear} under tier ${tier}`,
        ),
        lines: [
          buildRule("AlwaysShow", [bare("False")]),
          buildRule("UnidentifiedItemTier", [
            bare("<="),
            bare(String(tier - 1)),
          ]),
          buildRule("Rarity", [bare(rarity)]),
          buildRule("Class", [bare("=="), ...known.map(quoted)]),
          buildRule("AreaLevel", [
            bare(">="),
            bare(String(FIRST_AREA_OF_MAPS)),
          ]),
          ...HIDDEN_LOOK,
        ],
      })),
    );
  const entries: Entry[] = [
    ...file.entries.slice(0, place),
    ...blocks.flatMap((block) => [block, EMPTY_LINE]),
    ...file.entries.slice(place),
  ];
  return {
    file: { ...file, entries },
    leftOut: checked.flatMap(({ leftOut }) => leftOut),
  };
}

/** Whether a block asks for the best tier alone: `UnidentifiedItemTier >= 5`. */
function asksBestTier(block: Block): boolean {
  return block.lines.some((line) => {
    if (line.keyword !== "UnidentifiedItemTier") return false;
    const values = readValues(line.tail)?.map(({ text }) => text);
    return values?.join(" ") === `>= ${BEST_TIER}`;
  });
}

/**
 * The same filter with the pieces of tier 5 of the build shown on every base: in front of each of
 * NeverSink's blocks of tier 5 turned off, its copies narrowed to the build. The file it is given,
 * already themed, is left as it was; with no weapon and no family, it is returned as it is.
 */
export function showBestOfBuild(file: FilterFile, gear: Gear): FilterFile {
  const entries = file.entries.flatMap((entry): Entry[] => {
    if (!isTiered(entry) || !entry.disabled || !asksBestTier(entry))
      return [entry];
    const copies = narrowedToBuild(entry, gear).map(
      ({ label, lines }): Block => ({
        kind: "block",
        keyword: "Show",
        disabled: false,
        tail: ownTail("bestTier", label),
        lines,
      }),
    );
    return [...copies.flatMap((copy) => [copy, EMPTY_LINE]), entry];
  });
  return entries.length === file.entries.length ? file : { ...file, entries };
}
