// A `.filter` text into blocks and lines (syntax.ts). Nothing is dropped or normalised: a line
// the parser doesn't understand is kept as `unknown`, so that write.ts gives the text back.
import {
  ACTION_KEYWORDS,
  BLOCK_KEYWORDS,
  CONDITION_KEYWORDS,
  type ActionKeyword,
  type BlockKeyword,
  type ConditionKeyword,
  type Entry,
  type FilterFile,
  type RuleLine,
} from "./syntax";

// A line never holds its line end, but it may hold a stray `\r` (a file that mixes line ends) or
// a Unicode line separator, which `.` doesn't match: hence the `s` flag on the patterns that
// capture the rest of a line. Without it, such a line would be read as `unknown`.

const EMPTY = /^[ \t\r]*$/;
const COMMENT = /^[ \t]*#/;
/** A keyword ends where the line does, or at a space, a tab or a comment: `Show-1` isn't `Show`. */
const KEYWORD_END = "(?=[ \\t\\r#]|$)";
/** The header of a block: an optional `#` (turned off), the keyword, then anything. */
const HEADER = new RegExp(
  `^(#?)(${BLOCK_KEYWORDS.join("|")})${KEYWORD_END}(.*)$`,
  "s",
);
/** A rule: an indentation, a keyword, then anything. Its keyword is looked up afterwards. */
const RULE = new RegExp(`^([ \\t]*)([A-Za-z]+)${KEYWORD_END}(.*)$`, "s");
/** A section title: `#`, white space, four digits in double or single brackets, then its name. */
const SECTION = /^#([ \t]*)(?:\[\[(\d{4})\]\]|\[(\d{4})\])(?=[ \t\r]|$)(.*)$/s;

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

  const entries: Entry[] = [];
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
      entries.push({
        kind: "block",
        keyword: keyword as BlockKeyword,
        disabled: open.disabled,
        tail,
        lines: open.rules,
      });
    } else {
      entries.push(readLooseLine(line));
    }
  }
  return { lineEnd, endsWithLineEnd, entries };
}

/** A line outside a block. A rule found here belongs to no block: `unknown`. */
function readLooseLine(line: string): Exclude<Entry, { kind: "block" }> {
  if (EMPTY.test(line)) return { kind: "empty", text: line };
  const section = SECTION.exec(line);
  if (section) {
    const [, indent, double, single, tail] = section;
    return double === undefined
      ? { kind: "section", indent, level: 2, id: single, tail }
      : { kind: "section", indent, level: 1, id: double, tail };
  }
  if (COMMENT.test(line)) return { kind: "comment", text: line };
  return { kind: "unknown", text: line };
}

/**
 * A line of the body of a block, or nothing when the line isn't one: the body ends there.
 *
 * In a block turned off, a rule is `#`, a tab, then the rule, the one shape NeverSink writes:
 * turning a block off is its convention, not the game's, and a looser reading would take a
 * comment that starts with a keyword (`# Class of the weapons below`) for a rule.
 */
function readRule(line: string, disabled: boolean): RuleLine | undefined {
  if (disabled && !line.startsWith("#\t")) return undefined;
  const match = RULE.exec(disabled ? line.slice(1) : line);
  if (!match) return undefined;
  const [, indent, keyword, tail] = match;
  if (keyword === "Continue")
    return { kind: "continue", indent, keyword, tail };
  if (isCondition(keyword)) return { kind: "condition", indent, keyword, tail };
  if (isAction(keyword)) return { kind: "action", indent, keyword, tail };
  return undefined;
}
