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
 * The text of a tree built or changed by hand (a theme, a header, the rules of the profile), once
 * read back as that very tree.
 *
 * It throws rather than give a text that reads as another tree: the game would then read other
 * lines than the ones Filtersmith built (a block more, a value glued to its keyword, a comment
 * that turns a block off), and nothing would show it before a drop is missed.
 */
export function writeChecked(file: FilterFile): string {
  const text = writeFilter(file);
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
  const [line] = linesOf(written.entries[at]);
  return `entry ${at + 1} of ${written.entries.length}, ${JSON.stringify(line.slice(0, QUOTED))}`;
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
