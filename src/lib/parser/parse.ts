// A `.filter` text into blocks and lines (syntax.ts). Nothing is dropped or normalised: a line
// the parser doesn't understand is kept as `unknown`, so that write.ts gives the text back.
import {
  ACTION_KEYWORDS,
  BLOCK_KEYWORDS,
  CONDITION_KEYWORDS,
  type ActionKeyword,
  type BlockKeyword,
  type CommentLine,
  type ConditionKeyword,
  type EmptyLine,
  type FilterFile,
  type Item,
  type RuleLine,
  type UnknownLine,
} from "./syntax";

// The `s` flag everywhere: `.` must also match a stray `\r`, or a line would match no pattern.
const EMPTY = /^[ \t\r]*$/;
const COMMENT = /^[ \t]*#/;
/** The header of a block: an optional `#` (turned off), the keyword, then anything. */
const HEADER = new RegExp(
  `^(#?)(${BLOCK_KEYWORDS.join("|")})(?![A-Za-z0-9_])(.*)$`,
  "s",
);
/** A rule: an indentation, a keyword, then anything. Its keyword is looked up afterwards. */
const RULE = /^([ \t]*)([A-Za-z]+)(?![A-Za-z0-9_])(.*)$/s;

const CONDITIONS: ReadonlySet<string> = new Set(CONDITION_KEYWORDS);
const ACTIONS: ReadonlySet<string> = new Set(ACTION_KEYWORDS);

function isCondition(keyword: string): keyword is ConditionKeyword {
  return CONDITIONS.has(keyword);
}

function isAction(keyword: string): keyword is ActionKeyword {
  return ACTIONS.has(keyword);
}

export function parseFilter(text: string): FilterFile {
  // `\r\n` only when no line ends with a bare `\n`: in a file that mixes both, the lines are
  // cut at `\n` and each `\r` stays in its line, so that every line is still seen on its own.
  const lineEnd =
    text.includes("\r\n") && !/(^|[^\r])\n/.test(text) ? "\r\n" : "\n";
  const lines = text.split(lineEnd);
  const endsWithLineEnd = lines.length > 1 && lines.at(-1) === "";
  if (endsWithLineEnd) lines.pop();

  const items: Item[] = [];
  // The block whose body is being read, with the array its rules go to.
  let open: { disabled: boolean; rules: RuleLine[] } | undefined;
  for (const line of lines) {
    if (open) {
      const rule = readRule(line, open.disabled);
      if (rule) {
        open.rules.push(rule);
        continue;
      }
      open = undefined;
    }
    const header = HEADER.exec(line);
    if (header) {
      const [, hash, keyword, tail] = header;
      open = { disabled: hash === "#", rules: [] };
      items.push({
        kind: "block",
        keyword: keyword as BlockKeyword,
        disabled: open.disabled,
        tail,
        lines: open.rules,
      });
    } else {
      items.push(readLooseLine(line));
    }
  }
  return { lineEnd, endsWithLineEnd, items };
}

/** A line outside a block. A rule found here belongs to no block: `unknown`. */
function readLooseLine(line: string): EmptyLine | CommentLine | UnknownLine {
  if (EMPTY.test(line)) return { kind: "empty", text: line };
  if (COMMENT.test(line)) return { kind: "comment", text: line };
  return { kind: "unknown", text: line };
}

/**
 * A line of the body of a block, or nothing when the line isn't one: the body ends there. In a
 * block turned off, a rule is written `#` then the rule; any other line ends the body.
 */
function readRule(line: string, disabled: boolean): RuleLine | undefined {
  if (disabled && !line.startsWith("#")) return undefined;
  const match = RULE.exec(disabled ? line.slice(1) : line);
  if (!match) return undefined;
  const [, indent, keyword, tail] = match;
  if (keyword === "Continue")
    return { kind: "continue", indent, keyword, tail };
  if (isCondition(keyword)) return { kind: "condition", indent, keyword, tail };
  if (isAction(keyword)) return { kind: "action", indent, keyword, tail };
  return undefined;
}
