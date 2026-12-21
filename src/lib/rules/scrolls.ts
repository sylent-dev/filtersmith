// The Scrolls of Wisdom, as the player asked for them (specs.md, Scrolls of Wisdom): shown,
// shown small or hidden, in every area and at every loot level.
//
// NeverSink shows them in the campaign and, in the maps, in his two softest files alone; from
// Very Strict, he hides them everywhere. Filtersmith adds one block in front of the first block
// of his that names the scroll, turned on or off: no scroll reaches his blocks any more, and
// none of his lines changes. The block takes the scroll alone: his blocks that name it with
// other currency (the four shards) keep deciding of the rest.
//
// The suggested answer, « discreet », writes this block: the file of a visitor who downloads at
// once is NeverSink's with a theme, but for the scrolls.
import { bare, buildRule, EMPTY_LINE, quoted } from "../parser/build";
import { readNames, type FileNames } from "../parser/names";
import { colourValues, fontSizeValues } from "../parser/style";
import type { Block, Entry, FilterFile, RuleLine } from "../parser/syntax";
import { SCROLLS, type Scrolls } from "../profile/profile";
import { withRowColours } from "../themes/apply";
import { colourOf, themedFontSize, type RowColours } from "../themes/theme";
import { HIDDEN_LOOK } from "./look";
import { checkBaseTypes, checkClasses, type LeftOut } from "./names";
import { isOwnBlock, ownTail } from "./own";

/** The item class of the scroll, as NeverSink names it in his blocks of the campaign. */
export const SCROLL_CLASS = "Stackable Currency";

/** The base type of the scroll. */
export const SCROLL = "Scroll of Wisdom";

/**
 * The size NeverSink gives the scrolls in the campaign after the first areas
 * (`$type->currency->leveling $tier->wisdom`): « show » writes the size the theme gives it.
 */
export const NEVERSINK_SCROLL_SIZE = 35;

/**
 * The size of a discreet scroll: the smallest of the font scale over the size of what is hidden
 * (18), the one NeverSink gives the gear of the maps that his softest file alone still shows
 * (`!utility_unremarkabledrop`). To tune in the game (roadmap.md, the second test).
 */
export const DISCREET_SCROLL_SIZE = 26;

/** No border: the line of NeverSink's layers that hide, which the game reads in his 7 files. */
const NO_BORDER = buildRule("SetBorderColor", ["0", "0", "0", "0"].map(bare));

/**
 * Whether a block names the scroll by its base type: exactly, or by a part of its name, which
 * the game looks for in the names. The rule goes in front of the first one: a block that takes
 * the scroll by a part of its name would take it before a block placed after it.
 */
function namesScroll(block: Block): boolean {
  return block.lines.some((line) => {
    if (line.keyword !== "BaseType") return false;
    const read = readNames(line.tail);
    if (read?.operator === "==") return read.names.includes(SCROLL);
    if (read?.operator === undefined || read.operator === "=")
      return read?.names.some((part) => SCROLL.includes(part)) ?? false;
    return false;
  });
}

/**
 * The look of the scroll. Shown: a common currency of the theme, its three colours, at the size
 * of NeverSink's block. Discreet: the text and the background of the same row, smaller and
 * with no border. Neither writes a sound, a beam or an icon, as in his file.
 */
function lookOf(answer: Scrolls, row: RowColours): readonly RuleLine[] {
  if (answer === "hide") return HIDDEN_LOOK;
  if (answer === "show") {
    const size = themedFontSize(NEVERSINK_SCROLL_SIZE) ?? NEVERSINK_SCROLL_SIZE;
    return withRowColours(
      [buildRule("SetFontSize", fontSizeValues(size))],
      row,
    );
  }
  return [
    buildRule("SetFontSize", fontSizeValues(DISCREET_SCROLL_SIZE)),
    buildRule("SetTextColor", colourValues(colourOf(row.text))),
    NO_BORDER,
    buildRule("SetBackgroundColor", colourValues(colourOf(row.background))),
  ];
}

/** A filter with the rule of the scrolls, and the names the rule had to leave out. */
export interface ScrollsRule {
  readonly file: FilterFile;
  readonly leftOut: readonly LeftOut[];
}

/**
 * The same filter with the Scrolls of Wisdom as the player asked for them, drawn in `row` (the
 * common currency of the theme). The file it is given is left as it was.
 *
 * `names` are the names the game reads in the file (rules.ts). A file that doesn't name the
 * scroll gets no block, and the name is reported: his blocks then decide, and nothing more is
 * hidden. The item class is a second condition, as he writes it: left out when the file doesn't
 * name it, the block takes the same items. An answer the questionnaire doesn't have is no
 * answer: no block.
 */
export function showScrolls(
  file: FilterFile,
  answer: Scrolls,
  row: RowColours,
  names: FileNames,
): ScrollsRule {
  if (!SCROLLS.includes(answer)) return { file, leftOut: [] };
  const classes = checkClasses([SCROLL_CLASS], names);
  const baseTypes = checkBaseTypes([SCROLL], names);
  const leftOut = [...classes.leftOut, ...baseTypes.leftOut];
  const first = file.entries.findIndex(
    (entry) =>
      entry.kind === "block" && !isOwnBlock(entry) && namesScroll(entry),
  );
  if (baseTypes.known.length === 0 || first === -1) return { file, leftOut };
  const exactly = (keyword: "Class" | "BaseType", known: readonly string[]) =>
    known.length > 0
      ? [buildRule(keyword, [bare("=="), ...known.map(quoted)])]
      : [];
  const block: Block = {
    kind: "block",
    keyword: answer === "hide" ? "Hide" : "Show",
    disabled: false,
    tail: ownTail("scrolls", answer),
    lines: [
      ...exactly("Class", classes.known),
      ...exactly("BaseType", baseTypes.known),
      ...lookOf(answer, row),
    ],
  };
  const entries: Entry[] = [
    ...file.entries.slice(0, first),
    block,
    EMPTY_LINE,
    ...file.entries.slice(first),
  ];
  return { file: { ...file, entries }, leftOut };
}
