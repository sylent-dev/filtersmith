// The bases worth crafting on, hidden when the player doesn't craft (specs.md, Do you craft?).
//
// NeverSink shows, before the ordinary gear of the maps, the normal and magic bases of a high
// item level, which only a player who crafts needs: in 1.0.1a, his two tiers of item level 82
// and three wands of item level 81. In front of each of these blocks that is turned on,
// Filtersmith adds a copy of its conditions that hides: it takes only what that block would show
// as a craft base, and only where the loot level shows it. His economy bases (the bases that
// sell), the jewellery and the bases to chance are other categories, out of its reach.
//
// What the gear the build doesn't use leaves shown stays shown here too: an item with a socket
// or some quality, and an item the game always shows (hide.ts, `KEPT`). It stops at his block,
// shown as a craft base.
//
// Nothing of NeverSink's changes: his blocks stay where they are, line for line.
import { EMPTY_LINE } from "../parser/build";
import { isType, readMarkers } from "../parser/markers";
import type { Block, Entry, FilterFile } from "../parser/syntax";
import { KEPT } from "./hide";
import { HIDDEN_LOOK } from "./look";
import { ownTail } from "./own";

/**
 * The categories (`$type`) of the craft bases of the maps: by tiers of base types, and the extra
 * bases he picks by hand. Their blocks that ask for an item level are the craft bases of a high
 * item level; the others are the ordinary gear (hide.ts).
 */
export const CRAFT_TYPES: readonly (readonly string[])[] = [
  ["endgame", "normalcraft", "any"],
  ["endgame", "normalcraft", "extra"],
];

/**
 * A block of NeverSink, turned on, that shows craft bases of a high item level and stops them:
 * one of the craft categories, with a condition on the item level.
 */
export function isHighLevelCraft(entry: Entry): entry is Block {
  if (entry.kind !== "block" || entry.keyword !== "Show" || entry.disabled)
    return false;
  // A block of Filtersmith's has no category: it is never taken for one of his.
  if (entry.lines.some((line) => line.kind === "continue")) return false;
  const { type } = readMarkers(entry.tail);
  if (!CRAFT_TYPES.some((path) => isType(type, path))) return false;
  return entry.lines.some((line) => line.keyword === "ItemLevel");
}

/** The block that hides what `block` shows, named by its tier. */
function hideBlockOf(block: Block): Block {
  const { tier } = readMarkers(block.tail);
  return {
    kind: "block",
    keyword: "Hide",
    disabled: false,
    tail: ownTail("craft", tier ?? "untiered"),
    lines: [
      ...KEPT,
      ...block.lines.filter((line) => line.kind === "condition"),
      ...HIDDEN_LOOK,
    ],
  };
}

/**
 * The same filter with the bases worth crafting on of a high item level hidden: a block that
 * hides in front of each of NeverSink's blocks of them turned on. The file it is given is left
 * as it was; one with none of these blocks turned on (Uber Plus Strict) is returned as it is.
 */
export function hideCraftBases(file: FilterFile): FilterFile {
  const entries = file.entries.flatMap((entry): Entry[] =>
    isHighLevelCraft(entry) ? [hideBlockOf(entry), EMPTY_LINE, entry] : [entry],
  );
  return entries.length === file.entries.length ? file : { ...file, entries };
}
