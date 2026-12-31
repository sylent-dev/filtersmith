// The items the player pasted (specs.md, Your items): every item of the same base and rarity
// stands out, in every file of the pack, whatever the loot level, by one block per item at the
// top of the file, before every block of NeverSink and of the other rules.
//
// The names a block writes are those of the table of the bases, never those the profile holds:
// the profile comes from the storage of a browser, and a name the table doesn't hold (a base a
// patch took away, a value written by anything else) is left out and reported, so that the
// filter never names a base that doesn't exist (decided by the owner on 2026-12-22).
import { basesNamed, plainBase, type BaseTable } from "../items/bases";
import { sameItem, type ItemRarity, type PastedItem } from "../items/list";
import { bare, buildRule, EMPTY_LINE, quoted } from "../parser/build";
import type { Rarity } from "../parser/rarity";
import {
  fontSizeValues,
  minimapIconValues,
  playEffectValues,
  type Beam,
  type Icon,
} from "../parser/style";
import type { Block, Entry, FilterFile, RuleLine } from "../parser/syntax";
import { withRowColours } from "../themes/apply";
import type { RowColours } from "../themes/theme";
import { ownTail } from "./own";

/** The size of a pasted item: the largest the game draws, which the themes keep (45). */
export const ITEM_SIZE = 45;

/**
 * The sound NeverSink gives most of his drops of a red beam (23 of his 44 blocks in Regular,
 * 1.0.1a), at his volume.
 */
const ITEM_SOUND = ["1", "300"] as const;

/**
 * A lasting red beam, as NeverSink's best drops under the S tier, whose red the theme keeps:
 * orange, green and red were compared in the game by the owner, who chose red on 2026-12-24. The crescent of the icon tells the item apart.
 */
const ITEM_BEAM: Beam = { colour: "Red", temporary: false };

/**
 * The largest minimap icon, red as the beam, in a shape NeverSink doesn't use in his 7 files
 * (1.0.1a): the crescent, the least like his diamonds and kites (decided by the owner on
 * 2026-12-22).
 */
export const ITEM_ICON: Icon = { size: 0, colour: "Red", shape: "Moon" };

/** The rarities of the filter a pasted item names; none for what stands out whatever its rarity. */
export const RARITY_CONDITION: Readonly<Record<ItemRarity, readonly Rarity[]>> =
  {
    "normal-magic": ["Normal", "Magic"],
    rare: ["Rare"],
    unique: ["Unique"],
    currency: [],
    gem: [],
    quest: [],
  };

/** The words before the base, in the header of a block and in the header of the file. */
const RARITY_WORDS: Readonly<Record<ItemRarity, string>> = {
  "normal-magic": "normal or magic ",
  rare: "rare ",
  unique: "unique ",
  currency: "",
  gem: "",
  quest: "",
};

/**
 * A name in the words of a comment, plain ASCII as the header of the file (header.ts): the
 * accents taken off (`Legacy of Mjölner` → `Legacy of Mjolner`), every other character that
 * isn't printable ASCII written `?`. The profile may hold anything; the `BaseType` of the block
 * writes the name of the table as it is.
 */
function asciiOf(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .replace(/[^\x20-\x7e]/g, "?")
    .trim();
}

/**
 * An item as the header of a block and the header of the file name it, in plain ASCII: `rare
 * Gothic Quarterstaff`, `normal or magic Gemini Bow`, `Omen of Chance`, `rare Chain Vestments or
 * Mail Vestments`. The header of the file cuts what is wider than an answer (header.ts), which
 * only a name no base has can reach.
 */
export function itemWords(item: PastedItem): string {
  return `${RARITY_WORDS[item.rarity]}${item.bases.map(asciiOf).join(" or ")}`;
}

/**
 * The bases of an item as the table writes them (`own`), and every name its block writes: those,
 * and the base a runeforged one is made from. A stored name is looked up whatever its capitals,
 * which an update of the table may change (NeverSink's `Fist of Kalguur`), and written as the
 * table writes it. The rest is left out: a name the table no longer has, or one it refuses (a
 * waystone, whose tier matters).
 */
function namesOf(
  table: BaseTable,
  item: PastedItem,
): { readonly own: readonly string[]; readonly names: readonly string[] } {
  const own: string[] = [];
  const names: string[] = [];
  const add = (list: string[], name: string) => {
    if (!list.includes(name)) list.push(name);
  };
  for (const stored of item.bases) {
    const base = basesNamed(table, "en", stored).find(
      (one) => one.kind === "accepted",
    );
    if (base === undefined) continue;
    add(own, base.english);
    add(names, base.english);
    const plain = plainBase(table, base.english);
    if (plain?.kind === "accepted") add(names, plain.english);
  }
  return { own, names };
}

/**
 * What the block of an item names beside the bases of the item: the bases its runeforged ones are
 * made from, which the page says stand out too.
 */
export function plainBasesOf(
  table: BaseTable,
  item: PastedItem,
): readonly string[] {
  const { own, names } = namesOf(table, item);
  return names.filter((name) => !own.includes(name));
}

/** The block of an item: its rarity, its bases, and the look of a pasted item. */
function blockOf(
  item: PastedItem,
  names: readonly string[],
  row: RowColours,
): Block {
  const rarities = RARITY_CONDITION[item.rarity];
  const conditions: RuleLine[] = [
    ...(rarities.length > 0 ? [buildRule("Rarity", rarities.map(bare))] : []),
    buildRule("BaseType", [bare("=="), ...names.map(quoted)]),
  ];
  const look = withRowColours(
    [...conditions, buildRule("SetFontSize", fontSizeValues(ITEM_SIZE))],
    row,
  );
  return {
    kind: "block",
    keyword: "Show",
    disabled: false,
    tail: ownTail("items", itemWords(item)),
    lines: [
      ...look,
      buildRule("PlayAlertSound", ITEM_SOUND.map(bare)),
      buildRule("PlayEffect", playEffectValues(ITEM_BEAM)),
      buildRule("MinimapIcon", minimapIconValues(ITEM_ICON)),
    ],
  };
}

/**
 * Where the blocks of the items go: after NeverSink's header and his table of contents, before
 * the title of the section of the first block (`[[0100]] Gold`) and the rulers around it; with
 * no section before the first block, right before it; at the end of a file with no block.
 */
function placeOf(entries: readonly Entry[]): number {
  // Any block, NeverSink's or one a rule wrote in front of his: the items come before them all.
  const first = entries.findIndex((entry) => entry.kind === "block");
  if (first === -1) return entries.length;
  let at = first;
  for (let index = first - 1; index >= 0; index--) {
    const entry = entries[index];
    if (entry.kind === "section" && entry.level === 1) {
      at = index;
      break;
    }
  }
  if (at === first) return first;
  while (at > 0 && entries[at - 1].kind === "comment") at--;
  return at;
}

/** The items of a profile once read in the table: what a filter holds of them. */
export interface ItemsRead {
  /**
   * The items a block is written for, in its order, as the block names them: the bases of the
   * table, which the header of the file lists.
   */
  readonly written: readonly PastedItem[];
  /** The items none of whose bases the table holds any more: no block is written for them. */
  readonly leftOut: readonly PastedItem[];
}

/** A filter with the player's items, the items written and those left out. */
export interface ItemsRule extends ItemsRead {
  readonly file: FilterFile;
}

/**
 * The items of a profile read in the table, as every filter writes them; the page says the same
 * before any filter is built. An item keeps the bases the table still holds (one of the two of a
 * French name may go). An item that is one already written once its bases are read in the table
 * (the same name in other capitals, which only a profile changed by hand holds) is written once.
 */
export function readInTable(
  items: readonly PastedItem[],
  table: BaseTable,
): ItemsRead {
  const written: PastedItem[] = [];
  const leftOut: PastedItem[] = [];
  for (const item of items) {
    const { own } = namesOf(table, item);
    const read: PastedItem = { ...item, bases: own };
    if (own.length === 0) leftOut.push(item);
    else if (!written.some((one) => sameItem(one, read))) written.push(read);
  }
  return { written, leftOut };
}

/**
 * The same filter with one block per item at the top, in the order of the list, drawn in `row`
 * (the major currency of the theme). The file it is given is left as it was. A runeforged item
 * names the base it is made from too.
 */
export function showItems(
  file: FilterFile,
  items: readonly PastedItem[],
  table: BaseTable,
  row: RowColours,
): ItemsRule {
  const { written, leftOut } = readInTable(items, table);
  if (written.length === 0) return { file, written, leftOut };
  const blocks: Entry[] = written.flatMap((item) => [
    blockOf(item, namesOf(table, item).names, row),
    EMPTY_LINE,
  ]);
  const at = placeOf(file.entries);
  const entries = [
    ...file.entries.slice(0, at),
    ...blocks,
    ...file.entries.slice(at),
  ];
  return { file: { ...file, entries }, written, leftOut };
}
