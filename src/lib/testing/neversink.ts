// What the tests of the rules read in NeverSink's files (rules/*.test.ts): where a block that
// hides stands among his, the modifiers he shows an item for, and the shapes of the lines the game
// reads there.
//
// The rules that hide rest on the order of his file: a block takes no item a block before it
// stops. A test that reads what an item stops at, in that order, can't see that an update moved a
// block of value after the place, so what stands before a place is written here as a closed list,
// read on the text of the 7 files (review of step 6e).
import { readMarkers } from "../parser/markers";
import type { Block, FilterFile, RuleLine } from "../parser/syntax";
import { readValues } from "../parser/values";
import { baseFileOf, SEVERITIES, type Severity } from "../severity";

/**
 * The categories (`$type`) NeverSink writes before any gear he sorts by its base alone, in the
 * order of his file, the same in the 7 files (1.0.1a): the bases, the modifiers, the states and
 * the item levels he shows for their value, the decorators of the maps, and his blocks that hide
 * by weapon and by family (`conditionalhiders`), turned off in every file. A category an update
 * adds, moves or renames there fails the tests until it is read and sorted here.
 */
export const VALUE_CATEGORIES: readonly string[] = [
  "gold",
  "exoticbases",
  "questlikeexception",
  "artifact",
  "exotic->exceptional",
  "exotic->state",
  "chancing",
  "exoticmods",
  "decorators->rareeg",
  "endgame->conditionalhiders->crafting",
  "endgame->conditionalhiders->rare",
  "endgame->normalcraft->economy",
  "ut->rare",
  "ut->magic",
  "endgame->flasks",
  "endgame->charms",
  "endgame->normalcraft->decorator",
];

/** The blocks of a file, turned on or off: the files of NeverSink differ by them. */
export const blocksOf = (file: FilterFile): Block[] =>
  file.entries.filter((entry): entry is Block => entry.kind === "block");

/** Whether an item goes on after the block, which then only marks it on its way. */
export const isDecorator = (block: Block): boolean =>
  block.lines.some((line) => line.kind === "continue");

/** `endgame->normalcraft->any`: the category of a block of NeverSink; its header without one. */
export const typeOf = (block: Block): string =>
  readMarkers(block.tail).type?.join("->") ?? block.tail;

/**
 * The base types of the blocks of a category turned on, each once, in the order of the file: none
 * where he turns the category off, which he then leaves without a name (his economy bases in
 * 1.0.3).
 */
export const baseTypesOn = (file: FilterFile, type: string): string[] => [
  ...new Set(
    blocksOf(file)
      .filter((block) => !block.disabled && typeOf(block) === type)
      .flatMap((block) => quotedOf(block, "BaseType")),
  ),
];

/** What stands around a place of NeverSink's file. */
export interface Placement {
  /** The categories of the blocks before the place, each once, in the order of the file. */
  readonly before: readonly string[];
  /**
   * The blocks of `VALUE_CATEGORIES` after the place, by category and tier: an item they show
   * for its value would meet the block that hides first. His decorators do stand after a place
   * too, and stop no item.
   */
  readonly late: readonly string[];
}

/** What stands around the first block of a file that `isPlace` takes, turned on or off. */
export function placementOf(
  file: FilterFile,
  isPlace: (block: Block) => boolean,
): Placement {
  const blocks = blocksOf(file);
  const place = blocks.findIndex(isPlace);
  if (place === -1) throw new Error("No block of the file is the place");
  return {
    before: [...new Set(blocks.slice(0, place).map(typeOf))],
    late: blocks
      .slice(place)
      .filter(
        (block) =>
          VALUE_CATEGORIES.includes(typeOf(block)) && !isDecorator(block),
      )
      .map((block) => `${typeOf(block)} ${readMarkers(block.tail).tier}`),
  };
}

/** A block that shows identified items for their modifiers: its item classes and its modifiers. */
export interface SoughtModifiers {
  readonly classes: readonly string[];
  readonly modifiers: readonly string[];
}

/**
 * The modifiers NeverSink shows an identified item for, block by block, so that the sample items
 * reach each of these blocks. They are told by their condition, not by their category
 * (`exoticmods` for the gear in 1.0.1a), which an update may rename, or write a second of.
 */
export function soughtModifiersOf(file: FilterFile): SoughtModifiers[] {
  return blocksOf(file)
    .filter((block) =>
      block.lines.some((line) => line.keyword === "HasExplicitMod"),
    )
    .map((block) => ({
      classes: quotedOf(block, "Class"),
      modifiers: quotedOf(block, "HasExplicitMod"),
    }));
}

/** The names between quotes on the line of a keyword, one at least. */
function quotedOf(block: Block, keyword: string): string[] {
  const line = block.lines.find((one) => one.keyword === keyword);
  const names = (readValues(line?.tail ?? "") ?? [])
    .filter((value) => value.quoted)
    .map((value) => value.text);
  if (names.length === 0)
    throw new Error(`No ${keyword} in a block ${typeOf(block)}`);
  return names;
}

/**
 * `MinimapIcon 0 Red Star` for `\tMinimapIcon 2 Red Star`: a line by its keyword and its shape, a
 * number being any number, and one name or more between quotes being one.
 */
export const shapeOf = ({ keyword, tail }: RuleLine): string =>
  `${keyword}${tail
    .replace(/"[^"]*"/g, '"…"')
    .replace(/("…" )+/g, "")
    .replace(/\d+/g, "0")}`;

/** The shapes of the lines the game reads in files of NeverSink: those of the blocks turned on. */
export const shapesReadIn = (files: readonly FilterFile[]): Set<string> =>
  new Set(
    files.flatMap((file) =>
      blocksOf(file)
        .filter((block) => !block.disabled)
        .flatMap((block) => block.lines.map(shapeOf)),
    ),
  );

/** The severity of a file of the base, by its name: `2-semi-strict.filter`. */
export function severityOf(fileName: string): Severity {
  const severity = SEVERITIES.find((one) => baseFileOf(one) === fileName);
  if (!severity) throw new RangeError(`Not a file of the base: ${fileName}`);
  return severity;
}
