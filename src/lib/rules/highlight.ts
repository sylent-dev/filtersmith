// The rares of the build highlighted (specs.md, The rules of the build).
//
// In front of each block of NeverSink that shows an ordinary rare piece of gear, Filtersmith
// adds copies of it narrowed to the build: one for the weapons, one for each family of armour
// bases, drawn in the row « Rare of the build » of the theme. A copy holds every condition of
// its block and one or more of its own, and nothing stands between the two: an item the copy
// takes is one the block would have shown, with the same size, sound and icon. The highlight
// therefore never shows an item the loot level hides, and never hides one.
//
// Nothing of NeverSink's changes: his blocks stay where they are, line for line, and the file
// without Filtersmith's blocks is the themed file.
import { buildRule, withValues } from "../parser/build";
import { readMarkers } from "../parser/markers";
import { readNames } from "../parser/names";
import type {
  Block,
  EmptyLine,
  Entry,
  FilterFile,
  RuleLine,
} from "../parser/syntax";
import type { Value } from "../parser/values";
import type { Defence } from "../profile/profile";
import { withRowColours } from "../themes/apply";
import { lookOf, type Row } from "../themes/rows";
import type { RowColours } from "../themes/theme";
import { defenceConditions, defenceOf } from "./gear";

/**
 * The categories (`$type`) of the blocks that show a rare piece of gear: in the maps, by tiers
 * of base types, then the same tiers for the rares of a higher unidentified tier; in the
 * campaign, by weapon class and by family of armour. A block of these categories is an ordinary
 * rare when the theme draws it in the row of the gear: the others (a high unidentified tier on a
 * good base, in the row of the bases to craft) keep NeverSink's look, like everything he places
 * before them, which is worth more than a rare of the build.
 *
 * Two other categories show a rare of the build in the row of the gear where a strict file
 * turned its tier off, and get no copy (specs.md, The rares of the build highlighted): the rares
 * with quality or sockets (`rare->salvagable`), shown for what they salvage into, and the
 * catch-all of the campaign (`leveling->rare->remaining`), which only the rares of act 1 of Uber
 * Strict reach. The test of the base holds the list of the categories closed.
 */
export const RARE_GEAR_TYPES: readonly (readonly string[])[] = [
  ["rr"],
  ["ut", "rare"],
  ["leveling", "rare", "weapons"],
  ["leveling", "rare", "armours"],
];

/** The category whose blocks list the base types of the gear, tier by tier. */
const GEAR_TIERS_TYPE: readonly string[] = ["rr"];

/** The row of the other rares and of the gear: what an ordinary rare is drawn in. */
const GEAR_ROW: Row = "gear";

/** What starts the header of every block Filtersmith adds: `Show # Filtersmith: …`. */
export const OWN_BLOCK = " # Filtersmith: ";

/** Whether an entry is a block Filtersmith added, not one of NeverSink's. */
export function isOwnBlock(entry: Entry): boolean {
  return entry.kind === "block" && entry.tail.startsWith(OWN_BLOCK);
}

/** The gear of a build, in the names of the file the rules are written on (names.ts). */
export interface BuildGear {
  /** The item classes of the weapons of question 3; none: no rule on the weapons. */
  readonly weaponClasses: readonly string[];
  /** The item classes of the pieces of armour. */
  readonly armourClasses: readonly string[];
  /** The families of question 4; none: no rule on the armour. */
  readonly defences: readonly Defence[];
}

const EMPTY: EmptyLine = { kind: "empty", text: "" };

const quoted = (text: string): Value => ({ text, quoted: true });
const EXACT: Value = { text: "==", quoted: false };

/**
 * The same filter with the rares of the build highlighted. The file it is given, already
 * themed, is left as it was; with no weapon and no defence, it is returned as it is.
 */
export function highlightBuild(
  file: FilterFile,
  gear: BuildGear,
  row: RowColours,
): FilterFile {
  const bases = gearBasesOf(file);
  const entries = file.entries.flatMap((entry): Entry[] =>
    isRareGear(entry, bases)
      ? [...copiesOf(entry, gear, row).flatMap((copy) => [copy, EMPTY]), entry]
      : [entry],
  );
  return entries.length === file.entries.length ? file : { ...file, entries };
}

/** Whether a `$type` is this category, whole: `rr`, not `rr->jewellery`. */
export function isType(
  type: readonly string[] | undefined,
  path: readonly string[],
): boolean {
  return (
    path.length === type?.length &&
    path.every((name, index) => name === type[index])
  );
}

/**
 * The base types of the gear: those the tiers of rares of the maps name, in blocks turned on or
 * off. The jewellery has tiers of its own, in another category.
 */
function gearBasesOf(file: FilterFile): ReadonlySet<string> {
  const bases = new Set<string>();
  for (const entry of file.entries) {
    if (entry.kind !== "block" || isOwnBlock(entry)) continue;
    if (!isType(readMarkers(entry.tail).type, GEAR_TIERS_TYPE)) continue;
    for (const line of entry.lines) {
      if (line.keyword !== "BaseType") continue;
      const read = readNames(line.tail);
      if (read?.operator === "==")
        for (const name of read.names) bases.add(name);
    }
  }
  return bases;
}

/**
 * A block of NeverSink, turned on, that shows an ordinary rare piece of gear and stops it: one
 * of the categories of the rare gear, drawn in the row of the gear, whose base types, when it
 * names some, are all gear (a tier of jewellery of the same category is not).
 */
function isRareGear(
  entry: Entry,
  gearBases: ReadonlySet<string>,
): entry is Block {
  if (entry.kind !== "block" || entry.keyword !== "Show" || entry.disabled)
    return false;
  if (isOwnBlock(entry)) return false;
  if (entry.lines.some((line) => line.kind === "continue")) return false;
  const markers = readMarkers(entry.tail);
  if (!RARE_GEAR_TYPES.some((path) => isType(markers.type, path))) return false;
  if (lookOf(markers) !== GEAR_ROW) return false;
  return entry.lines
    .filter((line) => line.keyword === "BaseType")
    .every((line) => {
      const read = readNames(line.tail);
      return (
        read?.operator === "==" &&
        read.names.every((name) => gearBases.has(name))
      );
    });
}

/** The copies of a block narrowed to the build: the weapons first, then each family. */
function copiesOf(block: Block, gear: BuildGear, row: RowColours): Block[] {
  const copies: Block[] = [];
  const weapons = withClasses(block.lines, gear.weaponClasses);
  if (weapons) copies.push(copyOf(block, "weapons", weapons, row));
  for (const defence of gear.defences) {
    const armour = withDefence(block.lines, defence, gear.armourClasses);
    if (armour) copies.push(copyOf(block, defence, armour, row));
  }
  return copies;
}

function copyOf(
  block: Block,
  label: string,
  lines: readonly RuleLine[],
  row: RowColours,
): Block {
  return {
    kind: "block",
    keyword: block.keyword,
    disabled: false,
    tail: `${OWN_BLOCK}rare of the build (${label})`,
    lines: withRowColours(lines, row),
  };
}

/**
 * The lines of a block narrowed to some item classes, or nothing when no item of these classes
 * reaches the block, or when its own condition on the class isn't one list of exact names.
 * - A block that names classes (`Class == "Bows" "Quivers"`) keeps those of the build.
 * - A block that names none gets the condition, before its base types as NeverSink orders them.
 */
function withClasses(
  lines: readonly RuleLine[],
  classes: readonly string[],
): RuleLine[] | undefined {
  if (classes.length === 0) return undefined;
  const written = lines.filter((line) => line.keyword === "Class");
  if (written.length > 1) return undefined;
  if (written.length === 1) {
    const read = readNames(written[0].tail);
    if (read?.operator !== "==") return undefined;
    const kept = read.names.filter((name) => classes.includes(name));
    if (kept.length === 0) return undefined;
    return lines.map((line) =>
      line === written[0]
        ? withValues(line, [EXACT, ...kept.map(quoted)])
        : line,
    );
  }
  const added = buildRule("Class", [EXACT, ...classes.map(quoted)]);
  const narrowed = [...lines];
  narrowed.splice(placeOfClass(lines), 0, added);
  return narrowed;
}

/** Before the base types, or else after the last condition. */
function placeOfClass(lines: readonly RuleLine[]): number {
  const baseType = lines.findIndex((line) => line.keyword === "BaseType");
  if (baseType !== -1) return baseType;
  return lines.findLastIndex((line) => line.kind === "condition") + 1;
}

/**
 * The lines of a block narrowed to the pieces of armour of one family, or nothing when none of
 * them reaches the block. A block of NeverSink that already names a family (those of the
 * campaign) is kept for that family alone, with his conditions; any other block gets the three
 * conditions of the family at its top, where he writes them.
 */
function withDefence(
  lines: readonly RuleLine[],
  defence: Defence,
  armourClasses: readonly string[],
): RuleLine[] | undefined {
  const written = defenceOf(lines);
  if (written === undefined) return undefined;
  if (written !== "none" && written !== defence) return undefined;
  const narrowed = withClasses(lines, armourClasses);
  if (!narrowed) return undefined;
  return written === "none"
    ? [...defenceConditions(defence), ...narrowed]
    : narrowed;
}
