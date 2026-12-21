// The blocks Filtersmith adds to NeverSink's file, told from his by their header (specs.md, Where
// the rules go): every rule marks its blocks the same way.
import type { Entry, FilterFile } from "../parser/syntax";

/** What starts the header of every block Filtersmith adds: `Show # Filtersmith: …`. */
export const OWN_BLOCK = " # Filtersmith: ";

/** Whether an entry is a block Filtersmith added, not one of NeverSink's. */
export function isOwnBlock(entry: Entry): boolean {
  return entry.kind === "block" && entry.tail.startsWith(OWN_BLOCK);
}

/** What Filtersmith's blocks do in a file: the header of the file says it (header.ts). */
export interface OwnBlocks {
  /** Some of them show an item: the rares of the build, highlighted. */
  readonly show: boolean;
  /** Some of them hide an item: the gear the build doesn't use. */
  readonly hide: boolean;
}

/**
 * What Filtersmith's blocks do in a file; neither, for the file of the suggested answers. A
 * block turned off does nothing: no rule writes one.
 */
export function ownBlocksOf(file: FilterFile): OwnBlocks {
  const has = (keyword: "Show" | "Hide"): boolean =>
    file.entries.some(
      (entry) =>
        isOwnBlock(entry) &&
        entry.kind === "block" &&
        !entry.disabled &&
        entry.keyword === keyword,
    );
  return { show: has("Show"), hide: has("Hide") };
}
