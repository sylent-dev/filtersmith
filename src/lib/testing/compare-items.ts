// What the items of the game see change between two versions of a filter, for `npm run
// compare:base` (docs/technical-choices.md, NeverSink's base).
//
// Every item is tried, not those of the blocks that changed: at 1.0.3a, a key had changed rows
// because another block had moved (docs/lessons.md, 2026-12-28). An item whose blocks, those that
// can take its class, its base type and its rarity, are the same in the same order in both files
// sees the same thing, whatever its state: nothing to try. The others go through both files with
// the evaluator, in each area and each state their own conditions tell apart.
//
// The states are tried one at a time on a plain item (a stack of 30, a quality of 21, corrupted…),
// never two together: an item that only changes with two of them is among `unseen`, whose blocks
// changed and whose look didn't.
import { RARITIES, type Rarity } from "../parser/rarity";
import type { Block, ConditionLine, FilterFile } from "../parser/syntax";
import { readValues } from "../parser/values";
import {
  cutsOf,
  KIND,
  readingOf,
  type Item,
  type Reading,
  type Seen,
} from "./evaluator";
import type { GameItem } from "./game-items";

export interface ItemChange {
  readonly item: string;
  readonly class: string;
  readonly rarity: Rarity;
  /**
   * What the item is beside plain: `stack of 30 to 99`, `corrupted`; empty for a plain item. A state
   * is only there when it changes otherwise than the plain item does.
   */
  readonly state: string;
  /** Where it drops: `every area`, `areas 65 to 75`. */
  readonly areas: string;
  /** `shown → hidden`, `size 45 → 40, beam Red → Purple Temp, colours`. */
  readonly change: string;
}

export interface ItemChanges {
  readonly changes: readonly ItemChange[];
  /** The items, with their class, whose blocks changed and that look the same in every state tried. */
  readonly unseen: readonly string[];
}

/** The last area tried, over any level NeverSink writes (83, an item level). */
const LAST_AREA = 86;

/** Whole numbers that every condition takes alike. */
interface Range {
  readonly from: number;
  /** None for the last one, which has no end. */
  readonly to?: number;
}

/** The ranges the conditions cut, from the first number. */
function rangesOf(
  lines: readonly ConditionLine[],
  first: number,
  last = Infinity,
): Range[] {
  const cuts = lines
    .flatMap(cutsOf)
    .filter((cut) => cut > first && cut <= last);
  const starts = [...new Set([first, ...cuts])].sort((a, b) => a - b);
  return starts.map((from, index) => ({
    from,
    ...(index + 1 < starts.length ? { to: starts[index + 1] - 1 } : {}),
  }));
}

const rangeText = ({ from, to }: Range): string =>
  to === undefined
    ? `${from} and more`
    : to === from
      ? `${from}`
      : `${from} to ${to}`;

function areasText(range: Range): string {
  if (range.from === 1 && range.to === undefined) return "every area";
  return `${range.from === range.to ? "area" : "areas"} ${rangeText(range)}`;
}

/** An item in a state: what it has beside a plain one. */
interface State {
  readonly text: string;
  readonly item: Item;
}

/** The states that are a yes or a no. */
const SWITCHES = [
  ["Corrupted", "corrupted", { corrupted: true }],
  [
    "TwiceCorrupted",
    "corrupted twice",
    { corrupted: true, twiceCorrupted: true },
  ],
  ["Mirrored", "mirrored", { mirrored: true }],
  ["Identified", "identified", { identified: true }],
  ["AnyEnchantment", "enchanted", { enchanted: true }],
  ["AlwaysShow", "always shown", { alwaysShow: true }],
] as const;

/** The plain item, then each state its conditions tell apart, one at a time. */
function statesOf(plain: Item, lines: readonly ConditionLine[]): State[] {
  const of = (keyword: string) =>
    lines.filter((line) => line.keyword === keyword);
  const numbers = (
    keyword: string,
    words: string,
    property: "quality" | "sockets" | "unidentifiedTier" | "stackSize",
    last?: number,
  ): State[] =>
    rangesOf(of(keyword), plain[property] ?? 0, last)
      // The first range is the one of the plain item.
      .slice(1)
      .map((range) => ({
        text: `${words} ${rangeText(range)}`,
        item: { ...plain, [property]: range.from },
      }));
  const modifiers = of("HasExplicitMod").map((line) =>
    (readValues(line.tail) ?? [])
      .filter((value) => value.quoted)
      .map((value) => value.text),
  );
  // Each modifier alone, and those of a line together for a line that asks for several.
  const mods = new Map(
    [...modifiers.flat().map((name) => [name]), ...modifiers].map((names) => [
      names.join(" + "),
      names,
    ]),
  );
  return [
    { text: "", item: plain },
    ...(plain.stackSize === undefined
      ? []
      : numbers("StackSize", "stack of", "stackSize")),
    ...numbers("Quality", "quality", "quality"),
    ...numbers("Sockets", "sockets", "sockets"),
    ...numbers(
      "UnidentifiedItemTier",
      "unidentified of tier",
      "unidentifiedTier",
      5,
    ),
    ...SWITCHES.filter(([keyword]) => of(keyword).length > 0).map(
      ([, text, what]) => ({ text, item: { ...plain, ...what } }),
    ),
    ...[...mods].map(([text, explicitMods]) => ({
      text: `identified, ${text}`,
      item: { ...plain, identified: true, explicitMods },
    })),
  ];
}

/** The words of each action in the report; one that isn't there keeps its keyword. */
const WORDS: Readonly<Record<string, string>> = {
  SetFontSize: "size",
  PlayEffect: "beam",
  MinimapIcon: "icon",
  PlayAlertSound: "sound",
};
/** The actions told without their values: three numbers say nothing to a reader. */
const COLOURS = ["SetTextColor", "SetBorderColor", "SetBackgroundColor"];

/** What a player sees change of an item; nothing when it looks the same. */
function changeOf(former: Seen, latter: Seen): string | undefined {
  if (former.shown !== latter.shown)
    return former.shown ? "shown → hidden" : "hidden → shown";
  if (!latter.shown) return undefined;
  const differs = (keyword: string) =>
    former.actions.get(keyword)?.trim() !== latter.actions.get(keyword)?.trim();
  const valueIn = ({ actions }: Seen, keyword: string) =>
    actions.has(keyword) ? actions.get(keyword)!.trim() || "on" : "none";
  const others = [...former.actions.keys(), ...latter.actions.keys()].filter(
    (keyword) => !COLOURS.includes(keyword) && !(keyword in WORDS),
  );
  const changes = [...Object.keys(WORDS), ...new Set(others)]
    .filter(differs)
    .map(
      (keyword) =>
        `${WORDS[keyword] ?? keyword} ${valueIn(former, keyword)} → ${valueIn(latter, keyword)}`,
    );
  if (COLOURS.some(differs)) changes.push("colours");
  return changes.join(", ") || undefined;
}

/** What a block does of an item of a kind it can take, as one text. */
const ruleOf = (block: Block): string =>
  [
    block.keyword,
    ...block.lines
      .filter((line) => !KIND.includes(line.keyword))
      .map((line) => `${line.keyword}${line.tail}`),
  ].join("\n");

const isCondition = (line: Block["lines"][number]): line is ConditionLine =>
  line.kind === "condition";

/** The areas where a state of the item changes, the neighbours with the same change as one. */
function changesOf(
  item: Item,
  areas: readonly Range[],
  [former, latter]: readonly [Reading, Reading],
): { readonly areas: string; readonly change: string }[] {
  const found: { range: Range; change: string | undefined }[] = [];
  for (const range of areas) {
    const there = { ...item, areaLevel: range.from, itemLevel: range.from };
    const change = changeOf(former.see(there), latter.see(there));
    const last = found.at(-1);
    if (last && last.change === change)
      last.range = { ...range, from: last.range.from };
    else found.push({ range, change });
  }
  return found.flatMap(({ range, change }) =>
    change === undefined ? [] : [{ areas: areasText(range), change }],
  );
}

/** What changes of the items of the game from a version of a filter to another. */
export function compareItems(
  former: FilterFile,
  latter: FilterFile,
  items: readonly GameItem[],
): ItemChanges {
  const readings = [readingOf(former), readingOf(latter)] as const;
  const changes = new Map<string, ItemChange>();
  const touched = new Set<string>();
  const changed = new Set<string>();
  for (const { gear, ...item } of items) {
    const name = `${item.baseType} (${item.class})`;
    for (const rarity of gear ? RARITIES : RARITIES.slice(0, 1)) {
      const plain: Item = {
        ...item,
        rarity,
        areaLevel: 1,
        itemLevel: 1,
        quality: 0,
        sockets: 0,
        unidentifiedTier: 1,
        corrupted: false,
        twiceCorrupted: false,
        mirrored: false,
        identified: false,
        enchanted: false,
        alwaysShow: false,
        explicitMods: [],
        ...(gear ? {} : { stackSize: 1 }),
      };
      const [before, after] = readings.map((one) => one.blocksFor(plain));
      if (
        before.length === after.length &&
        before.every((block, index) => ruleOf(block) === ruleOf(after[index]))
      )
        continue;
      touched.add(name);
      const lines = [...before, ...after].flatMap((block) =>
        block.lines.filter(isCondition),
      );
      const areas = rangesOf(
        lines.filter((line) =>
          ["AreaLevel", "ItemLevel"].includes(line.keyword),
        ),
        1,
        LAST_AREA,
      );
      const add = (
        state: string,
        found: { readonly areas: string; readonly change: string },
      ) => {
        const change = {
          item: item.baseType,
          class: item.class,
          rarity,
          state,
          ...found,
        };
        changes.set(JSON.stringify(change), change);
        changed.add(name);
      };
      let ofPlain = "[]";
      for (const { text, item: one } of statesOf(plain, lines)) {
        const found = changesOf(one, areas, readings);
        // A state is said when it changes otherwise than the plain item.
        if (text === "") ofPlain = JSON.stringify(found);
        else if (JSON.stringify(found) === ofPlain) continue;
        for (const change of found) add(text, change);
      }
    }
  }
  return {
    changes: [...changes.values()],
    unseen: [...touched].filter((name) => !changed.has(name)),
  };
}
