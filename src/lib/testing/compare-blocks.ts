// What an update of NeverSink changes in the blocks of a file, for `npm run compare:base`
// (docs/technical-choices.md, NeverSink's base): the blocks gone, new and moved, those turned on or
// off, and the lines of the others, where `git diff` shows lines of a thousand names.
//
// A block is known by its markers, its category and its tier (`uniques t3`), which no two blocks
// of a file shared from 1.0.1a to 1.0.3a. Should two share them, they are told by their order.
import { readMarkers } from "../parser/markers";
import { readNames } from "../parser/names";
import type { Block, FilterFile, RuleLine } from "../parser/syntax";
import { blocksOf } from "./neversink";

export interface BlockChange {
  readonly kind: "gone" | "new" | "moved" | "state" | "line";
  /** The block, by its markers: `fragments->generic s`. */
  readonly block: string;
  /** What changed: `Show → off (Show)`, `BaseType: + Bat Idol; − Sacred Bloom`. */
  readonly detail: string;
}

/** The category and the tier of a block: `uniques t3`; its header without them. */
export function nameOf(block: Block): string {
  const { type, tier } = readMarkers(block.tail);
  const name = [type?.join("->"), tier].filter(Boolean).join(" ");
  return name || block.tail.trim() || "a block with no header";
}

/** The blocks of a file by their name, in its order. */
function byName(file: FilterFile): Map<string, Block> {
  const named = new Map<string, Block>();
  for (const block of blocksOf(file)) {
    const name = nameOf(block);
    let key = name;
    for (let count = 2; named.has(key); count++) key = `${name} (${count})`;
    named.set(key, block);
  }
  return named;
}

const stateOf = (block: Block): string =>
  block.disabled ? `off (${block.keyword})` : block.keyword;

/** The names in an order that changed places: all but the longest run that kept its order. */
function movedAmong(
  former: readonly string[],
  latter: readonly string[],
): Set<string> {
  const rank = new Map(latter.map((name, index) => [name, index]));
  // For each name, the longest run that ends with it, and the name before it in that run.
  const runs: { name: string; length: number; before: number }[] = [];
  for (const name of former) {
    let before = -1;
    for (const [index, run] of runs.entries())
      if (
        rank.get(run.name)! < rank.get(name)! &&
        (before === -1 || run.length > runs[before].length)
      )
        before = index;
    runs.push({
      name,
      length: before === -1 ? 1 : runs[before].length + 1,
      before,
    });
  }
  const moved = new Set(former);
  let index = runs.reduce(
    (best, run, one) =>
      best === -1 || run.length > runs[best].length ? one : best,
    -1,
  );
  for (; index !== -1; index = runs[index].before)
    moved.delete(runs[index].name);
  return moved;
}

/** `+ Bat Idol; − Sacred Bloom`: the names a line gains and loses. */
function namesMoved(former: readonly string[], latter: readonly string[]) {
  const gained = latter.filter((name) => !former.includes(name));
  const lost = former.filter((name) => !latter.includes(name));
  return [
    ...(gained.length > 0 ? [`+ ${gained.join(", ")}`] : []),
    ...(lost.length > 0 ? [`− ${lost.join(", ")}`] : []),
  ].join("; ");
}

/** The lines of a keyword in a block, as one text: `>= 65 and <= 75`. */
const textOf = (lines: readonly RuleLine[]): string =>
  lines.map((line) => line.tail.trim() || "written").join(" and ") || "none";

/** What the lines of a block that changed became, a detail for each keyword. */
function linesChanged(former: Block, latter: Block): string[] {
  const keywords = new Set(
    [...former.lines, ...latter.lines].map((line) => line.keyword),
  );
  return [...keywords].flatMap((keyword) => {
    const [one, other] = [former, latter].map((block) =>
      block.lines.filter((line) => line.keyword === keyword),
    );
    const [before, after] = [textOf(one), textOf(other)];
    if (before === after) return [];
    const [names, latterNames] = [one, other].map((lines) =>
      lines.length === 1 ? readNames(lines[0].tail) : undefined,
    );
    if (
      (keyword === "BaseType" || keyword === "Class") &&
      names &&
      latterNames &&
      names.operator === latterNames.operator
    ) {
      const moved = namesMoved(names.names, latterNames.names);
      // The same names in another order say the same.
      return moved ? [`${keyword}: ${moved}`] : [];
    }
    return [`${keyword}: ${before} → ${after}`];
  });
}

/** What changed between two versions of a file, in the order of the blocks of the latter. */
export function compareBlocks(
  former: FilterFile,
  latter: FilterFile,
): BlockChange[] {
  const [before, after] = [byName(former), byName(latter)];
  const [names, latterNames] = [[...before.keys()], [...after.keys()]];
  const moved = movedAmong(
    names.filter((name) => after.has(name)),
    latterNames.filter((name) => before.has(name)),
  );
  // A place is told by the last block before it that both versions hold at the same rank among
  // the others: a block that moved says nothing of where its neighbour went.
  const placeIn = (list: readonly string[], name: string): string => {
    const still = list
      .slice(0, list.indexOf(name))
      .findLast((one) => before.has(one) && after.has(one) && !moved.has(one));
    return still === undefined ? "first" : `after ${still}`;
  };
  const changes: BlockChange[] = names
    .filter((name) => !after.has(name))
    .map((name) => ({
      kind: "gone",
      block: name,
      detail: `${stateOf(before.get(name)!)}, ${placeIn(names, name)}`,
    }));
  for (const [name, block] of after) {
    const known = before.get(name);
    if (!known) {
      changes.push({
        kind: "new",
        block: name,
        detail: `${stateOf(block)}, ${placeIn(latterNames, name)}`,
      });
      continue;
    }
    if (moved.has(name))
      changes.push({
        kind: "moved",
        block: name,
        detail: `${placeIn(names, name)} → ${placeIn(latterNames, name)}`,
      });
    if (stateOf(known) !== stateOf(block))
      changes.push({
        kind: "state",
        block: name,
        detail: `${stateOf(known)} → ${stateOf(block)}`,
      });
    const details = linesChanged(known, block);
    // The markers draw the block: its style gives its row in a theme (themes/rows.ts).
    if (known.tail.trim() !== block.tail.trim())
      details.unshift(`header: ${known.tail.trim()} → ${block.tail.trim()}`);
    for (const detail of details)
      changes.push({ kind: "line", block: name, detail });
  }
  return changes;
}
