// The rule lines written by Filtersmith (the theme, the rules of the profile), the way NeverSink
// writes his: a tab, the keyword, a space before each value. Every line that isn't read from a
// file is made here, so that no consumer writes an indentation or a tail by hand (syntax.ts: a
// tail without its first space, `45`, would write `SetFontSize45`).
import {
  isConditionKeyword,
  type EmptyLine,
  type RuleKeyword,
  type RuleLine,
} from "./syntax";
import { writeValues, type Value } from "./values";

/** A value written as it is: an operator, a number, `True`. */
export const bare = (text: string): Value => ({ text, quoted: false });

/** A value written between quotes: the name of an item class or of a base type. */
export const quoted = (text: string): Value => ({ text, quoted: true });

/** The empty line after a block Filtersmith adds, as NeverSink leaves one after each of his. */
export const EMPTY_LINE: EmptyLine = { kind: "empty", text: "" };

/** The indentation of every rule of the base, which also suits a block turned off. */
const INDENT = "\t";

/** A new rule line: `buildRule("SetFontSize", fontSizeValues(45))` → `\tSetFontSize 45`. */
export function buildRule(
  keyword: RuleKeyword,
  values: readonly Value[],
): RuleLine {
  const tail = writeValues(values);
  if (keyword === "Continue")
    return { kind: "continue", indent: INDENT, keyword, tail };
  if (isConditionKeyword(keyword))
    return { kind: "condition", indent: INDENT, keyword, tail };
  return { kind: "action", indent: INDENT, keyword, tail };
}

/**
 * A line with other values: its keyword and its indentation stay, and its tail is written anew,
 * so what the line held after its values (a comment) goes with them.
 */
export function withValues<Line extends RuleLine>(
  line: Line,
  values: readonly Value[],
): Line {
  return { ...line, tail: writeValues(values) };
}
