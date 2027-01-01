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
// changed and whose look didn't. An item that changes in one state isn't: what two states together
// do to it is said nowhere.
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
   * What the item is beside plain: `stack of 30 to 99`, `corrupted`; empty for a plain item, whose
   * change holds for every state but those of `except`.
   */
  readonly state: string;
  /**
   * The states that don't see this change of the plain item, in few words (`wordsOf`): they see
   * another one, which has its own record, or none at all. Empty for the change of a state.
   */
  readonly except: readonly string[];
  /** Where it drops: `every area`, `areas 65 to 75`. */
  readonly areas: string;
  /** `shown → hidden`, `size 45 → 40, beam Red → Purple Temp, colours`. */
  readonly change: string;
}

export interface ItemChanges {
  readonly changes: readonly ItemChange[];
  /** The items whose blocks changed and that look the same in every state tried. */
  readonly unseen: readonly Pick<ItemChange, "item" | "class" | "rarity">[];
}

/** Whole numbers that every condition takes alike. */
interface Range {
  readonly from: number;
  /** None for the last one, which has no end. */
  readonly to?: number;
}

/** The ranges the conditions cut, from the first number. */
function rangesOf(lines: readonly ConditionLine[], first: number): Range[] {
  const cuts = lines.flatMap(cutsOf).filter((cut) => cut > first);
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
  /** For a number, its words and its range: `quality`, from 21. */
  readonly number?: { readonly words: string; readonly range: Range };
  /** One of the modifiers the conditions name, or several. */
  readonly modifier?: boolean;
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
  ): State[] =>
    rangesOf(of(keyword), plain[property] ?? 0)
      // The first range is the one of the plain item.
      .slice(1)
      .map((range) => ({
        text: `${words} ${rangeText(range)}`,
        item: { ...plain, [property]: range.from },
        number: { words, range },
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
    ),
    ...SWITCHES.filter(([keyword]) => of(keyword).length > 0).map(
      ([, text, what]) => ({ text, item: { ...plain, ...what } }),
    ),
    ...[...mods].map(([text, explicitMods]) => ({
      text: `identified, ${text}`,
      item: { ...plain, identified: true, explicitMods },
      modifier: true,
    })),
  ];
}

/**
 * Some of the states of an item, in as few words as they take: `every other state` for all of them,
 * the ranges that follow one another as one, the modifiers at once when none is missing.
 */
function wordsOf(some: readonly State[], all: readonly State[]): string[] {
  if (some.length > 1 && some.length === all.length)
    return ["every other state"];
  const modifiers = some.filter(({ modifier }) => modifier);
  const everyModifier =
    modifiers.length > 1 &&
    modifiers.length === all.filter(({ modifier }) => modifier).length;
  const joined: Pick<State, "text" | "number">[] = [];
  for (const state of everyModifier
    ? some.filter(({ modifier }) => !modifier)
    : some) {
    const { number } = state;
    const last = joined.at(-1)?.number;
    if (
      number &&
      last?.words === number.words &&
      last.range.to === number.range.from - 1
    ) {
      const range = { ...number.range, from: last.range.from };
      joined[joined.length - 1] = {
        text: `${number.words} ${rangeText(range)}`,
        number: { words: number.words, range },
      };
    } else joined.push(state);
  }
  return [
    ...joined.map(({ text }) => text),
    ...(everyModifier ? ["identified with any modifier tried"] : []),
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

type Found = Pick<ItemChange, "areas" | "change">;

/** The areas where a state of the item changes, the neighbours with the same change as one. */
function changesOf(
  item: Item,
  areas: readonly Range[],
  [former, latter]: readonly [Reading, Reading],
): Found[] {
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
  const unseen = new Map<string, ItemChanges["unseen"][number]>();
  for (const { gear, ...item } of items) {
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
      const lines = [...before, ...after].flatMap((block) =>
        block.lines.filter(isCondition),
      );
      const areas = rangesOf(
        lines.filter((line) =>
          ["AreaLevel", "ItemLevel"].includes(line.keyword),
        ),
        1,
      );
      const [ofPlain, ...ofStates] = statesOf(plain, lines).map((state) => ({
        state,
        found: changesOf(state.item, areas, readings),
      }));
      const holds = (found: readonly Found[], { areas, change }: Found) =>
        found.some((one) => one.areas === areas && one.change === change);
      const seen = [
        ...ofPlain.found.map((one) => ({
          ...one,
          state: "",
          except: wordsOf(
            ofStates
              .filter(({ found }) => !holds(found, one))
              .map(({ state }) => state),
            ofStates.map(({ state }) => state),
          ),
        })),
        ...ofStates.flatMap(({ state, found }) =>
          found
            .filter((one) => !holds(ofPlain.found, one))
            .map((one) => ({ ...one, state: state.text, except: [] })),
        ),
      ];
      const kind = { item: item.baseType, class: item.class, rarity };
      if (seen.length === 0) unseen.set(JSON.stringify(kind), kind);
      for (const one of seen) {
        const change = { ...kind, ...one };
        changes.set(JSON.stringify(change), change);
      }
    }
  }
  return { changes: [...changes.values()], unseen: [...unseen.values()] };
}
