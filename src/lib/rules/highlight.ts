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
import type { RowColours } from "../themes/theme";
import { defenceConditions, defenceOf } from "./gear";

/**
 * The categories (`$type`) of the blocks that show an ordinary rare piece of gear: by tiers of
 * base types in the maps, by weapon class and by family of armour in the campaign. What
 * NeverSink puts before them (the exotic bases, the items with sockets or quality, the high
 * unidentified tiers) keeps his look: it is worth more than a rare of the build.
 */
export const RARE_GEAR_TYPES: readonly (readonly string[])[] = [
  ["rr"],
  ["leveling", "rare", "weapons"],
  ["leveling", "rare", "armours"],
];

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
  const entries = file.entries.flatMap((entry): Entry[] =>
    isRareGear(entry)
      ? [...copiesOf(entry, gear, row).flatMap((copy) => [copy, EMPTY]), entry]
      : [entry],
  );
  return entries.length === file.entries.length ? file : { ...file, entries };
}

/** A block of NeverSink, turned on, that shows an ordinary rare piece of gear and stops it. */
function isRareGear(entry: Entry): entry is Block {
  if (entry.kind !== "block" || entry.keyword !== "Show" || entry.disabled)
    return false;
  if (isOwnBlock(entry)) return false;
  if (entry.lines.some((line) => line.kind === "continue")) return false;
  const { type } = readMarkers(entry.tail);
  return RARE_GEAR_TYPES.some(
    (path) =>
      path.length === type?.length &&
      path.every((name, index) => name === type[index]),
  );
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
