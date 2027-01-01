// What a piece of gear sees in a filter, for the tests of the rules of the profile (specs.md,
// Tests) and for the comparison of two versions of the base (compare-items.ts): the blocks it goes
// through, the one that stops it, whether it is shown and how.
//
// The game is the only real validation (specs.md, Validation in the game). This reads a filter
// the way the official reference describes it (https://www.pathofexile.com/item-filter/about,
// read on 2026-12-20): the blocks are tried from the top, a block applies when every one of its
// conditions holds, the item stops at the first block that applies and has no `Continue`, and
// the actions of the blocks it went through stay unless a later one writes the same.
//
// It is strict, since a test built on a condition read wrong would hold nothing: a condition it
// doesn't know, or a value in a shape it doesn't read, throws. The item is a piece of gear, a
// stack of currency when it has a `stackSize`, a gem when it has a `gemLevel` or a waystone when
// it has a `waystoneTier`: a condition on what the item isn't never holds.
//
// The item class and the base type of an item are two answers apart: the base doesn't say which
// class a base type belongs to, and the tests sweep the two freely, which covers every real item
// and more.
//
// Three readings are guesses, which the reference doesn't settle and only the game can:
// - The unidentified tier of an identified item is whatever the test gives it (1 in the sample
//   items); the game may say 0, or read no tier at all. A block of the gear the build
//   doesn't use (hide.ts) asks for a tier of 1 at most: either way, the game hides no more than what
//   is read here. Those of Pinnacle Strict (pinnacle.ts) hide an identified ring read at a tier under
//   3, and leave it if the game reads none: a test in the game settles it
//   (docs/tests/filter-rules-in-game.md, test 14).
// - `IsVaalUnique` and `HasVaalUniqueMod` never hold, though a unique piece of gear can be one:
//   the sample uniques aren't, and no block of Filtersmith takes a unique.
// - What the game says of a stack of currency for the conditions of a piece of gear isn't in the
//   reference: the sample currency is of the rarity Normal, with no quality, not corrupted, of
//   the item level of their area, one cell wide and high. On 1.0.1a nothing hangs on it but
//   four blocks turned on in front of Filtersmith's block of the scrolls, which could take a
//   scroll by their names: they ask for a quality of 21, a second corruption (twice) or a rare,
//   the last one a decorator with `Continue` (rules/currencies.test.ts holds the list closed). A
//   currency has no quality and isn't corrupted in the game; whether the game gives it a
//   rarity other than Normal is the guess.
// What would read a filter for a player must settle the three first: the live preview doesn't, it
// draws a table that its test holds against this reading (preview/drops.test.ts).
import { readNames } from "../parser/names";
import { readRarities, type Rarity } from "../parser/rarity";
import type {
  Block,
  ConditionKeyword,
  ConditionLine,
  FilterFile,
} from "../parser/syntax";
import { readValues } from "../parser/values";

/** An item on the ground: a piece of gear, or a stack of currency when it has a `stackSize`. */
export interface Item {
  readonly class: string;
  readonly baseType: string;
  readonly rarity: Rarity;
  /** The level of the area the item drops in: 1 to 64 in the campaign, 65 and more in the maps. */
  readonly areaLevel: number;
  readonly itemLevel: number;
  /** The level from which the base drops. */
  readonly dropLevel: number;
  readonly quality: number;
  readonly sockets: number;
  readonly unidentifiedTier: number;
  readonly width: number;
  readonly height: number;
  /** The defences of the base: an armour base has one or two of them over 0. */
  readonly armour: number;
  readonly evasion: number;
  readonly energyShield: number;
  readonly corrupted: boolean;
  readonly twiceCorrupted: boolean;
  readonly mirrored: boolean;
  readonly identified: boolean;
  readonly enchanted: boolean;
  readonly alwaysShow: boolean;
  /** The names of the explicit modifiers of an identified item. */
  readonly explicitMods: readonly string[];
  /**
   * How many of the item its stack holds, for what stacks (a currency); a piece of gear has
   * none, and a condition on it never holds.
   */
  readonly stackSize?: number;
  /** The level of a gem: the one of an uncut gem is in its name. */
  readonly gemLevel?: number;
  /** The tier of a waystone. */
  readonly waystoneTier?: number;
}

/** What the filter does of an item. */
export interface Seen {
  /**
   * The block that decides: the one the item stops at, or else the last block with `Continue`
   * it went through; none when no block applies.
   */
  readonly block: Block | undefined;
  /** Shown or hidden: what the deciding block says; an item no block takes is shown. */
  readonly shown: boolean;
  /**
   * The actions on the item, by keyword: the tail of the last line of each keyword among the
   * blocks the item went through (`SetFontSize` → ` 40`).
   */
  readonly actions: ReadonlyMap<string, string>;
}

type Test = (item: Item) => boolean;

const NUMBER = /^(<=|>=|==|=|<|>)?(\d+)?$/;

/** `>= 65`, `0`, `>=1`: an operator, none meaning equal, and a number; then what follows. */
function readComparison(line: ConditionLine): {
  readonly holds: (value: number) => boolean;
  readonly number: number;
  readonly rest: readonly string[];
} {
  const values = readValues(line.tail);
  const refuse = (): never => {
    throw new RangeError(`Not read: ${line.keyword}${line.tail}`);
  };
  if (!values || values.length === 0 || values[0].quoted) return refuse();
  const first = NUMBER.exec(values[0].text);
  if (!first) return refuse();
  const [, operator = "=", glued] = first;
  let rest = values.slice(1);
  let digits = glued;
  if (digits === undefined) {
    if (rest.length === 0 || rest[0].quoted || !/^\d+$/.test(rest[0].text))
      return refuse();
    digits = rest[0].text;
    rest = rest.slice(1);
  }
  const number = Number(digits);
  const holds: Record<string, (value: number) => boolean> = {
    "=": (value) => value === number,
    "==": (value) => value === number,
    "<": (value) => value < number,
    "<=": (value) => value <= number,
    ">": (value) => value > number,
    ">=": (value) => value >= number,
  };
  return {
    holds: holds[operator],
    number,
    rest: rest.map((value) => value.text),
  };
}

/**
 * The numbers from which a comparison changes its answer: `>= 65` at 65, `<= 64` at 65 too, `19` at
 * 19 and at 20. Between two of them, every number gets the same answer.
 */
export function cutsOf(line: ConditionLine): readonly number[] {
  const { holds, number } = readComparison(line);
  return [number, number + 1].filter((cut) => holds(cut) !== holds(cut - 1));
}

function numberTest(line: ConditionLine, read: (item: Item) => number): Test {
  const { holds, rest } = readComparison(line);
  if (rest.length > 0)
    throw new RangeError(`Not read: ${line.keyword}${line.tail}`);
  return (item) => holds(read(item));
}

function booleanTest(line: ConditionLine, read: (item: Item) => boolean): Test {
  const values = readValues(line.tail);
  const text = values?.length === 1 && !values[0].quoted ? values[0].text : "";
  if (text !== "True" && text !== "False")
    throw new RangeError(`Not read: ${line.keyword}${line.tail}`);
  const wanted = text === "True";
  return (item) => read(item) === wanted;
}

/** `== "Bows"`: one of the names exactly; `"Lesser"`: one of them somewhere in the name. */
function nameTest(line: ConditionLine, read: (item: Item) => string): Test {
  const names = readNames(line.tail);
  if (!names || names.operator === "!" || names.operator === "!=")
    throw new RangeError(`Not read: ${line.keyword}${line.tail}`);
  const wanted = names.names;
  if (names.operator === "==") {
    const exact = new Set(wanted);
    return (item) => exact.has(read(item));
  }
  return (item) => wanted.some((name) => read(item).includes(name));
}

function rarityTest(line: ConditionLine): Test {
  const rarities = readRarities(line.tail);
  if (!rarities) throw new RangeError(`Not read: Rarity${line.tail}`);
  return (item) => rarities.includes(item.rarity);
}

/** `HasExplicitMod >=1 "Hellion's" "of War"`: how many of these modifiers the item has. */
function explicitModTest(line: ConditionLine): Test {
  const { holds, rest } = readComparison(line);
  if (rest.length === 0)
    throw new RangeError(`Not read: ${line.keyword}${line.tail}`);
  return (item) =>
    holds(rest.filter((name) => item.explicitMods.includes(name)).length);
}

/**
 * A condition that never holds here: on a unique of the Vaal, which no sample item is (the second
 * guess of the header).
 */
const NEVER: Test = () => false;

/** `StackSize >= 10`: holds for a stack of that size, never for an item that has none. */
function ownNumberTest(
  line: ConditionLine,
  read: (item: Item) => number | undefined,
): Test {
  const { holds, rest } = readComparison(line);
  if (rest.length > 0)
    throw new RangeError(`Not read: ${line.keyword}${line.tail}`);
  return (item) => {
    const value = read(item);
    return value !== undefined && holds(value);
  };
}

/** The conditions of the base (parser/base.test.ts lists them), each with how it is read. */
const TESTS: Partial<Record<ConditionKeyword, (line: ConditionLine) => Test>> =
  {
    AlwaysShow: (line) => booleanTest(line, (item) => item.alwaysShow),
    AnyEnchantment: (line) => booleanTest(line, (item) => item.enchanted),
    AreaLevel: (line) => numberTest(line, (item) => item.areaLevel),
    BaseArmour: (line) => numberTest(line, (item) => item.armour),
    BaseEnergyShield: (line) => numberTest(line, (item) => item.energyShield),
    BaseEvasion: (line) => numberTest(line, (item) => item.evasion),
    BaseType: (line) => nameTest(line, (item) => item.baseType),
    Class: (line) => nameTest(line, (item) => item.class),
    Corrupted: (line) => booleanTest(line, (item) => item.corrupted),
    DropLevel: (line) => numberTest(line, (item) => item.dropLevel),
    GemLevel: (line) => ownNumberTest(line, (item) => item.gemLevel),
    HasExplicitMod: explicitModTest,
    HasVaalUniqueMod: () => NEVER,
    Height: (line) => numberTest(line, (item) => item.height),
    Identified: (line) => booleanTest(line, (item) => item.identified),
    IsVaalUnique: () => NEVER,
    ItemLevel: (line) => numberTest(line, (item) => item.itemLevel),
    Mirrored: (line) => booleanTest(line, (item) => item.mirrored),
    Quality: (line) => numberTest(line, (item) => item.quality),
    Rarity: rarityTest,
    Sockets: (line) => numberTest(line, (item) => item.sockets),
    StackSize: (line) => ownNumberTest(line, (item) => item.stackSize),
    TwiceCorrupted: (line) => booleanTest(line, (item) => item.twiceCorrupted),
    UnidentifiedItemTier: (line) =>
      numberTest(line, (item) => item.unidentifiedTier),
    WaystoneTier: (line) => ownNumberTest(line, (item) => item.waystoneTier),
    Width: (line) => numberTest(line, (item) => item.width),
  };

/** The conditions on what an item is, whatever its level, its state and where it drops. */
export const KIND: readonly string[] = ["Class", "BaseType", "Rarity"];

interface Compiled {
  readonly block: Block;
  readonly continues: boolean;
  /** The conditions on what the item is (its class, its base type, its rarity), tried once. */
  readonly kindTests: readonly Test[];
  readonly tests: readonly Test[];
  readonly actions: readonly (readonly [string, string])[];
}

function compile(block: Block): Compiled {
  const kindTests: Test[] = [];
  const tests: Test[] = [];
  for (const line of block.lines) {
    if (line.kind !== "condition") continue;
    const build = TESTS[line.keyword];
    if (!build) throw new RangeError(`Condition not known: ${line.keyword}`);
    (KIND.includes(line.keyword) ? kindTests : tests).push(build(line));
  }
  return {
    block,
    continues: block.lines.some((line) => line.kind === "continue"),
    kindTests,
    tests,
    actions: block.lines
      .filter((line) => line.kind === "action")
      .map((line) => [line.keyword, line.tail] as const),
  };
}

/** The blocks turned on that can take a kind of item, in the order of the file. */
function compiledIn(file: FilterFile): (item: Item) => readonly Compiled[] {
  const blocks = file.entries
    .filter((entry): entry is Block => entry.kind === "block")
    .filter((block) => !block.disabled)
    .map(compile);
  // Most blocks name item classes, base types or rarities, and a sweep shows many items of
  // each kind: the blocks that can take a kind are sorted out once.
  const byKind = new Map<string, readonly Compiled[]>();
  return (item) => {
    const kind = `${item.rarity}\n${item.class}\n${item.baseType}`;
    let found = byKind.get(kind);
    if (!found) {
      found = blocks.filter(({ kindTests }) =>
        kindTests.every((test) => test(item)),
      );
      byKind.set(kind, found);
    }
    return found;
  };
}

/** A filter ready to be shown items. */
export interface Reading {
  /** What the filter does of an item. */
  readonly see: (item: Item) => Seen;
  /**
   * The blocks that can take an item of this kind, in some state, at some level: no other block
   * of the file says anything of it.
   */
  readonly blocksFor: (item: Item) => readonly Block[];
}

/**
 * The filter, ready to be shown items. The blocks turned off are comments to the game. It throws
 * on a condition it doesn't read, whatever the items it is shown.
 */
export function readingOf(file: FilterFile): Reading {
  const blocksOf = compiledIn(file);
  const see = (item: Item): Seen => {
    const actions = new Map<string, string>();
    let last: Block | undefined;
    for (const { block, continues, tests, actions: written } of blocksOf(
      item,
    )) {
      if (!tests.every((test) => test(item))) continue;
      last = block;
      for (const [keyword, tail] of written) actions.set(keyword, tail);
      if (!continues) break;
    }
    return { block: last, shown: last?.keyword !== "Hide", actions };
  };
  return { see, blocksFor: (item) => blocksOf(item).map(({ block }) => block) };
}

/** What the filter does of each item it is shown: `seeIn(file)(item)`. */
export const seeIn = (file: FilterFile): ((item: Item) => Seen) =>
  readingOf(file).see;
