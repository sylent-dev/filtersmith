// A parsed filter back into text: the fields of the tree put end to end (syntax.ts). Nothing is
// checked here: the rules of a tree built by hand are in syntax.ts.
import type { Entry, FilterFile } from "./syntax";

export function writeFilter(file: FilterFile): string {
  const lines = file.entries.flatMap(linesOf);
  return lines.join(file.lineEnd) + (file.endsWithLineEnd ? file.lineEnd : "");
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
