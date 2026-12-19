// A parsed filter back into text: the fields of the tree put end to end (syntax.ts).
// `writeFilter` checks nothing; `writeChecked` is for a tree built or changed by hand, whose
// rules are in syntax.ts.
import { parseFilter } from "./parse";
import { sameTree } from "./same";
import type { Entry, FilterFile } from "./syntax";

export function writeFilter(file: FilterFile): string {
  const lines = file.entries.flatMap(linesOf);
  return lines.join(file.lineEnd) + (file.endsWithLineEnd ? file.lineEnd : "");
}

/**
 * What the parser keeps inside a line and the game may read as the end of one: a `\r` that no
 * `\n` follows, and the other characters that end a line somewhere (a vertical tab, a form feed,
 * the line separators of Unicode) or a text (a null). The read-back can't see them: the parser
 * cuts the lines at `\n` and `\r\n` only, when it reads as when it reads back.
 */
const STRAY_LINE_END = /\r(?!\n)|[\0\v\f\u0085\u2028\u2029]/;

/**
 * The text of a tree built or changed by hand (a theme, a header, the rules of the profile), once
 * read back as that very tree.
 *
 * It throws rather than give a text that reads as another tree: the game would then read other
 * lines than the ones Filtersmith built (a block more, a value glued to its keyword, a comment
 * that turns a block off), and nothing would show it before a drop is missed. It throws too for
 * a character that the game may read as the end of a line where the parser reads none.
 *
 * What it doesn't prove: that the game reads a line as the parser does when the parser doesn't
 * understand it (an `unknown` line, which nothing builds), nor that the value of a rule is one
 * the game accepts, which is the work of what builds the rule (build.ts, values.ts).
 */
export function writeChecked(file: FilterFile): string {
  const text = writeFilter(file);
  const stray = STRAY_LINE_END.exec(text);
  if (stray) {
    const line = text.slice(0, stray.index).split("\n").length;
    throw new Error(
      `This filter holds a character the game may read as the end of a line (${JSON.stringify(stray[0])}, line ${line}): the file isn't given.`,
    );
  }
  const difference = differenceOf(parseFilter(text), file);
  if (difference !== undefined) {
    throw new Error(
      `This filter doesn't read back as it was built (${difference}): the file isn't given.`,
    );
  }
  return text;
}

/** How long a line is quoted in an error: a line of names of the base is 1,900 characters. */
const QUOTED = 120;

/** Where the tree read from the text first differs from the tree written, or nothing. */
function differenceOf(
  read: FilterFile,
  written: FilterFile,
): string | undefined {
  if (sameTree(read, written)) return undefined;
  const at = written.entries.findIndex(
    (entry, index) => !sameTree(entry, read.entries[index]),
  );
  if (at === -1) {
    return read.entries.length === written.entries.length
      ? "its line ends"
      : `${read.entries.length} entries read for ${written.entries.length} written`;
  }
  const line = lineAtFault(written.entries[at], read.entries.at(at));
  return `entry ${at + 1} of ${written.entries.length}, ${JSON.stringify(line.slice(0, QUOTED))}`;
}

/**
 * The line of an entry that the text doesn't give back: its first line, or, in a block whose
 * header is read as written, the first rule that isn't, so that the error of a block of fifteen
 * rules names the one to look at.
 */
function lineAtFault(written: Entry, read: Entry | undefined): string {
  const lines = linesOf(written);
  if (written.kind !== "block" || read?.kind !== "block") return lines[0];
  const { lines: rules, ...header } = written;
  const { lines: readRules, ...readHeader } = read;
  if (!sameTree(header, readHeader)) return lines[0];
  const at = rules.findIndex(
    (rule, index) => !sameTree(rule, readRules[index]),
  );
  // No rule differs when the text gives the block more rules than it was built with.
  return at === -1 ? lines[0] : lines[at + 1];
}

function linesOf(entry: Entry): string[] {
  if (entry.kind === "section") {
    const [open, close] = entry.level === 1 ? ["[[", "]]"] : ["[", "]"];
    return ["#" + entry.indent + open + entry.id + close + entry.tail];
  }
  if (entry.kind !== "block") return [entry.text];
  // A block turned off has every one of its lines commented out.
  const prefix = entry.disabled ? "#" : "";
  return [
    prefix + entry.keyword + entry.tail,
    ...entry.lines.map(
      (line) => prefix + line.indent + line.keyword + line.tail,
    ),
  ];
}
