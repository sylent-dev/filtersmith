// The evaluator the tests of the rules stand on: how it reads each condition of the base, how an
// item goes through the blocks, and what it refuses to read.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { parseFilter } from "../parser/parse";
import type { ConditionLine } from "../parser/syntax";
import { cutsOf, seeIn, type Item } from "./evaluator";

const BOW: Item = {
  class: "Bows",
  baseType: "Gemini Bow",
  rarity: "Rare",
  areaLevel: 70,
  itemLevel: 72,
  dropLevel: 45,
  quality: 0,
  sockets: 0,
  unidentifiedTier: 1,
  width: 2,
  height: 4,
  armour: 0,
  evasion: 0,
  energyShield: 0,
  corrupted: false,
  twiceCorrupted: false,
  mirrored: false,
  identified: false,
  enchanted: false,
  alwaysShow: false,
  explicitMods: [],
};

/** What a filter of these lines does of an item. */
function see(lines: readonly string[], item: Partial<Item> = {}) {
  return seeIn(parseFilter(lines.join("\n")))({ ...BOW, ...item });
}

/** Whether a block of this one condition takes the item. */
function takes(condition: string, item: Partial<Item> = {}): boolean {
  return see(["Hide", `\t${condition}`], item).block !== undefined;
}

describe("cutsOf", () => {
  it.each([
    [">= 65", [65]],
    ["> 65", [66]],
    ["< 65", [65]],
    ["<= 65", [66]],
    ["65", [65, 66]],
    ["== 65", [65, 66]],
  ])("gives the numbers from which %s changes its answer", (value, cuts) => {
    const line: ConditionLine = {
      kind: "condition",
      indent: "\t",
      keyword: "AreaLevel",
      tail: ` ${value}`,
    };
    expect(cutsOf(line)).toEqual(cuts);
  });
});

describe("seeIn, the conditions", () => {
  it("reads a number with its operator, none meaning equal", () => {
    expect(takes("AreaLevel >= 70")).toBe(true);
    expect(takes("AreaLevel >= 71")).toBe(false);
    expect(takes("AreaLevel > 70")).toBe(false);
    expect(takes("AreaLevel > 69")).toBe(true);
    expect(takes("AreaLevel <= 70")).toBe(true);
    expect(takes("AreaLevel <= 69")).toBe(false);
    expect(takes("AreaLevel < 70")).toBe(false);
    expect(takes("AreaLevel < 71")).toBe(true);
    expect(takes("AreaLevel 70")).toBe(true);
    expect(takes("AreaLevel 71")).toBe(false);
    expect(takes("AreaLevel = 70")).toBe(true);
    expect(takes("AreaLevel == 70")).toBe(true);
    expect(takes("AreaLevel == 7")).toBe(false);
  });

  it("reads each number of an item from its own condition", () => {
    const numbers: [string, Partial<Item>][] = [
      ["AreaLevel", { areaLevel: 7 }],
      ["ItemLevel", { itemLevel: 7 }],
      ["DropLevel", { dropLevel: 7 }],
      ["Quality", { quality: 7 }],
      ["Sockets", { sockets: 7 }],
      ["UnidentifiedItemTier", { unidentifiedTier: 7 }],
      ["Width", { width: 7 }],
      ["Height", { height: 7 }],
      ["BaseArmour", { armour: 7 }],
      ["BaseEvasion", { evasion: 7 }],
      ["BaseEnergyShield", { energyShield: 7 }],
    ];
    for (const [keyword, item] of numbers) {
      expect(takes(`${keyword} 7`, item), keyword).toBe(true);
      expect(takes(`${keyword} 7`), keyword).toBe(false);
    }
  });

  it("reads each state of an item from its own condition", () => {
    const states: [string, Partial<Item>][] = [
      ["Corrupted", { corrupted: true }],
      ["TwiceCorrupted", { twiceCorrupted: true }],
      ["Mirrored", { mirrored: true }],
      ["Identified", { identified: true }],
      ["AnyEnchantment", { enchanted: true }],
      ["AlwaysShow", { alwaysShow: true }],
    ];
    for (const [keyword, item] of states) {
      expect(takes(`${keyword} True`, item), keyword).toBe(true);
      expect(takes(`${keyword} True`), keyword).toBe(false);
      expect(takes(`${keyword} False`, item), keyword).toBe(false);
      expect(takes(`${keyword} False`), keyword).toBe(true);
    }
  });

  it("reads a list of rarities", () => {
    expect(takes("Rarity Rare")).toBe(true);
    expect(takes("Rarity Normal Magic")).toBe(false);
    expect(takes("Rarity Normal Magic Rare")).toBe(true);
    expect(takes("Rarity Unique", { rarity: "Unique" })).toBe(true);
  });

  it("reads a name exactly after `==`, and as a part of the name without it", () => {
    expect(takes('Class == "Bows" "Quivers"')).toBe(true);
    expect(takes('Class == "Bow"')).toBe(false);
    expect(takes('Class == "Crossbows"')).toBe(false);
    expect(takes('Class "Bow"')).toBe(true);
    expect(takes('BaseType == "Gemini Bow"')).toBe(true);
    expect(takes('BaseType == "Gemini"')).toBe(false);
    expect(takes('BaseType "Gemini" "Lesser"')).toBe(true);
    expect(takes('BaseType "Lesser"')).toBe(false);
    expect(takes('BaseType = "Gemini"')).toBe(true);
  });

  it("counts the explicit modifiers an item has among those named", () => {
    const item = { identified: true, explicitMods: ["Merciless", "of War"] };
    expect(takes('HasExplicitMod >=1 "Merciless" "Runic"', item)).toBe(true);
    expect(takes('HasExplicitMod >=2 "Merciless" "Runic"', item)).toBe(false);
    expect(takes('HasExplicitMod >=2 "Merciless" "of War"', item)).toBe(true);
    expect(takes('HasExplicitMod >=1 "Merciless"')).toBe(false);
    expect(takes('HasExplicitMod >= 1 "Merciless"', item)).toBe(true);
  });

  it("reads the size of a stack, for an item that has one", () => {
    expect(takes("StackSize >= 10", { stackSize: 10 })).toBe(true);
    expect(takes("StackSize >= 10", { stackSize: 9 })).toBe(false);
    expect(takes("StackSize 1", { stackSize: 1 })).toBe(true);
    expect(() => takes("StackSize >= 10 20", { stackSize: 10 })).toThrow(
      RangeError,
    );
    expect(() => takes("StackSize many", { stackSize: 10 })).toThrow(
      RangeError,
    );
  });

  it("reads the level of a gem and the tier of a waystone", () => {
    expect(takes("GemLevel >= 19", { gemLevel: 19 })).toBe(true);
    expect(takes("GemLevel >= 19", { gemLevel: 18 })).toBe(false);
    expect(takes("WaystoneTier 15", { waystoneTier: 15 })).toBe(true);
    expect(takes("WaystoneTier 15", { waystoneTier: 14 })).toBe(false);
    expect(takes("WaystoneTier >= 1", { gemLevel: 19 })).toBe(false);
  });

  it("never takes a piece of gear for a stack, a gem, a waystone or a vaal unique", () => {
    for (const condition of [
      "StackSize >= 1",
      "GemLevel >= 1",
      "WaystoneTier >= 1",
      "IsVaalUnique True",
      "HasVaalUniqueMod True",
    ])
      expect(takes(condition), condition).toBe(false);
  });

  it("takes an item when every condition of the block holds", () => {
    const block = ["Hide", "\tRarity Rare", "\tAreaLevel >= 65", "\tSockets 0"];
    expect(see(block).block).toBeDefined();
    expect(see(block, { sockets: 1 }).block).toBeUndefined();
    expect(see(block, { areaLevel: 64 }).block).toBeUndefined();
    expect(see(block, { rarity: "Magic" }).block).toBeUndefined();
    // Two lines of one keyword: a range, as NeverSink writes them.
    const range = ["Hide", "\tAreaLevel >= 17", "\tAreaLevel <= 64"];
    expect(see(range, { areaLevel: 16 }).block).toBeUndefined();
    expect(see(range, { areaLevel: 17 }).block).toBeDefined();
    expect(see(range, { areaLevel: 64 }).block).toBeDefined();
    expect(see(range, { areaLevel: 65 }).block).toBeUndefined();
  });

  it("refuses what it doesn't read, before any item is shown", () => {
    const refused = [
      "AreaLevel",
      "AreaLevel >=",
      "AreaLevel high",
      "AreaLevel >= 65 70",
      'AreaLevel "65"',
      "AreaLevel != 65",
      "Corrupted",
      "Corrupted Yes",
      "Corrupted True False",
      "Rarity <= Magic",
      'Class != "Bows"',
      'Class ! "Bows"',
      "Class",
      "HasExplicitMod >=1",
      // Conditions of the reference the base doesn't write.
      "LinkedSockets 2",
      'HasEnchantment "x"',
    ];
    for (const condition of refused)
      expect(
        () => seeIn(parseFilter(`Show\n\t${condition}`)),
        condition,
      ).toThrow(RangeError);
  });
});

describe("seeIn, the blocks", () => {
  const FILTER = [
    "Show # a decorator",
    "\tRarity Rare",
    "\tSetFontSize 40",
    "\tSetBorderColor 1 2 3",
    "\tContinue",
    "",
    "#Hide # turned off",
    "#\tRarity Rare",
    "",
    "Show # the bows of the maps",
    '\tClass == "Bows"',
    "\tAreaLevel >= 65",
    "\tSetFontSize 30",
    "\tPlayEffect Red",
    "",
    "Hide # the rest of the weapons",
    '\tClass == "Bows" "Wands"',
    "\tSetFontSize 18",
    "",
    "Show # never reached by a bow",
    "\tSetFontSize 45",
    "",
  ];
  const headerOf = (item: Partial<Item>) => see(FILTER, item).block?.tail;

  it("stops an item at the first block that takes it, and skips a block turned off", () => {
    const seen = see(FILTER);
    expect(seen.block?.tail).toBe(" # the bows of the maps");
    expect(seen.shown).toBe(true);
  });

  it("keeps the actions of the blocks an item went through, the last of each keyword", () => {
    expect([...see(FILTER).actions]).toEqual([
      ["SetFontSize", " 30"],
      ["SetBorderColor", " 1 2 3"],
      ["PlayEffect", " Red"],
    ]);
    // A magic bow doesn't go through the decorator.
    expect([...see(FILTER, { rarity: "Magic" }).actions]).toEqual([
      ["SetFontSize", " 30"],
      ["PlayEffect", " Red"],
    ]);
  });

  it("hides an item a block that hides stops, whatever it went through", () => {
    const seen = see(FILTER, { areaLevel: 30 });
    expect(seen.block?.tail).toBe(" # the rest of the weapons");
    expect(seen.shown).toBe(false);
    expect(seen.actions.get("SetFontSize")).toBe(" 18");
    expect(seen.actions.get("SetBorderColor")).toBe(" 1 2 3");
  });

  it("tells the items of one class, base and rarity apart by their other answers", () => {
    // The blocks a kind of item can reach are sorted out once: the first item of a kind must
    // not decide for the next ones.
    const filter = seeIn(parseFilter(FILTER.join("\n")));
    expect(filter({ ...BOW, areaLevel: 30 }).shown).toBe(false);
    expect(filter(BOW).shown).toBe(true);
    expect(filter({ ...BOW, areaLevel: 30 }).shown).toBe(false);
    expect(filter({ ...BOW, class: "Wands" }).shown).toBe(false);
    expect(filter({ ...BOW, class: "Staves" }).block?.tail).toBe(
      " # never reached by a bow",
    );
  });

  it("goes on to the last block for an item nothing else takes", () => {
    expect(headerOf({ class: "Staves", rarity: "Magic" })).toBe(
      " # never reached by a bow",
    );
  });

  it("decides by the last block with `Continue` when no other takes the item", () => {
    const seen = see(FILTER.slice(0, 6), {});
    expect(seen.block?.tail).toBe(" # a decorator");
    expect(seen.shown).toBe(true);
    const hidden = see(["Hide", "\tContinue", ""], {});
    expect(hidden.shown).toBe(false);
  });

  it("shows an item no block takes, with no action", () => {
    const seen = see(FILTER.slice(0, 18), { class: "Staves", rarity: "Magic" });
    expect(seen).toEqual({ block: undefined, shown: true, actions: new Map() });
  });
});

describe.each(Object.keys(version.files))("seeIn on %s", (name) => {
  const text = readFileSync(
    new URL(`../base/${name}`, import.meta.url),
    "utf8",
  );
  const file = parseFilter(text);

  it("reads every condition of the blocks turned on", () => {
    expect(() => seeIn(file)).not.toThrow();
  });

  it("reads every condition of the blocks turned off too", () => {
    const on = file.entries.map((entry) =>
      entry.kind === "block" ? { ...entry, disabled: false } : entry,
    );
    expect(() => seeIn({ ...file, entries: on })).not.toThrow();
  });

  it("shows a unique bow and an unknown item, and leaves no gear without a block", () => {
    const see = seeIn(file);
    expect(see({ ...BOW, rarity: "Unique" }).shown).toBe(true);
    expect(see({ ...BOW, class: "A class of the next patch" }).shown).toBe(
      true,
    );
    expect(see(BOW).block).toBeDefined();
  });
});
