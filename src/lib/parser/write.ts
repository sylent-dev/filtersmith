// A parsed filter back into text: the fields of the tree put end to end (syntax.ts).
import type { FilterFile, Item } from "./syntax";

export function writeFilter(file: FilterFile): string {
  const lines = file.items.flatMap(linesOf);
  return lines.join(file.lineEnd) + (file.endsWithLineEnd ? file.lineEnd : "");
}

function linesOf(item: Item): string[] {
  if (item.kind !== "block") return [item.text];
  // A block turned off has every one of its lines commented out.
  const prefix = item.disabled ? "#" : "";
  return [
    prefix + item.keyword + item.tail,
    ...item.lines.map(
      (line) => prefix + line.indent + line.keyword + line.tail,
    ),
  ];
}
