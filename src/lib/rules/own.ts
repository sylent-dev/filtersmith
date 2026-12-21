// The blocks Filtersmith adds to NeverSink's file, told from his by their header (specs.md, Where
// the rules go): every rule marks its blocks the same way.
import type { Entry } from "../parser/syntax";

/** What starts the header of every block Filtersmith adds: `Show # Filtersmith: …`. */
export const OWN_BLOCK = " # Filtersmith: ";

/** Whether an entry is a block Filtersmith added, not one of NeverSink's. */
export function isOwnBlock(entry: Entry): boolean {
  return entry.kind === "block" && entry.tail.startsWith(OWN_BLOCK);
}
