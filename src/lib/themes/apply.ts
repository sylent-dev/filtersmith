// A theme applied to a parsed filter (specs.md, What the theme writes).
//
// Only the style actions of the `Show` blocks change: their colours, their font size and their
// beam. The conditions, `Continue`, `Show`/`Hide`, the sounds, the minimap icons and the order of
// the blocks stay as they are, and so does every line the theme doesn't write, kept as written.
// A block turned off (`#Show`) is themed like the others: the severities differ mostly by them,
// and one turned back on by hand has the look of the rest of the file.
//
// What the theme leaves as it is:
// - the `Hide` blocks, and the blocks that keep NeverSink's look (rows.ts, `NEVERSINK`);
// - a block whose style has no row, written by NeverSink after a patch: the test of the rows
//   fails on it before any deployment;
// - a line whose value isn't read (parser/style.ts): the theme doesn't guess what it holds.
import { buildRule, withValues } from "../parser/build";
import { readMarkers } from "../parser/markers";
import { readRarities } from "../parser/rarity";
import {
  colourValues,
  fontSizeValues,
  playEffectValues,
  readColour,
  readFontSize,
  readPlayEffect,
} from "../parser/style";
import type { Block, FilterFile, RuleLine } from "../parser/syntax";
import { lookOf, NEVERSINK, type Row } from "./rows";
import {
  colourOf,
  themedBeam,
  themedFontSize,
  type Hex,
  type RowColours,
  type Theme,
} from "./theme";

/** The three colour actions, in the order NeverSink writes them in a block. */
const COLOUR_KEYWORDS = [
  "SetTextColor",
  "SetBorderColor",
  "SetBackgroundColor",
] as const;

type ColourKeyword = (typeof COLOUR_KEYWORDS)[number];

/** The colour of each colour action of a block; none when the block must not write the action. */
type BlockColours = Readonly<Record<ColourKeyword, Hex | undefined>>;

/** The lines a colour comes after, when the theme adds it: NeverSink's order of the actions. */
const BEFORE: Readonly<Record<ColourKeyword, readonly string[]>> = {
  SetTextColor: ["SetFontSize"],
  SetBorderColor: ["SetFontSize", "SetTextColor"],
  SetBackgroundColor: ["SetFontSize", "SetTextColor", "SetBorderColor"],
};

function isColourKeyword(keyword: string): keyword is ColourKeyword {
  return (COLOUR_KEYWORDS as readonly string[]).includes(keyword);
}

/** The same filter with the look of the theme. The file it is given is left as it was. */
export function applyTheme(file: FilterFile, theme: Theme): FilterFile {
  return {
    ...file,
    entries: file.entries.map((entry) =>
      entry.kind === "block" ? themeBlock(entry, theme) : entry,
    ),
  };
}

function themeBlock(block: Block, theme: Theme): Block {
  if (block.keyword !== "Show") return block;
  const look = lookOf(readMarkers(block.tail));
  if (look === undefined || look === NEVERSINK) return block;
  const colours = coloursOf(block, look, theme);

  const lines = block.lines.flatMap((line) => themeLine(line, look, colours));
  // A decorator (a block with `Continue`) only marks an item on its way to the block that shows
  // it: the theme replaces what NeverSink writes on it and adds nothing. A text added there
  // would stay on the item under a block of the gear that writes none, on a background it
  // wasn't chosen for.
  if (!block.lines.some((line) => line.kind === "continue"))
    addMissing(lines, colours);
  return { ...block, lines };
}

/**
 * The lines of a block drawn in the three colours of a row: each colour it writes replaced, each
 * one it doesn't write added, and every other line kept as it is. For the blocks the rules of
 * the profile add (rules/highlight.ts), which are never decorators.
 */
export function withRowColours(
  lines: readonly RuleLine[],
  row: RowColours,
): RuleLine[] {
  const colours: BlockColours = {
    SetTextColor: row.text,
    SetBorderColor: row.border,
    SetBackgroundColor: row.background,
  };
  const drawn = lines.flatMap((line) =>
    isColourKeyword(line.keyword) ? colourLine(line, colours) : [line],
  );
  addMissing(drawn, colours);
  return drawn;
}

/** Adds to the lines each colour they don't write, at the place NeverSink would write it. */
function addMissing(lines: RuleLine[], colours: BlockColours): void {
  for (const keyword of COLOUR_KEYWORDS) {
    const colour = colours[keyword];
    if (colour === undefined) continue;
    if (lines.some((line) => line.keyword === keyword)) continue;
    const added = buildRule(keyword, colourValues(colourOf(colour)));
    lines.splice(placeOf(keyword, lines), 0, added);
  }
}

/**
 * The colours of a block of a row. In the row of the gear, the text is the theme's colour of
 * the one rarity the block names; a block that names several rarities, a unique or none writes
 * no text colour, so that the game draws each item in the colour of its rarity.
 */
function coloursOf(block: Block, row: Row, theme: Theme): BlockColours {
  const { text, background, border } = theme.rows[row];
  return {
    SetTextColor: row === "gear" ? gearTextOf(block, theme) : text,
    SetBorderColor: border,
    SetBackgroundColor: background,
  };
}

function gearTextOf(block: Block, theme: Theme): Hex | undefined {
  const conditions = block.lines.filter((line) => line.keyword === "Rarity");
  if (conditions.length !== 1) return undefined;
  const rarities = readRarities(conditions[0].tail);
  if (rarities?.length !== 1 || rarities[0] === "Unique") return undefined;
  return theme.gearText[rarities[0]];
}

/** A line of a themed block: itself, the line with the value of the theme, or no line. */
function themeLine(
  line: RuleLine,
  row: Row,
  colours: BlockColours,
): RuleLine[] {
  if (line.keyword === "SetFontSize") {
    const size = readFontSize(line.tail);
    const themed = size === undefined ? undefined : themedFontSize(size);
    if (themed === undefined || themed === size) return [line];
    return [withValues(line, fontSizeValues(themed))];
  }
  if (line.keyword === "PlayEffect") {
    const beam = readPlayEffect(line.tail);
    if (beam === undefined || beam === "off") return [line];
    const themed = themedBeam(beam, row);
    if (themed.colour === beam.colour && themed.temporary === beam.temporary)
      return [line];
    return [withValues(line, playEffectValues(themed))];
  }
  if (isColourKeyword(line.keyword)) return colourLine(line, colours);
  return [line];
}

/** A colour line with the colour its block gets: itself when its value isn't read, or no line. */
function colourLine(line: RuleLine, colours: BlockColours): RuleLine[] {
  if (!isColourKeyword(line.keyword)) return [line];
  const written = readColour(line.tail);
  if (written === undefined) return [line];
  const colour = colours[line.keyword];
  // No colour for this action: the block must leave it to the game.
  if (colour === undefined) return [];
  // The alpha NeverSink writes is kept: a label he makes see-through stays so.
  const themed = { ...colourOf(colour), alpha: written.alpha };
  return [withValues(line, colourValues(themed))];
}

/**
 * Where a colour the block doesn't write goes: after the last of the actions NeverSink writes
 * before it, or else after the conditions, where he starts the actions of a block.
 */
function placeOf(keyword: ColourKeyword, lines: readonly RuleLine[]): number {
  const before = BEFORE[keyword];
  const last = lines.findLastIndex((line) => before.includes(line.keyword));
  if (last !== -1) return last + 1;
  return lines.findLastIndex((line) => line.kind === "condition") + 1;
}
