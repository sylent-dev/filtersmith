// The shape of a parsed `.filter` file (docs/technical-choices.md, Parser).
//
// The tree cuts the text and keeps every piece as written: the keyword of a line, what follows
// it, an indentation, a whole comment. Only two things are not kept as text, and the writer puts
// them back: the line ends (one for the whole file, `lineEnd`) and the `#` in front of each line
// of a block turned off (`disabled`). So a file that nothing changed comes back byte for byte.
// Typed values (the markers of a header, a colour, a font size) are read from these fields,
// never stored next to them: one source of truth.
//
// A tree built or changed by hand has rules the types don't hold, and the writer checks nothing:
// - no field holds a line end (`\n`, `\r\n`), nor a character the game may read as one where
//   the parser reads none (a `\r` alone, a vertical tab, a form feed, a line separator of
//   Unicode, a null): reading the tree back doesn't show these, and `writeChecked` refuses them;
// - an `indent` is made of spaces and tabs only, and starts with a tab in a block turned off;
// - a `tail` is empty, or starts with a space, a tab or `#`: ` 45`, never `45`;
// - a line outside a block that would read as a rule (`\tSetFontSize 40`) doesn't follow a block.
// The check of such a tree is to read it back: `parseFilter(writeFilter(tree))` must equal `tree`.
//
// In a tree read from a file, a `tail` is whatever the line holds after the keyword: several
// spaces or tabs, a comment after the value, a `\r` at its end in a file that mixes line ends.

/** The keywords that open a block (`Minimal` only in the filters of the Ruthless mode). */
export const BLOCK_KEYWORDS = ["Show", "Hide", "Minimal"] as const;

/**
 * The conditions of the official reference (https://www.pathofexile.com/item-filter/about, read
 * on 2026-12-19), as it writes them. A keyword missing here makes its line `unknown`: the test of
 * the base then names it, and it is added to the right list rather than guessed.
 */
export const CONDITION_KEYWORDS = [
  "AlternateQuality",
  "AlwaysShow",
  "AnyEnchantment",
  "ArchnemesisMod",
  "AreaLevel",
  "BaseArmour",
  "BaseDefencePercentile",
  "BaseEnergyShield",
  "BaseEvasion",
  "BaseType",
  "BaseWard",
  "BlightedMap",
  "Class",
  "Corrupted",
  "CorruptedMods",
  "DropLevel",
  "ElderItem",
  "ElderMap",
  "EnchantmentPassiveNode",
  "EnchantmentPassiveNum",
  "Exceptional",
  "Fated",
  "Foulborn",
  "FracturedItem",
  "GemLevel",
  "HasCruciblePassiveTree",
  "HasEaterOfWorldsImplicit",
  "HasEnchantment",
  "HasExplicitMod",
  "HasImplicitMod",
  "HasInfluence",
  "HasSearingExarchImplicit",
  "HasVaalUniqueMod",
  "Height",
  "Identified",
  "Imbued",
  "IsVaalUnique",
  "ItemLevel",
  "LinkedSockets",
  "MapTier",
  "MemoryStrands",
  "MirageMap",
  "Mirrored",
  "Quality",
  "Rarity",
  "Replica",
  "Scourged",
  "ShapedMap",
  "ShaperItem",
  "SocketGroup",
  "Sockets",
  "StackSize",
  "SynthesisedItem",
  "TransfiguredGem",
  "TwiceCorrupted",
  "UberBlightedMap",
  "UnidentifiedItemTier",
  "Vestigial",
  "WaystoneTier",
  "Width",
  "ZanaMemory",
] as const;

/** The actions of the official reference: what a block does to the items it matches. */
export const ACTION_KEYWORDS = [
  "CustomAlertSound",
  "CustomAlertSoundOptional",
  "DisableDropSound",
  "DisableDropSoundIfAlertSound",
  "EnableDropSound",
  "EnableDropSoundIfAlertSound",
  "MinimapIcon",
  "PlayAlertSound",
  "PlayAlertSoundPositional",
  "PlayEffect",
  "SetBackgroundColor",
  "SetBorderColor",
  "SetFontSize",
  "SetTextColor",
] as const;

export type BlockKeyword = (typeof BLOCK_KEYWORDS)[number];
export type ConditionKeyword = (typeof CONDITION_KEYWORDS)[number];
export type ActionKeyword = (typeof ACTION_KEYWORDS)[number];
/** The keyword of a line of the body of a block. */
export type RuleKeyword = ConditionKeyword | ActionKeyword | "Continue";

const CONDITIONS: ReadonlySet<string> = new Set(CONDITION_KEYWORDS);
const ACTIONS: ReadonlySet<string> = new Set(ACTION_KEYWORDS);

export function isConditionKeyword(
  keyword: string,
): keyword is ConditionKeyword {
  return CONDITIONS.has(keyword);
}

export function isActionKeyword(keyword: string): keyword is ActionKeyword {
  return ACTIONS.has(keyword);
}

/** `Class == "Bows" "Quivers"`: what an item must be for the block to apply. */
export interface ConditionLine {
  readonly kind: "condition";
  /** The white space before the keyword: a tab in NeverSink's files. */
  readonly indent: string;
  readonly keyword: ConditionKeyword;
  /** What follows the keyword, as written, its first space included: ` == "Bows" "Quivers"`. */
  readonly tail: string;
}

/** `SetFontSize 45`: what the block does to the item. */
export interface ActionLine {
  readonly kind: "action";
  readonly indent: string;
  readonly keyword: ActionKeyword;
  readonly tail: string;
}

/** `Continue`: the item goes on to the next blocks instead of stopping at this one. */
export interface ContinueLine {
  readonly kind: "continue";
  readonly indent: string;
  readonly keyword: "Continue";
  readonly tail: string;
}

/** A line of the body of a block. */
export type RuleLine = ConditionLine | ActionLine | ContinueLine;

/**
 * A block: its header line and the rule lines that follow it without a break. It ends before the
 * first line that isn't one of its rules (an empty line, a comment, another header). The lines
 * of a block turned off are held without their `#`.
 */
export interface Block {
  readonly kind: "block";
  readonly keyword: BlockKeyword;
  /**
   * A block turned off: `#Show`, and every line of its body commented out the same way, `#` then
   * the line, which starts with a tab. The game ignores it; the severities differ by such blocks.
   */
  readonly disabled: boolean;
  /** What follows the keyword on the header line, as written: ` # %D7 $type->gold $tier->stack3`. */
  readonly tail: string;
  readonly lines: readonly RuleLine[];
}

/** A line of spaces and tabs, or of nothing. */
export interface EmptyLine {
  readonly kind: "empty";
  readonly text: string;
}

/**
 * The title of a section, `# [[0100]] Gold`, or of one of its sub-sections,
 * `#   [0301] Crafting and Chancing Bases`. NeverSink writes each one twice: in the table of
 * contents at the top of the file, then above its blocks, between two lines of `=` or `-`.
 */
export interface SectionLine {
  readonly kind: "section";
  /** The white space between `#` and the brackets. */
  readonly indent: string;
  /** 1: a section, in double brackets; 2: a sub-section, in single brackets. */
  readonly level: 1 | 2;
  /** The four digits between the brackets: `0100`. */
  readonly id: string;
  /** What follows the brackets, as written: ` Gold`. */
  readonly tail: string;
}

/** Any other comment outside a block, `#` included: the header of the file, a note. */
export interface CommentLine {
  readonly kind: "comment";
  readonly text: string;
}

/**
 * A line the parser doesn't understand where it stands: a keyword it doesn't know, a rule that no
 * block owns. Kept as written, and never touched by the theme.
 */
export interface UnknownLine {
  readonly kind: "unknown";
  readonly text: string;
}

/** A piece of a file: a block, or a line outside the blocks. */
export type Entry = Block | EmptyLine | SectionLine | CommentLine | UnknownLine;

export interface FilterFile {
  /** The line end of the file: `\r\n` only when every line ends with it. */
  readonly lineEnd: "\n" | "\r\n";
  /** Whether the last line ends with a line end, as NeverSink's files do. */
  readonly endsWithLineEnd: boolean;
  readonly entries: readonly Entry[];
}
