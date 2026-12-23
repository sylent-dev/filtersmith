// The bases worth crafting on, hidden when the player doesn't craft (specs.md, Do you craft?):
// the blocks the rule writes, where they go, and, on each of NeverSink's 7 files, what a craft
// base sees with and without them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { generateFilter } from "../generate";
import { readMarkers } from "../parser/markers";
import { readNames } from "../parser/names";
import { parseFilter } from "../parser/parse";
import type { Block, FilterFile } from "../parser/syntax";
import { writeFilter } from "../parser/write";
import { DEFAULT_PROFILE, WEAPONS } from "../profile/profile";
import { seeIn, type Item, type Seen } from "../testing/evaluator";
import {
  blocksOf,
  isDecorator,
  placementOf,
  shapeOf,
  shapesReadIn,
  soughtModifiersOf,
  typeOf,
  VALUE_CATEGORIES,
} from "../testing/neversink";
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { THEMES } from "../themes/themes";
import { CRAFT_TYPES, hideCraftBases } from "./craft";
import { ARMOUR_CLASSES, weaponClassesOf } from "./gear";
import { isOwnBlock } from "./own";

/** NeverSink's blocks of the craft bases, as he orders them: decorator, high levels, ordinary. */
const NEVERSINK = [
  "Show # $type->endgame->normalcraft->decorator $tier->normal82 !itemproperty_toplevelbased1",
  "\tItemLevel >= 82",
  "\tRarity Normal Magic",
  "\tSetBorderColor 122 87 0",
  "\tContinue",
  "",
  "Show # %D9 $type->endgame->normalcraft->economy $tier->group1t1 !itemproperty_aecocraft",
  "\tItemLevel >= 82",
  "\tRarity Normal",
  '\tBaseType == "Vile Robe"',
  "\tSetFontSize 45",
  "",
  "Show # %D3 $type->endgame->normalcraft->extra $tier->wands !itemproperty_toplevelbased1",
  "\tMirrored False",
  "\tCorrupted False",
  "\tItemLevel >= 81",
  "\tRarity Normal Magic",
  '\tClass == "Sceptres" "Staves" "Wands"',
  '\tBaseType == "Dueling Wand"',
  "\tSetBorderColor 122 87 0",
  "",
  "Show # %D5 $type->endgame->normalcraft->any $tier->t1ideallevel !gear_unstyled",
  "\tItemLevel >= 82",
  "\tRarity Normal Magic",
  '\tBaseType == "Gemini Bow"',
  "",
  "#Show # $type->endgame->normalcraft->any $tier->t3ideallevel !gear_unstyled",
  "#\tItemLevel >= 82",
  "#\tRarity Normal Magic",
  '#\tBaseType == "Warbow"',
  "",
  "Show # %D4 $type->endgame->normalcraft->any $tier->t1 !gear_unstyled",
  "\tRarity Normal Magic",
  '\tBaseType == "Gemini Bow"',
  "\tAreaLevel >= 65",
  "",
  "Show # %D7 $type->endgame->jewellery $tier->jt1ideallevel !gear_highlightdrop2",
  "\tItemLevel >= 82",
  '\tBaseType == "Ruby Ring"',
  "",
];

/** The lines of what hides, after the conditions: the look of NeverSink's layers that hide. */
const HIDDEN = [
  "\tSetFontSize 18",
  "\tSetBorderColor 0 0 0 0",
  "\tSetBackgroundColor 20 20 0 0",
  "\tDisableDropSound True",
];

/** What a block that hides leaves shown, at its top (rules/hide.ts). */
const KEPT = ["\tSockets 0", "\tQuality 0", "\tAlwaysShow False"];

function craft(lines: readonly string[]) {
  const file = parseFilter(lines.join("\n"));
  const ruled = hideCraftBases(file);
  return { lines: writeFilter(ruled).split("\n"), same: ruled === file };
}

describe("hideCraftBases", () => {
  it("writes a block that hides in front of each block of a high item level turned on", () => {
    expect(craft(NEVERSINK).lines).toEqual([
      ...NEVERSINK.slice(0, 12),
      "Hide # Filtersmith: bases worth crafting on (wands)",
      ...KEPT,
      "\tMirrored False",
      "\tCorrupted False",
      "\tItemLevel >= 81",
      "\tRarity Normal Magic",
      '\tClass == "Sceptres" "Staves" "Wands"',
      '\tBaseType == "Dueling Wand"',
      ...HIDDEN,
      "",
      ...NEVERSINK.slice(12, 21),
      "Hide # Filtersmith: bases worth crafting on (t1ideallevel)",
      ...KEPT,
      "\tItemLevel >= 82",
      "\tRarity Normal Magic",
      '\tBaseType == "Gemini Bow"',
      ...HIDDEN,
      "",
      ...NEVERSINK.slice(21),
    ]);
  });

  it("leaves a file with none of these blocks turned on as it is", () => {
    // The decorator, the economy bases, a tier turned off, the ordinary tier, the jewellery.
    const none = [...NEVERSINK.slice(0, 12), ...NEVERSINK.slice(26)];
    expect(craft(none)).toEqual({ lines: none, same: true });
  });

  it("copies no decorator, though it asks for an item level", () => {
    // A decorator only marks an item on its way: a block that hides in front of it would hide
    // everything it marks.
    const decorator = [
      "Show # $type->endgame->normalcraft->any $tier->t1ideallevel !gear_unstyled",
      "\tItemLevel >= 82",
      "\tRarity Normal Magic",
      "\tSetBorderColor 122 87 0",
      "\tContinue",
      "",
    ];
    expect(craft(decorator)).toEqual({ lines: decorator, same: true });
  });

  it("leaves the file it was given as it was", () => {
    const file = parseFilter(NEVERSINK.join("\n"));
    const text = writeFilter(file);
    hideCraftBases(file);
    expect(writeFilter(file)).toBe(text);
  });
});

// The 7 files: what sample craft bases see.

const categoryOf = (block: Block | undefined): string => {
  const { type, tier } = readMarkers(block?.tail ?? "");
  return `${type?.join("->")} ${tier}`;
};

const isCraftType = (block: Block): boolean =>
  CRAFT_TYPES.some((path) => typeOf(block) === path.join("->"));

/** His blocks of the craft categories that ask for an item level: the ones the rule reads. */
const isHighLevelTier = (block: Block): boolean =>
  isCraftType(block) &&
  block.lines.some((line) => line.keyword === "ItemLevel");

/**
 * NeverSink's blocks of the craft categories that ask for an item level, in the order of his
 * file, with the files they are turned on in (1.0.1a): the list is closed, so that one an update
 * adds, or turns on, fails the test until it is read.
 */
const HIGH_LEVEL_TIERS: readonly (readonly [string, readonly string[]])[] = [
  [
    "endgame->normalcraft->extra wands",
    ["0-soft", "1-regular", "2-semi-strict", "3-strict"],
  ],
  [
    "endgame->normalcraft->any t1ideallevel",
    [
      "0-soft",
      "1-regular",
      "2-semi-strict",
      "3-strict",
      "4-very-strict",
      "5-uber-strict",
    ],
  ],
  [
    "endgame->normalcraft->any t2ideallevel",
    ["0-soft", "1-regular", "2-semi-strict"],
  ],
  ["endgame->normalcraft->any t3ideallevel", []],
  ["endgame->normalcraft->any minionsceptresoptional", []],
];

/** The names of the first block of a category and a tier. */
function namesOf(file: FilterFile, category: string): readonly string[] {
  const block = blocksOf(file).find((one) => categoryOf(one) === category);
  const line = block?.lines.find(({ keyword }) => keyword === "BaseType");
  if (!line) throw new Error(`No base types in ${category}`);
  return readNames(line.tail)?.names ?? [];
}

const PLAIN: Item = {
  class: "Bows",
  baseType: "A base NeverSink doesn't name",
  rarity: "Normal",
  areaLevel: 82,
  itemLevel: 82,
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

/** What makes an item more than its base, its rarity and where it drops. */
const VARIANTS: readonly Partial<Item>[] = [
  {},
  { quality: 1 },
  { quality: 21 },
  { sockets: 1 },
  { sockets: 2 },
  { unidentifiedTier: 0 },
  { unidentifiedTier: 2 },
  { unidentifiedTier: 4 },
  { corrupted: true },
  { mirrored: true },
  { alwaysShow: true },
  { identified: true, explicitMods: ["Merciless", "Hellion's", "Runic"] },
];

/** The item classes of the weapons and of the armour. */
const GEAR_CLASSES: ReadonlySet<string> = new Set([
  ...weaponClassesOf(WEAPONS),
  ...ARMOUR_CLASSES,
]);

/**
 * The craft bases shown to a file: two bases of the first of his tiers of item level 82 and one
 * of the second, that no economy block names, an economy base, the three wands, a ring and a
 * base he doesn't name; and, for each of his blocks of sought modifiers on weapons or armour, which the craft
 * bases are, an identified item of its class with these modifiers, on a base of the first tier. Of each rarity, in the maps, at
 * the item levels around his limits, plain or with one thing more.
 */
function samplesOf(file: FilterFile): Item[] {
  const economy = new Set(
    ["group1t1", "group1t2", "group2t1", "group2t2", "group3t2"].flatMap(
      (tier) => namesOf(file, `endgame->normalcraft->economy ${tier}`),
    ),
  );
  const own = (category: string) =>
    namesOf(file, category).filter((name) => !economy.has(name));
  const first = own("endgame->normalcraft->any t1ideallevel");
  const second = own("endgame->normalcraft->any t2ideallevel");
  // The item class and the base type are swept freely (testing/evaluator.ts): a body armour of
  // the first base keeps the defences of a piece of armour.
  const bases: (readonly [string, string, Partial<Item>])[] = [
    ["Bows", first[0], {}],
    ["Body Armours", first[1], { armour: 100 }],
    ["Bows", second[0], {}],
    ["One Hand Swords", [...economy][0], {}],
    ...namesOf(file, "endgame->normalcraft->extra wands").map(
      (wand) => ["Wands", wand, {}] as const,
    ),
    ["Rings", "Ruby Ring", {}],
    ["Bows", PLAIN.baseType, {}],
    ...soughtModifiersOf(file)
      .filter(({ classes }) => GEAR_CLASSES.has(classes[0]))
      .map(
        ({ classes, modifiers }) =>
          [
            classes[0],
            first[0],
            { identified: true, explicitMods: modifiers },
          ] as const,
      ),
  ];
  for (const [, name] of bases) expect(name).toBeDefined();
  const items: Item[] = [];
  for (const [itemClass, baseType, defences] of bases)
    for (const [areaLevel, itemLevel] of [
      [65, 65],
      [75, 78],
      [79, 80],
      [80, 81],
      [81, 82],
      [82, 82],
      [83, 84],
    ])
      for (const rarity of ["Normal", "Magic", "Rare", "Unique"] as const)
        for (const variant of rarity === "Unique" ? [{}] : VARIANTS)
          items.push({
            ...PLAIN,
            ...defences,
            class: itemClass,
            baseType,
            rarity,
            areaLevel,
            itemLevel,
            ...variant,
          });
  return items;
}

/** What the player would see of an item: shown or not, and every action on it. */
const lookOf = (seen: Seen) => ({
  shown: seen.shown,
  actions: [...seen.actions],
});

/**
 * The categories of NeverSink's blocks that may take, alone, an item the rule hides: the blocks
 * of the rule, the ordinary gear of the maps and of the campaign, and his layers that show what
 * is left (1.0.1a). Read alone, whatever their place in his file: a block he shows for its value
 * (a high unidentified tier, an exotic modifier, an economy base) that an update moves after the
 * craft bases would take such an item, and fail the test, where the sweep, which reads what
 * stops an item in his order, would not see it (review of step 6c-2). The list is closed tier by
 * tier, but for the normal and magic gear of the campaign, his blocks by weapon class and by
 * family, whose every tier is ordinary gear (rules/hide.ts): a category or a tier an update adds
 * fails the test until it is read and sorted here.
 */
const MAY_TAKE_ALONE = [
  "anyremaining restex",
  "endgame->normalcraft->any t1",
  "endgame->normalcraft->any t1ideallevel",
  "endgame->normalcraft->any t2ideallevel",
  "endgame->normalcraft->extra wands",
  "lowstrictnessshowlayer anyfinal",
  "lowstrictnessshowlayer normalmagicendgameany",
];

/** The categories of the campaign whose every tier is ordinary gear. */
const ORDINARY_OF_THE_CAMPAIGN = [
  "leveling->normalmagic->weapons ",
  "leveling->normalmagic->armours ",
];

const mayTakeAlone = (category: string): boolean =>
  MAY_TAKE_ALONE.includes(category) ||
  ORDINARY_OF_THE_CAMPAIGN.some((start) => category.startsWith(start));

/**
 * The categories of the blocks of NeverSink turned on that would take, each one alone, an item
 * the rule hides in `ruled`; sorted.
 */
function takersOf(base: FilterFile, ruled: FilterFile): string[] {
  const after = seeIn(ruled);
  const alone = blocksOf(base)
    .filter(
      (block) =>
        !block.disabled && block.keyword === "Show" && !isDecorator(block),
    )
    .map((block) => [block, seeIn({ ...base, entries: [block] })] as const);
  const takers = new Set<string>();
  for (const item of samplesOf(base)) {
    const seen = after(item);
    if (seen.block === undefined || !isOwnBlock(seen.block)) continue;
    for (const [block, see] of alone)
      if (see(item).block === block) takers.add(categoryOf(block));
  }
  return [...takers].sort();
}

describe.each(Object.keys(version.files))("the craft bases on %s", (name) => {
  const severity = name.replace(/\.filter$/, "");
  const text = readFileSync(
    new URL(`../base/${name}`, import.meta.url),
    "utf8",
  );
  const base = parseFilter(text);
  const themed = applyTheme(base, darkFantasy);
  const ruled = hideCraftBases(themed);

  it("holds NeverSink's blocks of the craft bases of a high item level, a closed list", () => {
    const tiers = blocksOf(base).filter(isHighLevelTier);
    expect(tiers.map(categoryOf)).toEqual(
      HIGH_LEVEL_TIERS.map(([category]) => category),
    );
    for (const [index, block] of tiers.entries()) {
      const [category, on] = HIGH_LEVEL_TIERS[index];
      expect(!block.disabled, category).toBe(on.includes(severity));
      expect(block.keyword, category).toBe("Show");
      expect(isDecorator(block), category).toBe(false);
    }
  });

  it("has nothing he shows for its value after the craft bases, by a closed list of his categories", () => {
    expect(placementOf(base, isHighLevelTier)).toEqual({
      before: VALUE_CATEGORIES,
      late: [],
    });
  });

  it("adds a block right before each of them turned on, and changes nothing else", () => {
    const own = blocksOf(ruled).filter(isOwnBlock);
    const on = HIGH_LEVEL_TIERS.filter(([, files]) => files.includes(severity));
    expect(own.map((block) => block.tail)).toEqual(
      on.map(
        ([category]) =>
          ` # Filtersmith: bases worth crafting on (${category.split(" ")[1]})`,
      ),
    );
    for (const block of own) {
      const at = ruled.entries.indexOf(block);
      expect(ruled.entries[at + 1]).toEqual({ kind: "empty", text: "" });
      // Named by the tier of the block of his that follows it.
      const next = ruled.entries[at + 2] as Block;
      expect(on.map(([category]) => category)).toContain(categoryOf(next));
      expect(block.tail).toBe(
        ` # Filtersmith: bases worth crafting on (${readMarkers(next.tail).tier})`,
      );
    }
    // The file without the blocks and their empty lines is the themed file, entry for entry.
    const rest = ruled.entries.filter(
      (entry, index) =>
        !isOwnBlock(entry) && !isOwnBlock(ruled.entries[index - 1] ?? entry),
    );
    expect(rest).toHaveLength(themed.entries.length);
    expect(rest.every((entry, index) => entry === themed.entries[index])).toBe(
      true,
    );
    expect(parseFilter(writeFilter(ruled))).toEqual(ruled);
  });

  it("hides what his blocks show as a craft base of a high item level, and nothing else", () => {
    const before = seeIn(themed);
    const after = seeIn(ruled);
    const high = new Set(HIGH_LEVEL_TIERS.map(([category]) => category));
    let hidden = 0;
    for (const item of samplesOf(base)) {
      const which = `${item.rarity} ${item.baseType}, item level ${item.itemLevel}, area ${item.areaLevel}, quality ${item.quality}, sockets ${item.sockets}, always shown ${item.alwaysShow}`;
      const was = before(item);
      const seen = after(item);
      const taken =
        was.block !== undefined &&
        high.has(categoryOf(was.block)) &&
        item.sockets === 0 &&
        item.quality === 0 &&
        !item.alwaysShow;
      if (taken) {
        hidden++;
        expect(seen.shown, which).toBe(false);
        expect(isOwnBlock(seen.block!), which).toBe(true);
        // The block right before the one that would have shown it.
        const at = ruled.entries.indexOf(seen.block!);
        expect(ruled.entries[at + 2], which).toBe(was.block);
      } else {
        expect(seen.block, which).toBe(was.block);
        expect(lookOf(seen), which).toEqual(lookOf(was));
      }
    }
    // Something to hide wherever a block of them is on.
    const on = HIGH_LEVEL_TIERS.some(([, files]) => files.includes(severity));
    expect(hidden > 0).toBe(on);
  });

  it("hides no item a block of his shown for its value would take, wherever it stands", () => {
    const takers = takersOf(base, ruled);
    expect(takers.filter((category) => !mayTakeAlone(category))).toEqual([]);
    expect(takers.length > 0).toBe(severity !== "6-uber-plus-strict");
  });

  it("never hides an economy base, a ring or a base he doesn't name", () => {
    const after = seeIn(ruled);
    for (const item of samplesOf(base)) {
      const seen = after(item);
      if (!isOwnBlock(seen.block ?? { kind: "empty", text: "" })) continue;
      expect(item.class).not.toBe("Rings");
      expect(item.baseType).not.toBe(PLAIN.baseType);
      expect(item.rarity === "Normal" || item.rarity === "Magic").toBe(true);
      expect(item.itemLevel).toBeGreaterThanOrEqual(81);
      // An economy base is hidden only as a magic item: his economy blocks take the normal ones.
      if (item.class === "One Hand Swords") expect(item.rarity).toBe("Magic");
    }
  });

  it("writes no line the game doesn't read in a block of his turned on, but two of the rule that hides", () => {
    const read = shapesReadIn([base]);
    // The two lines the second test in the game loads first (rules/hide.ts, `KEPT`).
    const unread = new Set(["Sockets 0", "AlwaysShow False"]);
    const own = blocksOf(ruled).filter(isOwnBlock);
    expect(own.length > 0).toBe(severity !== "6-uber-plus-strict");
    for (const block of own)
      for (const line of block.lines) {
        const written = `${line.keyword}${line.tail}`;
        if (unread.has(written)) continue;
        expect(read, written).toContain(shapeOf(line));
      }
  });
});

describe("the craft through the generator, for every theme", () => {
  const regular = readFileSync(
    new URL("../base/1-regular.filter", import.meta.url),
    "utf8",
  );
  it.each(THEMES)("hides the craft bases with the same look in %s", (theme) => {
    const { text } = generateFilter({
      base: regular,
      theme,
      profile: { ...DEFAULT_PROFILE, craft: false },
      date: new Date("2026-12-22T12:00:00Z"),
      table: undefined,
    });
    const own = blocksOf(parseFilter(text)).filter(
      (block) => isOwnBlock(block) && block.tail.includes("crafting"),
    );
    // The three blocks of Regular, in the look of what NeverSink's layers hide, whatever the
    // theme.
    expect(own.map((block) => block.tail)).toEqual([
      " # Filtersmith: bases worth crafting on (wands)",
      " # Filtersmith: bases worth crafting on (t1ideallevel)",
      " # Filtersmith: bases worth crafting on (t2ideallevel)",
    ]);
    for (const block of own)
      expect(
        block.lines
          .filter((line) => line.kind === "action")
          .map((line) => `\t${line.keyword}${line.tail}`),
      ).toEqual(HIDDEN);
    expect(text).toContain("# Trade or SSF:      trade\n");
    expect(text).toContain("# Crafting:          no\n");
    expect(text).toContain(
      "# - the bases worth crafting on, of a high item level, are hidden;\n",
    );
  });
});

describe("a base whose blocks of value come after the craft bases", () => {
  it("fails the test of what may take a hidden item alone", () => {
    // Regular, with his blocks of the magic items of a high unidentified tier moved after his
    // blocks of the craft bases of a high item level, in front of his first ordinary tier: the
    // sweep in his order no longer sees them, the test that reads each block alone does.
    const regular = parseFilter(
      readFileSync(
        new URL("../base/1-regular.filter", import.meta.url),
        "utf8",
      ),
    );
    const isMagicTier = (entry: FilterFile["entries"][number]) =>
      entry.kind === "block" && categoryOf(entry).startsWith("ut->magic ");
    const moved = regular.entries.filter(isMagicTier);
    expect(moved.length).toBeGreaterThan(0);
    const rest = regular.entries.filter((entry) => !isMagicTier(entry));
    const first = rest.findIndex(
      (entry) =>
        entry.kind === "block" &&
        categoryOf(entry) === "endgame->normalcraft->any t1",
    );
    const tampered: FilterFile = {
      ...regular,
      entries: [...rest.slice(0, first), ...moved, ...rest.slice(first)],
    };
    const takers = takersOf(tampered, hideCraftBases(tampered));
    expect(takers.filter((category) => !mayTakeAlone(category))).not.toEqual(
      [],
    );
  });
});
