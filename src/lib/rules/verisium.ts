// Verisium shown at every loot level (specs.md, Verisium): NeverSink sorts it by the size of its
// stack, and his strictest file hides the smallest ones, which a player of the last maps still
// picks up (the owner, on 2027-01-01).
//
// In front of a block of his that hides Verisium, a block of Filtersmith's shows what it would
// hide, with the look of the smallest stacks he still shows, the block of Verisium before it: the
// look he gives the small ones in the files that show them. It rests on what his file does and not on
// a loot level: where he shows every stack, nothing is written.
//
// Nothing of NeverSink's changes: his blocks stay where they are, line for line.
import { EMPTY_LINE } from "../parser/build";
import { readNames } from "../parser/names";
import type { Block, Entry, FilterFile } from "../parser/syntax";
import { isOwnBlock, ownTail } from "./own";

const VERISIUM = "Verisium";

/** Whether an entry is a block of NeverSink's turned on that decides of Verisium, and of it alone. */
function decidesOfVerisium(entry: Entry): entry is Block {
  if (entry.kind !== "block" || entry.disabled || isOwnBlock(entry))
    return false;
  if (entry.lines.some((line) => line.kind === "continue")) return false;
  const baseTypes = entry.lines.filter((line) => line.keyword === "BaseType");
  if (baseTypes.length !== 1) return false;
  const read = readNames(baseTypes[0].tail);
  return (
    read?.operator === "==" &&
    read.names.length === 1 &&
    read.names[0] === VERISIUM
  );
}

/**
 * The same filter with every stack of Verisium shown. The file it is given, already themed, is left
 * as it was; one that hides none is returned as it is. So is one whose block that hides stands
 * after none that shows: it gives no look to take, and the tests fail on the base.
 */
export function showVerisium(file: FilterFile): FilterFile {
  let shown: Block | undefined;
  const entries = file.entries.flatMap((entry): Entry[] => {
    if (!decidesOfVerisium(entry)) return [entry];
    if (entry.keyword === "Show") {
      shown = entry;
      return [entry];
    }
    if (!shown) return [entry];
    const block: Block = {
      kind: "block",
      keyword: "Show",
      disabled: false,
      tail: ownTail("verisium", "small stacks"),
      lines: [
        ...entry.lines.filter((line) => line.kind === "condition"),
        ...shown.lines.filter((line) => line.kind !== "condition"),
      ],
    };
    return [block, EMPTY_LINE, entry];
  });
  return entries.length === file.entries.length ? file : { ...file, entries };
}
