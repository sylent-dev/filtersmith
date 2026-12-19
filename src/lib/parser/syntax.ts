// The shape of a parsed `.filter` file (docs/technical-choices.md, Parser).
//
// The tree is a partition of the text: every character of the file belongs to exactly one field
// (a keyword, what follows it, an indentation, a whole line), so writing the tree back is a
// concatenation, and a file that nothing changed comes back byte for byte. Typed values (the
// markers of a header, a colour, a font size) are read from these fields, never stored next to
// them: one source of truth.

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
 * first line that isn't one of its rules (an empty line, a comment, another header).
 */
export interface Block {
  readonly kind: "block";
  readonly keyword: BlockKeyword;
  /**
   * A block turned off: `#Show`, and every line of its body commented out the same way (`#` then
   * the line). The game ignores it; FilterBlade and the severities turn such blocks on.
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

/** A comment outside a block, `#` included: the header of the file, a section title, a note. */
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

export type Item = Block | EmptyLine | CommentLine | UnknownLine;

export interface FilterFile {
  /** The line end of the file: `\r\n` only when every line ends with it. */
  readonly lineEnd: "\n" | "\r\n";
  /** Whether the last line ends with a line end, as NeverSink's files do. */
  readonly endsWithLineEnd: boolean;
  readonly items: readonly Item[];
}
