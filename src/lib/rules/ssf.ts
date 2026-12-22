// What SSF (solo self-found) shows more (specs.md, Trade or SSF): everything the player uses
// comes from their own drops, so what NeverSink's strict levels hide for a player who trades
// stays shown. SSF never hides more.
//
// - The four currency shards: one block in front of the first block of his that names them,
//   where that block doesn't show them (from Semi-Strict in 1.0.1a), with his look as the theme
//   draws his block where it shows them: a shard looks the same at every loot level.
// - The rares of the build in the maps: a copy of each of his tiers of rares that doesn't show
//   (turned off, or `Hide`), narrowed to the build as the highlight narrows a tier and to the
//   maps, in the row « Rare of the build » at the smallest size of his tiers, with no sound, no
//   beam and no icon. A rare of the build with some quality, which a strict level shows after
//   his tiers for what it salvages into, is then shown by the copy, as a rare of the build.
//
// The bases worth crafting on stay as he shows them: SSF adds no block of the craft rule
// (rules.ts). Nothing of NeverSink's changes: his blocks stay where they are, line for line.
import { bare, buildRule, EMPTY_LINE, quoted } from "../parser/build";
import { isType, readMarkers } from "../parser/markers";
import { readNames, type FileNames } from "../parser/names";
import { fontSizeValues, readFontSize } from "../parser/style";
import type { Block, Entry, FilterFile } from "../parser/syntax";
import { applyTheme, withRowColours } from "../themes/apply";
import { lookOf } from "../themes/rows";
import type { RowColours, Theme } from "../themes/theme";
import type { Gear } from "./gear";
import { FIRST_AREA_OF_MAPS } from "./hide";
import { GEAR_ROW, GEAR_TIERS_TYPE, narrowedToBuild } from "./highlight";
import { checkBaseTypes, type LeftOut } from "./names";
import { isOwnBlock, ownTail, SSF_RARES, SSF_SHARDS } from "./own";

/** The four currency shards NeverSink's strict levels hide, in his order. */
export const SHARDS = [
  "Alchemy Shard",
  "Artificer's Shard",
  "Regal Shard",
  "Transmutation Shard",
] as const;

/**
 * Whether a block names one of the shards by its base type: exactly, or by a part of its name,
 * which the game looks for in the names (as rules/scrolls.ts reads the scroll).
 */
function namesShard(block: Block): boolean {
  return block.lines.some((line) => {
    if (line.keyword !== "BaseType") return false;
    const read = readNames(line.tail);
    if (read === undefined) return false;
    if (read.operator === "==")
      return read.names.some((name) =>
        (SHARDS as readonly string[]).includes(name),
      );
    if (read.operator === undefined || read.operator === "=")
      return read.names.some((part) =>
        SHARDS.some((shard) => shard.includes(part)),
      );
    return false;
  });
}

/** A filter with a rule of SSF, and the names the rule had to leave out. */
export interface SsfRule {
  readonly file: FilterFile;
  readonly leftOut: readonly LeftOut[];
}

/**
 * The same filter with the currency shards shown where NeverSink's first block that names them
 * doesn't show them. The file it is given is left as it was.
 *
 * `names` are the names the game reads in the file (rules.ts): a shard the file doesn't name is
 * left out and reported, and with none left the rule isn't written. His block must be one the
 * rule can copy (one condition on the base type, in exact names, and no `Continue`); otherwise
 * no block is written, his block decides, and the tests fail on the base.
 */
export function showShards(
  file: FilterFile,
  theme: Theme,
  names: FileNames,
): SsfRule {
  const { known, leftOut } = checkBaseTypes([...SHARDS], names);
  const first = file.entries.findIndex(
    (entry) =>
      entry.kind === "block" && !isOwnBlock(entry) && namesShard(entry),
  );
  if (known.length === 0 || first === -1) return { file, leftOut };
  const his = file.entries[first] as Block;
  if (his.keyword === "Show" && !his.disabled) return { file, leftOut };
  const baseTypes = his.lines.filter((line) => line.keyword === "BaseType");
  if (baseTypes.length !== 1 || readNames(baseTypes[0].tail)?.operator !== "==")
    return { file, leftOut };
  if (his.lines.some((line) => line.kind === "continue"))
    return { file, leftOut };
  const lines = his.lines.map((line) =>
    line === baseTypes[0]
      ? buildRule("BaseType", [bare("=="), ...known.map(quoted)])
      : line,
  );
  // Drawn as the theme draws his block where it shows: the theme reads its row from his
  // markers, then the block takes the mark of Filtersmith.
  const [drawn] = applyTheme(
    {
      ...file,
      entries: [
        {
          kind: "block",
          keyword: "Show",
          disabled: false,
          tail: his.tail,
          lines,
        },
      ],
    },
    theme,
  ).entries as Block[];
  const block: Block = { ...drawn, tail: ownTail("ssf", SSF_SHARDS) };
  const entries: Entry[] = [
    ...file.entries.slice(0, first),
    block,
    EMPTY_LINE,
    ...file.entries.slice(first),
  ];
  return { file: { ...file, entries }, leftOut };
}

/** A tier of rares of the maps of NeverSink's, in the row of the gear, turned on or off. */
function isRareTier(entry: Entry): entry is Block {
  // A block of Filtersmith's has no category: it is never taken for one of his.
  if (entry.kind !== "block") return false;
  if (entry.lines.some((line) => line.kind === "continue")) return false;
  const markers = readMarkers(entry.tail);
  return isType(markers.type, GEAR_TIERS_TYPE) && lookOf(markers) === GEAR_ROW;
}

/**
 * The smallest size of NeverSink's tiers of rares of the maps that show, turned on or off, as the
 * theme wrote it; nothing when the file has none. A `Hide` tier isn't themed, so its size isn't
 * one the theme wrote.
 */
export function smallestRareSize(file: FilterFile): number | undefined {
  let smallest: number | undefined;
  for (const entry of file.entries) {
    if (!isRareTier(entry) || entry.keyword !== "Show") continue;
    for (const line of entry.lines) {
      if (line.keyword !== "SetFontSize") continue;
      const size = readFontSize(line.tail);
      if (size !== undefined && (smallest === undefined || size < smallest))
        smallest = size;
    }
  }
  return smallest;
}

/**
 * The copies of a tier that doesn't show, narrowed to the build: only its conditions are kept,
 * and the maps asked for. His tiers ask for an item level, not an area: a rare of an item level
 * of 65 or more dropped in the last areas of the campaign reaches them, and is left to his
 * blocks of the campaign.
 */
function copiesOf(
  block: Block,
  gear: Gear,
  size: number,
  row: RowColours,
): Block[] {
  return narrowedToBuild(block, gear).map(({ label, lines }) => ({
    kind: "block",
    keyword: "Show",
    disabled: false,
    tail: ownTail("ssf", `${SSF_RARES}${label}`),
    lines: withRowColours(
      [
        ...lines.filter((line) => line.kind === "condition"),
        buildRule("AreaLevel", [bare(">="), bare(String(FIRST_AREA_OF_MAPS))]),
        buildRule("SetFontSize", fontSizeValues(size)),
      ],
      row,
    ),
  }));
}

/**
 * The same filter with the rares of the build shown in the maps where NeverSink's level hides
 * them: in front of each of his tiers of rares that doesn't show, its copies narrowed to the
 * build, drawn in `row` (the row « Rare of the build » of the theme). The file it is given,
 * already themed, is left as it was; with no weapon and no family, or every tier shown, it is
 * returned as it is.
 */
export function showBuildRares(
  file: FilterFile,
  gear: Gear,
  row: RowColours,
): FilterFile {
  const size = smallestRareSize(file);
  if (size === undefined) return file;
  const entries = file.entries.flatMap((entry): Entry[] =>
    isRareTier(entry) && (entry.disabled || entry.keyword === "Hide")
      ? [
          ...copiesOf(entry, gear, size, row).flatMap((copy) => [
            copy,
            EMPTY_LINE,
          ]),
          entry,
        ]
      : [entry],
  );
  return entries.length === file.entries.length ? file : { ...file, entries };
}
