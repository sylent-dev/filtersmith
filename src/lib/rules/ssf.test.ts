// What SSF shows more (specs.md, Trade or SSF): the blocks the two rules write, where they go,
// and, on each of NeverSink's 7 files, what a shard and a rare of the build see in SSF and in
// trade.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { generateFilter } from "../generate";
import { readMarkers } from "../parser/markers";
import { listNamesRead, readNames } from "../parser/names";
import { parseFilter } from "../parser/parse";
import type { Block, Entry, FilterFile } from "../parser/syntax";
import { writeFilter } from "../parser/write";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  WEAPONS,
  type Profile,
} from "../profile/profile";
import { seeIn, type Item, type Seen } from "../testing/evaluator";
import { shapeOf, shapesReadIn } from "../testing/neversink";
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { grimoire } from "../themes/grimoire";
import { inkAndVellum } from "../themes/ink-and-vellum";
import { lookOf as rowOf } from "../themes/rows";
import type { Theme } from "../themes/theme";
import { THEMES } from "../themes/themes";
import type { Gear } from "./gear";
import { isOwnBlock, ownRulesOf } from "./own";
import { applyRules } from "./rules";
import { SHARDS, showBuildRares, showShards, smallestRareSize } from "./ssf";

/** NeverSink's block of the supplies, as `keyword` gives it, then his layer that hides. */
const supplies = (keyword: string): string[] => [
  `${keyword} # %H1 $type->currency $tier->supplieslow !currency_supply4`,
  `${keyword.startsWith("#") ? "#" : ""}\tClass == "Incubators" "Stackable Currency"`,
  `${keyword.startsWith("#") ? "#" : ""}\tBaseType == "Alchemy Shard" "Artificer's Shard" "Regal Shard" "Scroll of Wisdom" "Transmutation Shard"`,
  `${keyword.startsWith("#") ? "#" : ""}\tSetFontSize 35`,
  `${keyword.startsWith("#") ? "#" : ""}\tSetTextColor 170 158 130`,
  "",
  "Hide # $type->currency $tier->exhide !utility_minimize",
  '\tClass == "Incubators" "Stackable Currency"',
  '\tBaseType == "Alchemy Shard" "Artificer\'s Shard" "Regal Shard" "Scroll of Wisdom" "Transmutation Shard"',
  "\tSetFontSize 18",
  "",
];

function shards(lines: readonly string[], theme: Theme = darkFantasy) {
  const file = parseFilter(lines.join("\n"));
  const ruled = showShards(file, theme, listNamesRead(file));
  return {
    lines: writeFilter(ruled.file).split("\n"),
    leftOut: ruled.leftOut,
    same: ruled.file === file,
  };
}

/** The common currency of each theme, in which his block of the supplies is drawn. */
const COMMON_CURRENCY: readonly (readonly [Theme, string, string, string])[] = [
  [darkFantasy, "171 154 120", "74 64 48", "28 24 20"],
  [inkAndVellum, "181 168 142", "77 69 55", "28 25 21"],
  [grimoire, "200 184 144", "90 76 48", "42 36 24"],
];

describe("showShards", () => {
  it.each(COMMON_CURRENCY)(
    "writes one block in front of his block that hides them, drawn as the theme draws it shown (%s)",
    (theme, text, border, background) => {
      const hidden = supplies("Hide");
      expect(shards(hidden, theme)).toEqual({
        lines: [
          "Show # Filtersmith: SSF (currency shards)",
          '\tClass == "Incubators" "Stackable Currency"',
          '\tBaseType == "Alchemy Shard" "Artificer\'s Shard" "Regal Shard" "Transmutation Shard"',
          "\tSetFontSize 32",
          `\tSetTextColor ${text}`,
          `\tSetBorderColor ${border}`,
          `\tSetBackgroundColor ${background}`,
          "",
          ...hidden,
        ],
        leftOut: [],
        same: false,
      });
    },
  );

  it("writes nothing where his block shows them", () => {
    expect(shards(supplies("Show"))).toMatchObject({ leftOut: [], same: true });
  });

  it("writes the block where his block is turned off", () => {
    const off = supplies("#Show");
    const { lines } = shards(off);
    expect(lines[0]).toBe("Show # Filtersmith: SSF (currency shards)");
    expect(lines.slice(8)).toEqual(off);
  });

  it("leaves out a shard the file doesn't name, and writes nothing with none left", () => {
    const without = (removed: readonly string[]) =>
      supplies("Hide").map((line) =>
        removed.reduce((text, name) => text.replace(` "${name}"`, ""), line),
      );
    const one = shards(without(["Regal Shard"]));
    expect(one.leftOut).toEqual([{ keyword: "BaseType", name: "Regal Shard" }]);
    expect(one.lines[2]).toBe(
      '\tBaseType == "Alchemy Shard" "Artificer\'s Shard" "Transmutation Shard"',
    );
    const none = shards(without(SHARDS));
    expect(none.same).toBe(true);
    expect(none.leftOut).toHaveLength(4);
  });

  it("writes nothing where his block names the shards and the game reads none of them", () => {
    // His block turned off is a comment to the game, and no other names a shard: a block with no
    // name left would be a line `BaseType ==` with nothing after it.
    const off = [
      ...supplies("#Hide").slice(0, 6),
      "Show # $type->gold $tier->stack1",
      '\tBaseType == "Gold"',
      "",
    ];
    expect(shards(off)).toEqual({
      lines: off,
      leftOut: SHARDS.map((name) => ({ keyword: "BaseType", name })),
      same: true,
    });
  });

  it("goes in front of the first block that names a shard, by a part of its name too", () => {
    // In front of his block that hides them by their whole names: the block that names them
    // by a part of the name takes them first, so a block after it would show nothing.
    const partial = [
      "Hide # $type->currency $tier->shards",
      '\tBaseType "Shard"',
      "",
      ...supplies("Hide"),
    ];
    const { lines, same } = shards(partial);
    // That block can't be copied as it is (no list of exact names): nothing is written, his
    // blocks decide, and the tests of the base fail on it.
    expect(same).toBe(true);
    expect(lines).toEqual(partial);
  });

  it("copies no block of his with `Continue`", () => {
    // A decorator only marks a shard on its way: shown in front of it, the shard would miss
    // the block that decides.
    // Turned off, so that the block doesn't show the shards itself, where nothing is written.
    const decorator = [
      "#Show # $type->currency $tier->supplieslow !currency_supply4",
      '#\tBaseType == "Alchemy Shard"',
      "#\tSetFontSize 35",
      "#\tContinue",
      "",
      ...supplies("Hide"),
    ];
    expect(shards(decorator)).toMatchObject({ same: true });
  });

  it("takes no block of Filtersmith's for his", () => {
    const once = parseFilter(supplies("Hide").join("\n"));
    const ruled = showShards(once, darkFantasy, listNamesRead(once)).file;
    const twice = showShards(ruled, darkFantasy, listNamesRead(ruled)).file;
    // A second block in front of his, not in front of the first one.
    const own = twice.entries.filter(isOwnBlock);
    expect(own).toHaveLength(2);
    expect(twice.entries.indexOf(own[1])).toBe(2);
  });

  it("leaves the file it was given as it was", () => {
    const file = parseFilter(supplies("Hide").join("\n"));
    const text = writeFilter(file);
    showShards(file, darkFantasy, listNamesRead(file));
    expect(writeFilter(file)).toBe(text);
  });
});

/** Three of NeverSink's tiers of rares of the maps: turned on, turned off, hidden. */
const TIERS = [
  "Show # %D5 $type->rr $tier->t1_top !gear_highlightedsize",
  "\tItemLevel >= 82",
  "\tRarity Rare",
  '\tBaseType == "Gemini Bow" "Vile Robe"',
  "\tSetFontSize 40",
  "\tSetBackgroundColor 20 20 0 255",
  "",
  "#Show # %D1 $type->rr $tier->t4_a1 !gear_weakrare2",
  "#\tItemLevel >= 75",
  "#\tRarity Rare",
  '#\tBaseType == "Cavalry Bow" "Closed Helm"',
  "#\tSetFontSize 32",
  "#\tSetBackgroundColor 80 80 80 190",
  "#\tPlayAlertSound 3 300",
  "",
  "Hide # %D3 $type->rr $tier->t5_other !gear_weakrare1",
  "\tItemLevel >= 65",
  "\tRarity Rare",
  '\tClass == "Body Armours" "Bows" "Wands"',
  "\tSetFontSize 35",
  "",
];

const BOWS_AND_EVASION: Gear = {
  weaponClasses: ["Bows", "Quivers"],
  armourClasses: ["Body Armours", "Boots", "Gloves", "Helmets"],
  defences: ["evasion"],
};

/** The row « Rare of the build » of dark fantasy. */
const BUILD_RARE = [
  "\tSetTextColor 214 199 143",
  "\tSetBorderColor 133 122 78",
  "\tSetBackgroundColor 36 33 26",
];

function rares(lines: readonly string[], gear: Gear = BOWS_AND_EVASION) {
  const file = parseFilter(lines.join("\n"));
  const ruled = showBuildRares(file, gear, darkFantasy.rows.buildRare);
  return { lines: writeFilter(ruled).split("\n"), same: ruled === file };
}

describe("showBuildRares", () => {
  it("copies each tier that doesn't show, narrowed to the build, small and silent", () => {
    expect(rares(TIERS).lines).toEqual([
      ...TIERS.slice(0, 7),
      "Show # Filtersmith: SSF (rares of the build, weapons)",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Bows" "Quivers"',
      '\tBaseType == "Cavalry Bow" "Closed Helm"',
      "\tAreaLevel >= 65",
      "\tSetFontSize 32",
      ...BUILD_RARE,
      "",
      "Show # Filtersmith: SSF (rares of the build, evasion)",
      "\tBaseEnergyShield 0",
      "\tBaseEvasion > 0",
      "\tBaseArmour 0",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
      '\tBaseType == "Cavalry Bow" "Closed Helm"',
      "\tAreaLevel >= 65",
      "\tSetFontSize 32",
      ...BUILD_RARE,
      "",
      ...TIERS.slice(7, 15),
      "Show # Filtersmith: SSF (rares of the build, weapons)",
      "\tItemLevel >= 65",
      "\tRarity Rare",
      '\tClass == "Bows"',
      "\tAreaLevel >= 65",
      "\tSetFontSize 32",
      ...BUILD_RARE,
      "",
      "Show # Filtersmith: SSF (rares of the build, evasion)",
      "\tBaseEnergyShield 0",
      "\tBaseEvasion > 0",
      "\tBaseArmour 0",
      "\tItemLevel >= 65",
      "\tRarity Rare",
      '\tClass == "Body Armours"',
      "\tAreaLevel >= 65",
      "\tSetFontSize 32",
      ...BUILD_RARE,
      "",
      ...TIERS.slice(15),
    ]);
  });

  it("writes the smallest size of his tiers that show, turned on or off", () => {
    const file = parseFilter(TIERS.join("\n"));
    // 32 is the size of the tier turned off; the hidden one, at 35, isn't themed.
    expect(smallestRareSize(file)).toBe(32);
    const larger = parseFilter(
      TIERS.map((line) =>
        line.replace("SetFontSize 32", "SetFontSize 38"),
      ).join("\n"),
    );
    expect(smallestRareSize(larger)).toBe(38);
  });

  it("writes nothing with no weapon and no family, or with every tier shown", () => {
    const none: Gear = { weaponClasses: [], armourClasses: [], defences: [] };
    expect(rares(TIERS, none).same).toBe(true);
    expect(rares(TIERS.slice(0, 7)).same).toBe(true);
  });

  it("copies no tier with `Continue`, nor one of another row, and reads no size there", () => {
    const tier = (header: string, size: number, more: readonly string[]) => [
      header,
      "#\tItemLevel >= 75",
      "#\tRarity Rare",
      '#\tClass == "Bows"',
      `#\tSetFontSize ${size}`,
      ...more,
      "",
    ];
    const lines = [
      ...tier("#Show # $type->rr $tier->t4_a1 !gear_weakrare2", 32, [
        "#\tContinue",
      ]),
      ...tier("#Show # $type->rr $tier->t4_a2 !exotics_ctier", 26, []),
    ];
    const file = parseFilter(lines.join("\n"));
    const [, other] = blocksOf(file);
    expect(rowOf(readMarkers(other.tail))).not.toBe("gear");
    expect(rares(lines).same).toBe(true);
    expect(smallestRareSize(file)).toBeUndefined();
  });

  it("leaves the file it was given as it was", () => {
    const file = parseFilter(TIERS.join("\n"));
    const text = writeFilter(file);
    showBuildRares(file, BOWS_AND_EVASION, darkFantasy.rows.buildRare);
    expect(writeFilter(file)).toBe(text);
  });
});

// The 7 files: what sample shards and rares see in SSF, against trade.

const categoryOf = (block: Block | undefined): string => {
  const { type, tier } = readMarkers(block?.tail ?? "");
  return `${type?.join("->")} ${tier}`;
};

const blocksOf = (file: FilterFile): Block[] =>
  file.entries.filter((entry): entry is Block => entry.kind === "block");

const ITEM: Item = {
  class: "Bows",
  baseType: "A base NeverSink doesn't name",
  rarity: "Rare",
  areaLevel: 65,
  itemLevel: 65,
  dropLevel: 45,
  quality: 0,
  sockets: 0,
  unidentifiedTier: 1,
  width: 2,
  height: 3,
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

function shard(baseType: string, areaLevel: number, stackSize: number): Item {
  return {
    ...ITEM,
    class: "Stackable Currency",
    baseType,
    rarity: "Normal",
    areaLevel,
    itemLevel: areaLevel,
    dropLevel: 1,
    unidentifiedTier: 0,
    width: 1,
    height: 1,
    stackSize,
  };
}

const AREAS = [1, 16, 17, 40, 64, 65, 70, 75, 82];
const STACKS = [1, 2, 10, 40];
const CURRENCY = (names: readonly string[]) =>
  names.flatMap((name) =>
    AREAS.flatMap((area) => STACKS.map((stack) => shard(name, area, stack))),
  );
const SHARDS_ON_THE_GROUND = CURRENCY(SHARDS);
const OTHER_CURRENCY = CURRENCY([
  "Scroll of Wisdom",
  "Orb of Augmentation",
  "Chance Shard",
  "Exalted Orb",
]);

/** A build: two weapons and two families. */
const TRADE: Profile = {
  ...DEFAULT_PROFILE,
  weapons: ["bow", "quiver"],
  defences: ["evasion", "armour-energy-shield"],
};
const SSF: Profile = { ...TRADE, economy: "ssf" };

/** The defences of a base of a family: armour, evasion, energy shield. */
const FAMILIES = {
  evasion: { armour: 0, evasion: 100, energyShield: 0 },
  "armour-energy-shield": { armour: 100, evasion: 0, energyShield: 100 },
  armour: { armour: 100, evasion: 0, energyShield: 0 },
} as const;

const VARIANTS: readonly Partial<Item>[] = [
  {},
  { quality: 1 },
  { sockets: 1 },
  // The sizes NeverSink's blocks of salvage read, with a socket: gloves, boots and helmets,
  // a wand or a dagger.
  { sockets: 1, width: 2, height: 2 },
  { sockets: 1, width: 1, height: 3 },
  { sockets: 1, width: 1, height: 4 },
  { sockets: 1, width: 1, height: 1 },
  { unidentifiedTier: 0 },
  { unidentifiedTier: 2 },
  { unidentifiedTier: 4 },
  { corrupted: true },
  { mirrored: true },
  { alwaysShow: true },
  { identified: true, explicitMods: ["Merciless", "Hellion's", "Runic"] },
];

/**
 * Sample gear: the classes of the build and two it leaves (a crossbow, an armour of another
 * family), on a base of each of his tiers of rares and on one he doesn't tier, of each rarity,
 * in the campaign and the maps; whether each one is a rare of the build in the maps.
 */
function gearOf(file: FilterFile): { item: Item; build: boolean }[] {
  const taken = new Set<string>();
  const bases = ["t1_top", "t2_top", "t3_top", "t4_a1", "t5_a1"].flatMap(
    (tier) => {
      const block = blocksOf(file).find(
        (one) => categoryOf(one) === `rr ${tier}`,
      );
      const line = block?.lines.find(({ keyword }) => keyword === "BaseType");
      const names = readNames(line?.tail ?? "")?.names ?? [];
      const own = names.find((name) => !taken.has(name));
      for (const name of names) taken.add(name);
      return own === undefined ? [] : [own];
    },
  );
  expect(bases.length).toBeGreaterThanOrEqual(4);
  bases.push(ITEM.baseType);
  const classes: (readonly [string, Partial<Item>, boolean])[] = [
    ["Bows", {}, true],
    ["Quivers", {}, true],
    ["Crossbows", {}, false],
    ["Body Armours", FAMILIES.evasion, true],
    ["Gloves", FAMILIES["armour-energy-shield"], true],
    ["Helmets", FAMILIES.armour, false],
  ];
  const samples: { item: Item; build: boolean }[] = [];
  for (const [itemClass, defences, ofBuild] of classes)
    for (const baseType of bases)
      for (const [areaLevel, itemLevel] of [
        [40, 40],
        [64, 66],
        [65, 65],
        [65, 68],
        [70, 72],
        [75, 78],
        [78, 80],
        [80, 82],
      ])
        for (const rarity of ["Normal", "Magic", "Rare"] as const)
          for (const variant of VARIANTS)
            samples.push({
              item: {
                ...ITEM,
                ...defences,
                class: itemClass,
                baseType,
                rarity,
                areaLevel,
                itemLevel,
                ...variant,
              },
              build: ofBuild && rarity === "Rare" && areaLevel >= 65,
            });
  return samples;
}

/** A block by what it is: the same block of NeverSink's, or a block of Filtersmith's as written. */
const keyOf = (block: Block | undefined): string | Block | undefined =>
  block && isOwnBlock(block)
    ? writeFilter({ lineEnd: "\n", endsWithLineEnd: false, entries: [block] })
    : block;

const lookOf = (seen: Seen) => ({
  shown: seen.shown,
  actions: [...seen.actions],
});

const read = (name: string) =>
  parseFilter(
    readFileSync(new URL(`../base/${name}`, import.meta.url), "utf8"),
  );

const SOFT = applyRules(
  applyTheme(read("0-soft.filter"), darkFantasy),
  TRADE,
  darkFantasy,
).file;
const REGULAR = applyTheme(read("1-regular.filter"), darkFantasy);

/** The names the game reads in NeverSink's 7 files: those of his blocks turned on. */
const READ_NAMES = (() => {
  const classes = new Set<string>();
  const baseTypes = new Set<string>();
  for (const file of Object.keys(version.files)) {
    const names = listNamesRead(read(file));
    for (const name of names.classes) classes.add(name);
    for (const name of names.baseTypes) baseTypes.add(name);
  }
  return { classes, baseTypes };
})();

/** NeverSink's levels that show the shards, by the block of the supplies. */
const SHOWS_SHARDS = ["0-soft.filter", "1-regular.filter"];

describe.each(Object.keys(version.files))("SSF on %s", (name) => {
  const base = read(name);
  const themed = applyTheme(base, darkFantasy);
  const trade = applyRules(themed, TRADE, darkFantasy).file;
  const ssf = applyRules(themed, SSF, darkFantasy);

  it("reads what NeverSink does of a shard: one block decides, which shows them up to Regular", () => {
    const see = seeIn(base);
    for (const item of SHARDS_ON_THE_GROUND) {
      const seen = see(item);
      const which = `${item.baseType}, area ${item.areaLevel}, stack of ${item.stackSize}`;
      expect(categoryOf(seen.block), which).toBe("currency supplieslow");
      expect(seen.shown, which).toBe(SHOWS_SHARDS.includes(name));
    }
    // His blocks that name a shard, by its whole name or by a part of it: a closed list.
    const naming = blocksOf(base).filter((block) =>
      block.lines.some(
        (line) =>
          line.keyword === "BaseType" &&
          readNames(line.tail)?.names.some((part) =>
            SHARDS.some((one) => one.includes(part)),
          ),
      ),
    );
    expect(naming.map(categoryOf)).toEqual([
      "currency supplieslow",
      "currency exhide",
    ]);
  });

  it("shows every shard, everywhere, with the look of Regular", () => {
    expect(ssf.leftOut).toEqual([]);
    const see = seeIn(ssf.file);
    const regular = seeIn(REGULAR);
    for (const item of SHARDS_ON_THE_GROUND) {
      const seen = see(item);
      const which = `${item.baseType}, area ${item.areaLevel}, stack of ${item.stackSize}`;
      expect(seen.shown, which).toBe(true);
      expect(isOwnBlock(seen.block!), which).toBe(!SHOWS_SHARDS.includes(name));
      expect([...seen.actions], which).toEqual([...regular(item).actions]);
    }
  });

  it("shows every rare of the build in the maps that Soft shows, and leaves every other item as trade does", () => {
    const soft = seeIn(SOFT);
    const inTrade = seeIn(trade);
    const inSsf = seeIn(ssf.file);
    let shownAgain = 0;
    for (const { item, build } of gearOf(base)) {
      const which = `${item.rarity} ${item.class} ${item.baseType}, area ${item.areaLevel}, item level ${item.itemLevel}, quality ${item.quality}, sockets ${item.sockets}, tier ${item.unidentifiedTier}, corrupted ${item.corrupted}`;
      const was = inTrade(item);
      const seen = inSsf(item);
      if (build && soft(item).shown) expect(seen.shown, which).toBe(true);
      if (keyOf(seen.block) === keyOf(was.block)) {
        expect(lookOf(seen), which).toEqual(lookOf(was));
        continue;
      }
      // Only a rare of the build in the maps gets another block, one of SSF's: one that trade
      // hides, or one with some quality or a socket that a strict level shows after his tiers
      // for what it salvages into, then shown as a rare of the build.
      expect(build, which).toBe(true);
      if (was.shown) {
        expect(categoryOf(was.block), which).toMatch(/^rare->salvagable /);
        expect(item.quality > 0 || item.sockets > 0, which).toBe(true);
      }
      expect(seen.block?.tail, which).toMatch(
        /^ # Filtersmith: SSF \(rares of the build, /,
      );
      // Small, silent, in the row of the rares of the build.
      const actions = new Map(seen.actions);
      expect(actions.get("SetFontSize"), which).toBe(" 30");
      expect(actions.get("SetTextColor"), which).toBe(" 214 199 143");
      expect(actions.get("SetBorderColor"), which).toBe(" 133 122 78");
      for (const keyword of ["PlayAlertSound", "PlayEffect", "MinimapIcon"])
        expect(actions.has(keyword), `${which}: ${keyword}`).toBe(false);
      shownAgain++;
    }
    // Something shown again wherever his level hides a tier.
    const off = blocksOf(base).filter(
      (block) => categoryOf(block).startsWith("rr ") && block.disabled,
    );
    expect(shownAgain > 0).toBe(off.length > 0);
  });

  it("leaves every other currency to the block of NeverSink it had", () => {
    const inTrade = seeIn(trade);
    const inSsf = seeIn(ssf.file);
    for (const item of OTHER_CURRENCY) {
      const which = `${item.baseType}, area ${item.areaLevel}, stack of ${item.stackSize}`;
      expect(keyOf(inSsf(item).block), which).toEqual(
        keyOf(inTrade(item).block),
      );
    }
  });

  it("only adds blocks, each right before his block, and holds the craft on « Yes »", () => {
    const own = blocksOf(ssf.file).filter(isOwnBlock);
    for (const block of own.filter((one) => one.tail.includes("SSF"))) {
      const at = ssf.file.entries.indexOf(block);
      expect(ssf.file.entries[at + 1]).toEqual({ kind: "empty", text: "" });
      // Past the other copies in front of the same block, the block of his it stands for.
      let next: Entry | undefined = ssf.file.entries[at + 2];
      for (let index = at + 2; next && isOwnBlock(next); index += 2)
        next = ssf.file.entries[index + 2];
      const his = next as Block;
      if (block.tail.includes("currency shards")) {
        expect(categoryOf(his)).toBe("currency supplieslow");
        expect(his.keyword === "Hide" || his.disabled).toBe(true);
      } else {
        expect(categoryOf(his)).toMatch(/^rr /);
        expect(his.keyword === "Hide" || his.disabled).toBe(true);
      }
    }
    // The file without Filtersmith's blocks of SSF is the file of trade.
    const withoutSsf = (file: FilterFile) =>
      file.entries.filter(
        (entry, index) =>
          !(isOwnBlock(entry) && (entry as Block).tail.includes("SSF")) &&
          !(
            entry.kind === "empty" &&
            index > 0 &&
            isOwnBlock(file.entries[index - 1]) &&
            (file.entries[index - 1] as Block).tail.includes("SSF")
          ),
      );
    expect(writeFilter({ ...ssf.file, entries: withoutSsf(ssf.file) })).toBe(
      writeFilter(trade),
    );
    // The craft is held on « Yes »: « No » changes nothing in SSF.
    const noCraft = applyRules(themed, { ...SSF, craft: false }, darkFantasy);
    expect(writeFilter(noCraft.file)).toBe(writeFilter(ssf.file));
    expect(ownRulesOf(ssf.file).craft).toBe(false);
    expect(parseFilter(writeFilter(ssf.file))).toEqual(ssf.file);
  });

  it("writes only names that a block of his turned on names, in one of his 7 files", () => {
    // A copy of a tier turned off holds his names, which the game reads only where a block
    // turned on holds them: a name an update leaves in a tier turned off alone would make the
    // game refuse the whole file (specs.md, Generation pipeline, step 6).
    const every = applyRules(
      themed,
      { ...SSF, weapons: [...WEAPONS], defences: [...DEFENCES] },
      darkFantasy,
    ).file;
    const own = blocksOf(every).filter(
      (block) => isOwnBlock(block) && block.tail.includes("SSF"),
    );
    // None in Soft and Regular, which show the shards and turn every tier on.
    expect(own.length > 0).toBe(!SHOWS_SHARDS.includes(name));
    for (const block of own)
      for (const line of block.lines) {
        if (line.keyword !== "Class" && line.keyword !== "BaseType") continue;
        const held =
          line.keyword === "Class" ? READ_NAMES.classes : READ_NAMES.baseTypes;
        for (const named of readNames(line.tail)?.names ?? [])
          expect(held.has(named), `${line.keyword} "${named}"`).toBe(true);
      }
  });

  it("writes no line the game doesn't read in a block of his turned on, in one of his 7 files", () => {
    // A copy of a tier turned off holds the lines of that tier, which the game reads in the
    // files where NeverSink turns it on.
    const lines = shapesReadIn(Object.keys(version.files).map(read));
    const own = blocksOf(ssf.file).filter(
      (block) => isOwnBlock(block) && block.tail.includes("SSF"),
    );
    expect(own.length > 0).toBe(!SHOWS_SHARDS.includes(name));
    for (const block of own)
      for (const line of block.lines)
        expect(lines, `${line.keyword}${line.tail}`).toContain(shapeOf(line));
  });
});

describe("SSF through the generator, for every theme", () => {
  const strict = readFileSync(
    new URL("../base/3-strict.filter", import.meta.url),
    "utf8",
  );
  it.each(THEMES)(
    "draws the shards and the rares in the rows of %s",
    (theme) => {
      const { text, leftOut } = generateFilter({
        base: strict,
        theme,
        profile: SSF,
        date: new Date("2026-12-22T12:00:00Z"),
        table: undefined,
      });
      expect(leftOut).toEqual([]);
      const file = parseFilter(text);
      const own = blocksOf(file).filter(isOwnBlock);
      const actions = (block: Block) =>
        block.lines
          .filter((line) => line.kind === "action")
          .map((line) => `${line.keyword}${line.tail}`);
      // The shards: the look of his block in Regular, in the same theme.
      const regular = blocksOf(
        applyTheme(read("1-regular.filter"), theme),
      ).find((block) => categoryOf(block) === "currency supplieslow")!;
      const shardBlock = own.find((block) =>
        block.tail.includes("currency shards"),
      )!;
      expect(actions(shardBlock)).toEqual(actions(regular));
      // The rares: the row « Rare of the build » of the theme, as the highlight draws it, at the
      // smallest size.
      const copies = own.filter((block) =>
        block.tail.includes("rares of the build, "),
      );
      expect(copies.length).toBeGreaterThan(0);
      const highlight = own.find((block) =>
        block.tail.includes("rare of the build ("),
      )!;
      const colours = (block: Block) =>
        actions(block)
          .filter((line) => line.startsWith("Set") && line.includes("Color"))
          .map((line) => line.split(" ").slice(0, 4).join(" "));
      for (const copy of copies) {
        expect(actions(copy)[0]).toBe("SetFontSize 30");
        expect(colours(copy)).toEqual(colours(highlight));
      }
      // The header says what the file holds.
      expect(text).toContain("# Trade or SSF:      SSF\n");
      expect(text).toContain("# Crafting:          yes (always in SSF)\n");
      expect(text).toContain("# - SSF: the four currency shards stay shown;\n");
      expect(text).toContain(
        "# - SSF: the rares of your build stay shown in maps, small where NeverSink hides them;\n",
      );
    },
  );
});
