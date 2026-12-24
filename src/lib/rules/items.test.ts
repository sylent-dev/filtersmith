// The player's items (specs.md, Your items): the block each one writes, where the blocks go, the
// items left out when the table no longer holds their base; then, on each of NeverSink's 7 files
// through the generator, what sample items see with and without the player's items.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { generateFilter } from "../generate";
import { basesNamed, readBaseTable, type BaseTable } from "../items/bases";
import data from "../items/exiled-exchange-2/bases.json";
import type { ItemRarity, PastedItem } from "../items/pasted";
import type { BaseTableData } from "../items/table";
import { readNames } from "../parser/names";
import { parseFilter } from "../parser/parse";
import type { Rarity } from "../parser/rarity";
import type { Block, FilterFile } from "../parser/syntax";
import { writeChecked, writeFilter } from "../parser/write";
import { DEFAULT_PROFILE, type Profile } from "../profile/profile";
import { seeIn, type Item } from "../testing/evaluator";
import { blocksOf, shapeOf, shapesReadIn } from "../testing/neversink";
import { darkFantasy } from "../themes/dark-fantasy";
import { grimoire } from "../themes/grimoire";
import { inkAndVellum } from "../themes/ink-and-vellum";
import type { Theme } from "../themes/theme";
import { itemWords, readInTable, showItems } from "./items";
import { isOwnBlock, ownRulesOf } from "./own";

const table = readBaseTable(data as unknown as BaseTableData);

/** A table of a few bases, for what the table no longer holds after a patch. */
function tableOf(...rows: BaseTableData["bases"]): BaseTable {
  return readBaseTable({ ...(data as unknown as BaseTableData), bases: rows });
}

const RARE_STAFF: PastedItem = {
  bases: ["Gothic Quarterstaff"],
  rarity: "rare",
};

/** A short file as NeverSink writes his: his title, his table of contents, then a section. */
const NEVERSINK = [
  "#===============================================================================================================",
  "# NeverSink's Indepth Loot Filter - for Path of Exile 2",
  "#===============================================================================================================",
  "#",
  "# [[0100]] Gold",
  "# [[0200]] Currency",
  "",
  "#===============================================================================================================",
  "# [[0100]] Gold",
  "#===============================================================================================================",
  '# !! Waypoint c0.start : "Start - Override ALL rules" : "Gold"',
  "",
  "Show # %D7 $type->gold $tier->stack3 !gold_pilehuge",
  "\tStackSize >= 5000",
  '\tBaseType == "Gold"',
  "\tSetFontSize 40",
  "",
];

/** The lines of a text with the items, and the items left out. */
function items(
  lines: readonly string[],
  list: readonly PastedItem[],
  theme: Theme = darkFantasy,
  bases: BaseTable = table,
) {
  const file = parseFilter(lines.join("\n"));
  const ruled = showItems(file, list, bases, theme.rows.majorCurrency);
  return {
    lines: writeFilter(ruled.file).split("\n"),
    leftOut: ruled.leftOut,
    same: ruled.file === file,
  };
}

/** The three themes. */
const THEMES: readonly Theme[] = [darkFantasy, inkAndVellum, grimoire];

/** A colour of a theme as a line writes it: `#f0dfb4` → `240 223 180`. */
const colourOf = (hex: string): string =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(" ");

/**
 * The lines of the look of a pasted item, after its conditions: the size 45 and the three
 * colours of the major currency of the theme (specs.md, The look).
 */
function lookOf(theme: Theme): string[] {
  const { text, border, background } = theme.rows.majorCurrency;
  return [
    "\tSetFontSize 45",
    `\tSetTextColor ${colourOf(text)}`,
    `\tSetBorderColor ${colourOf(border)}`,
    `\tSetBackgroundColor ${colourOf(background)}`,
    "\tPlayAlertSound 1 300",
    "\tPlayEffect Orange",
    "\tMinimapIcon 0 Orange Moon",
  ];
}

describe("readInTable", () => {
  it("gives the page what the filters write and leave out", () => {
    const gone: PastedItem = { bases: ["Patched Ring"], rarity: "rare" };
    const half: PastedItem = {
      bases: ["Chain Vestments", "Patched Vestments"],
      rarity: "rare",
    };
    const list = [RARE_STAFF, gone, half];
    const read = readInTable(list, table);
    expect(read.written).toEqual([
      RARE_STAFF,
      { bases: ["Chain Vestments"], rarity: "rare" },
    ]);
    expect(read.leftOut).toEqual([gone]);
    // The item of the list itself, by which the page finds its line.
    expect(read.leftOut[0]).toBe(gone);
    const { written, leftOut } = showItems(
      parseFilter(NEVERSINK.join("\n")),
      list,
      table,
      darkFantasy.rows.majorCurrency,
    );
    expect({ written, leftOut }).toEqual(read);
  });
});

describe("showItems", () => {
  it("writes one block per item after NeverSink's table of contents, before his first section", () => {
    expect(items(NEVERSINK, [RARE_STAFF]).lines).toEqual([
      ...NEVERSINK.slice(0, 7),
      "Show # Filtersmith: your item (rare Gothic Quarterstaff)",
      "\tRarity Rare",
      '\tBaseType == "Gothic Quarterstaff"',
      ...lookOf(darkFantasy),
      "",
      ...NEVERSINK.slice(7),
    ]);
  });

  it("draws dark fantasy in its major currency, written out", () => {
    expect(lookOf(darkFantasy).slice(1, 4)).toEqual([
      "\tSetTextColor 240 223 180",
      "\tSetBorderColor 201 164 92",
      "\tSetBackgroundColor 74 26 22",
    ]);
  });

  it.each(THEMES.map((theme) => [theme.id, theme] as const))(
    "draws an item in the major currency of %s",
    (_, theme) => {
      expect(items(NEVERSINK, [RARE_STAFF], theme).lines.slice(10, 17)).toEqual(
        lookOf(theme),
      );
    },
  );

  it.each<readonly [ItemRarity, string[]]>([
    ["normal-magic", ["\tRarity Normal Magic"]],
    ["rare", ["\tRarity Rare"]],
    ["unique", ["\tRarity Unique"]],
    ["currency", []],
    ["gem", []],
    ["quest", []],
  ])("names the rarity %s by its condition, or none", (rarity, condition) => {
    const lines = items(NEVERSINK, [{ bases: ["Divine Orb"], rarity }]).lines;
    expect(lines.slice(8, 9 + condition.length)).toEqual([
      ...condition,
      '\tBaseType == "Divine Orb"',
    ]);
  });

  it("writes the items in the order of the list, each with the words of its header", () => {
    const list: PastedItem[] = [
      { bases: ["Gemini Bow"], rarity: "normal-magic" },
      { bases: ["Gothic Quarterstaff"], rarity: "unique" },
      { bases: ["Omen of Chance"], rarity: "currency" },
    ];
    const headers = items(NEVERSINK, list).lines.filter((line) =>
      line.startsWith("Show # Filtersmith"),
    );
    expect(headers).toEqual([
      "Show # Filtersmith: your item (normal or magic Gemini Bow)",
      "Show # Filtersmith: your item (unique Gothic Quarterstaff)",
      "Show # Filtersmith: your item (Omen of Chance)",
    ]);
  });

  it("names the two bases of a French name, and the base a runeforged item is made from", () => {
    const lines = items(NEVERSINK, [
      { bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" },
      { bases: ["Runeforged Divine Crown"], rarity: "rare" },
    ]).lines;
    expect(lines.filter((line) => /^Show|BaseType/.test(line))).toEqual([
      "Show # Filtersmith: your item (rare Chain Vestments or Mail Vestments)",
      '\tBaseType == "Chain Vestments" "Mail Vestments"',
      "Show # Filtersmith: your item (rare Runeforged Divine Crown)",
      '\tBaseType == "Runeforged Divine Crown" "Divine Crown"',
      "Show # %D7 $type->gold $tier->stack3 !gold_pilehuge",
      '\tBaseType == "Gold"',
    ]);
  });

  it("writes a name with accents as the table does, and the header of its block in ASCII", () => {
    const lines = items(NEVERSINK, [
      { bases: ["Legacy of Mjölner"], rarity: "gem" },
    ]).lines;
    expect(lines.slice(7, 9)).toEqual([
      "Show # Filtersmith: your item (Legacy of Mjolner)",
      '\tBaseType == "Legacy of Mjölner"',
    ]);
  });

  it("writes the name of the table, whatever the capitals the profile holds", () => {
    const lines = items(NEVERSINK, [
      { bases: ["gothic QUARTERSTAFF"], rarity: "rare" },
    ]).lines;
    expect(lines.slice(7, 10)).toEqual([
      "Show # Filtersmith: your item (rare Gothic Quarterstaff)",
      "\tRarity Rare",
      '\tBaseType == "Gothic Quarterstaff"',
    ]);
  });

  it("writes each name once, and reads a stored name in the table alone", () => {
    const lines = items(NEVERSINK, [
      { bases: ["Gothic Quarterstaff", "gothic quarterstaff"], rarity: "rare" },
      { bases: ["Runeforged Divine Crown", "Divine Crown"], rarity: "unique" },
      { bases: ["runeforged divine crown"], rarity: "rare" },
    ]).lines;
    expect(lines.filter((line) => /^Show # F|BaseType/.test(line))).toEqual([
      "Show # Filtersmith: your item (rare Gothic Quarterstaff)",
      '\tBaseType == "Gothic Quarterstaff"',
      "Show # Filtersmith: your item (unique Runeforged Divine Crown or Divine Crown)",
      '\tBaseType == "Runeforged Divine Crown" "Divine Crown"',
      "Show # Filtersmith: your item (rare Runeforged Divine Crown)",
      '\tBaseType == "Runeforged Divine Crown" "Divine Crown"',
      '\tBaseType == "Gold"',
    ]);
    // A French name is the client's, never a base of the table: the profile keeps English ones.
    const french: PastedItem = { bases: ["Habits en mailles"], rarity: "rare" };
    expect(items(NEVERSINK, [french]).leftOut).toEqual([french]);
  });

  it("writes no second block for an item that is one already written, in other capitals", () => {
    const parsed = parseFilter(NEVERSINK.join("\n"));
    const twice = showItems(
      parsed,
      [RARE_STAFF, { bases: ["GOTHIC quarterstaff"], rarity: "rare" }],
      table,
      darkFantasy.rows.majorCurrency,
    );
    expect(twice.written).toEqual([RARE_STAFF]);
    expect(twice.leftOut).toEqual([]);
    expect(ownRulesOf(twice.file).items).toBe(1);
    // The same base of another rarity is another item.
    const unique: PastedItem = { ...RARE_STAFF, rarity: "unique" };
    expect(
      showItems(
        parsed,
        [RARE_STAFF, unique],
        table,
        darkFantasy.rows.majorCurrency,
      ).written,
    ).toEqual([RARE_STAFF, unique]);
  });

  it("gives the items written with the names of the table, for the header", () => {
    const stored: PastedItem = {
      bases: ["gothic QUARTERSTAFF", "Not A Base"],
      rarity: "rare",
    };
    expect(
      showItems(
        parseFilter(NEVERSINK.join("\n")),
        [stored],
        table,
        darkFantasy.rows.majorCurrency,
      ).written,
    ).toEqual([RARE_STAFF]);
  });

  it("leaves out an item whose bases the table no longer holds, or refuses", () => {
    const gone: PastedItem = { bases: ["Patched Ring"], rarity: "rare" };
    const levelled: PastedItem = {
      bases: ["Abyss Tablet"],
      rarity: "currency",
    };
    const tampered: PastedItem = {
      bases: ['Iron Ring"\n\tSetFontSize 1'],
      rarity: "rare",
    };
    expect(items(NEVERSINK, [gone, levelled, tampered])).toEqual({
      lines: NEVERSINK,
      leftOut: [gone, levelled, tampered],
      same: true,
    });
    const kept = items(NEVERSINK, [gone, RARE_STAFF, levelled]);
    expect(kept.leftOut).toEqual([gone, levelled]);
    expect(kept.lines.filter((line) => line.startsWith("Show # F"))).toEqual([
      "Show # Filtersmith: your item (rare Gothic Quarterstaff)",
    ]);
  });

  it("keeps the base of two the table still holds, and a runeforged base without its plain one", () => {
    const bases = tableOf(
      ["Mail Vestments", "Habits en mailles"],
      ["Runeforged Divine Crown", "Couronne divine runeforgée"],
    );
    const lines = items(
      NEVERSINK,
      [
        { bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" },
        { bases: ["Runeforged Divine Crown"], rarity: "rare" },
      ],
      darkFantasy,
      bases,
    ).lines;
    expect(lines.filter((line) => /^Show # F|BaseType/.test(line))).toEqual([
      "Show # Filtersmith: your item (rare Mail Vestments)",
      '\tBaseType == "Mail Vestments"',
      "Show # Filtersmith: your item (rare Runeforged Divine Crown)",
      '\tBaseType == "Runeforged Divine Crown"',
      '\tBaseType == "Gold"',
    ]);
  });

  it("goes before the section of the first block, not before one of its sub-sections", () => {
    const sub = [
      ...NEVERSINK.slice(0, 11),
      "#------------------------------------",
      "#   [0101] Piles",
      "#------------------------------------",
      ...NEVERSINK.slice(11),
    ];
    expect(items(sub, [RARE_STAFF]).lines.slice(6, 8)).toEqual([
      "",
      "Show # Filtersmith: your item (rare Gothic Quarterstaff)",
    ]);
  });

  it("goes after the comments before the first block when no section stands before it", () => {
    const noted = ["# a note", "", ...NEVERSINK.slice(12)];
    expect(items(noted, [RARE_STAFF]).lines.slice(0, 3)).toEqual([
      "# a note",
      "",
      "Show # Filtersmith: your item (rare Gothic Quarterstaff)",
    ]);
  });

  it("leaves out the plain base of a runeforged item when the table refuses it", () => {
    const bases = tableOf(
      ["Runeforged Abyss Tablet", null],
      ["Abyss Tablet", null, "levelled"],
    );
    const lines = items(
      NEVERSINK,
      [{ bases: ["Runeforged Abyss Tablet"], rarity: "rare" }],
      darkFantasy,
      bases,
    ).lines;
    expect(lines[9]).toBe('\tBaseType == "Runeforged Abyss Tablet"');
  });

  it("goes before the first block when no section stands before it, and at the end with none", () => {
    const blocks = NEVERSINK.slice(12);
    expect(items(blocks, [RARE_STAFF]).lines.slice(0, 2)).toEqual([
      "Show # Filtersmith: your item (rare Gothic Quarterstaff)",
      "\tRarity Rare",
    ]);
    // A file of comments alone: the blocks after them.
    expect(items(["# a note"], [RARE_STAFF]).lines.slice(0, 2)).toEqual([
      "# a note",
      "Show # Filtersmith: your item (rare Gothic Quarterstaff)",
    ]);
  });

  it("writes every accepted base of the table in a line that reads back as its name", () => {
    // An English base of two French names is two rows of the table: written once.
    const accepted = [
      ...new Set(
        (data as unknown as BaseTableData).bases
          .filter(([, , kind]) => kind === undefined)
          .map(([english]) => english),
      ),
    ];
    expect(accepted.length).toBeGreaterThan(2000);
    const file = showItems(
      parseFilter(NEVERSINK.join("\n")),
      accepted.map((english) => ({ bases: [english], rarity: "currency" })),
      table,
      darkFantasy.rows.majorCurrency,
    ).file;
    // The text reads back as the very tree, with no line end the game may read where the
    // parser reads none.
    const read = parseFilter(writeChecked(file));
    const written = read.entries.flatMap((entry) =>
      entry.kind === "block" && isOwnBlock(entry)
        ? entry.lines
            .filter((line) => line.keyword === "BaseType")
            .map((line) => readNames(line.tail)?.names[0])
        : [],
    );
    // A runeforged base writes its plain base second: the first name is the item's.
    expect(written).toEqual(accepted);
  });

  it("changes nothing without items, and leaves the file it was given as it was", () => {
    expect(items(NEVERSINK, [])).toEqual({
      lines: NEVERSINK,
      leftOut: [],
      same: true,
    });
    const file = parseFilter(NEVERSINK.join("\n"));
    showItems(file, [RARE_STAFF], table, darkFantasy.rows.majorCurrency);
    expect(writeFilter(file)).toBe(NEVERSINK.join("\n"));
  });

  it("is counted by the header of the file", () => {
    const file = parseFilter(
      items(NEVERSINK, [
        RARE_STAFF,
        { bases: ["Divine Orb"], rarity: "currency" },
      ]).lines.join("\n"),
    );
    expect(ownRulesOf(file).items).toBe(2);
  });
});

describe("the files of the test of a base the game doesn't know", () => {
  const fileOf = (name: string) =>
    parseFilter(
      readFileSync(
        new URL(`../../../docs/tests/${name}`, import.meta.url),
        "utf8",
      ),
    );

  it("reads the file alone as two blocks the parser knows, the first naming the base alone", () => {
    const file = fileOf("unknown-base-alone.filter");
    expect(file.entries.filter((entry) => entry.kind === "unknown")).toEqual(
      [],
    );
    const blocks = file.entries.filter(
      (entry): entry is Block => entry.kind === "block",
    );
    expect(blocks).toHaveLength(2);
    expect(readNames(blocks[0].lines[0].tail)?.names).toEqual([
      "Filtersmith Unknown Base",
    ]);
  });

  it("reads as two blocks the parser knows, the first naming the scroll", () => {
    const file = fileOf("unknown-base.filter");
    expect(file.entries.filter((entry) => entry.kind === "unknown")).toEqual(
      [],
    );
    const blocks = file.entries.filter(
      (entry): entry is Block => entry.kind === "block",
    );
    expect(blocks).toHaveLength(2);
    expect(readNames(blocks[0].lines[0].tail)?.names).toEqual([
      "Filtersmith Unknown Base",
      "Scroll of Wisdom",
    ]);
    expect(basesNamed(table, "en", "Filtersmith Unknown Base")).toEqual([]);
  });
});

describe("itemWords", () => {
  it("writes the rarity a filter reads, then the bases", () => {
    expect(itemWords(RARE_STAFF)).toBe("rare Gothic Quarterstaff");
    expect(itemWords({ bases: ["Gemini Bow"], rarity: "normal-magic" })).toBe(
      "normal or magic Gemini Bow",
    );
    expect(itemWords({ bases: ["Maraketh Cipher"], rarity: "quest" })).toBe(
      "Maraketh Cipher",
    );
  });

  it("writes plain ASCII on one line, whatever the profile holds", () => {
    expect(
      itemWords({
        bases: ["Oisín’s\u2028Oath\t\x7fRing\u0000"],
        rarity: "normal-magic",
      }),
    ).toBe("normal or magic Oisin?s Oath ?Ring?");
    expect(itemWords({ bases: ["Iron\x7fRing"], rarity: "rare" })).toBe(
      "rare Iron?Ring",
    );
  });

  it("writes the longest base of the table within an answer of the header", () => {
    const longest = (data as unknown as BaseTableData).bases
      .map(([english]) => english)
      .reduce((one, other) => (other.length > one.length ? other : one));
    const words = itemWords({ bases: [longest], rarity: "normal-magic" });
    expect(words).toBe(`normal or magic ${longest}`);
    // The column of an answer: 93 less the 19 of its name (header.ts).
    expect(words.length).toBeLessThanOrEqual(74);
  });
});

// Through the generator, on NeverSink's 7 files: every sample item of a pasted base and rarity
// stops at the block of its item, at the top, with the look of a pasted item, whatever the
// loot level; every other item stops at the block of NeverSink's or of a rule it had without
// the items, with the same look.

const read = (severity: string): string =>
  readFileSync(new URL(`../base/${severity}`, import.meta.url), "utf8");

/** The player's items of the sweep, and what each makes stand out. */
const SWEEP: readonly (readonly [PastedItem, readonly string[]])[] = [
  [{ bases: ["Gothic Quarterstaff"], rarity: "rare" }, ["Gothic Quarterstaff"]],
  [{ bases: ["Gemini Bow"], rarity: "normal-magic" }, ["Gemini Bow"]],
  [
    { bases: ["Gothic Quarterstaff"], rarity: "unique" },
    ["Gothic Quarterstaff"],
  ],
  [{ bases: ["Divine Orb"], rarity: "currency" }, ["Divine Orb"]],
  [
    { bases: ["Runeforged Divine Crown"], rarity: "rare" },
    ["Runeforged Divine Crown", "Divine Crown"],
  ],
  [
    { bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" },
    ["Chain Vestments", "Mail Vestments"],
  ],
  [{ bases: ["Amanamu's Tithe"], rarity: "gem" }, ["Amanamu's Tithe"]],
];

/** What each rarity of the list takes; nothing for every rarity. */
const TAKES: Readonly<Record<ItemRarity, readonly Rarity[] | undefined>> = {
  "normal-magic": ["Normal", "Magic"],
  rare: ["Rare"],
  unique: ["Unique"],
  currency: undefined,
  gem: undefined,
  quest: undefined,
};

/** The sample bases, by their class, with a base no item names. */
const SAMPLES: readonly (readonly [string, string])[] = [
  ["Quarterstaves", "Gothic Quarterstaff"],
  ["Bows", "Gemini Bow"],
  ["Stackable Currency", "Divine Orb"],
  ["Helmets", "Divine Crown"],
  ["Helmets", "Runeforged Divine Crown"],
  ["Body Armours", "Chain Vestments"],
  ["Body Armours", "Mail Vestments"],
  ["Support Gems", "Amanamu's Tithe"],
  ["Rings", "Iron Ring"],
  ["Stackable Currency", "Scroll of Wisdom"],
];

const RARITIES: readonly Rarity[] = ["Normal", "Magic", "Rare", "Unique"];

function* samples(): Generator<Item> {
  for (const [itemClass, baseType] of SAMPLES)
    for (const rarity of RARITIES)
      for (const areaLevel of [1, 30, 65, 82])
        for (const [quality, sockets, corrupted] of [
          [0, 0, false],
          [20, 0, false],
          [0, 2, false],
          [0, 0, true],
        ] as const)
          yield {
            class: itemClass,
            baseType,
            rarity,
            areaLevel,
            itemLevel: areaLevel,
            dropLevel: 1,
            quality,
            sockets,
            unidentifiedTier: 0,
            width: 2,
            height: 2,
            armour: itemClass === "Helmets" ? 100 : 0,
            evasion: itemClass === "Body Armours" ? 100 : 0,
            energyShield: 0,
            corrupted,
            twiceCorrupted: false,
            mirrored: false,
            identified: rarity !== "Normal",
            enchanted: false,
            alwaysShow: false,
            explicitMods: [],
            ...(itemClass === "Stackable Currency" ? { stackSize: 1 } : {}),
          };
}

/** The item of the list a sample stands out by, if any: the first, as the blocks are ordered. */
function pastedOf(sample: Item): PastedItem | undefined {
  return SWEEP.find(
    ([item, names]) =>
      names.includes(sample.baseType) &&
      (TAKES[item.rarity]?.includes(sample.rarity) ?? true),
  )?.[0];
}

const blockText = (block: Block | undefined): string =>
  block === undefined
    ? "none"
    : writeFilter({ lineEnd: "\n", endsWithLineEnd: false, entries: [block] });

/** The generated file of a profile, parsed. */
function generated(base: string, profile: Profile, theme: Theme): FilterFile {
  const { text, leftOut, itemsLeftOut } = generateFilter({
    base,
    theme,
    profile,
    date: new Date(2026, 11, 23, 12),
    table,
  });
  expect(leftOut).toEqual([]);
  expect(itemsLeftOut).toEqual([]);
  return parseFilter(text);
}

describe("the lines of the block of an item", () => {
  it("are read by the game in NeverSink's files, but the minimap icon", () => {
    // His icons are never an orange moon: the player's items have it to themselves (specs.md, The
    // look), and only the test in the game validates it.
    const shapes = shapesReadIn(
      Object.keys(version.files).map((severity) => parseFilter(read(severity))),
    );
    for (const theme of THEMES) {
      const file = parseFilter(
        items(
          NEVERSINK,
          SWEEP.map(([item]) => item),
          theme,
        ).lines.join("\n"),
      );
      const own = blocksOf(file).filter(isOwnBlock);
      expect(own).toHaveLength(SWEEP.length);
      const unread = new Set(
        own
          .flatMap((block) => block.lines.map(shapeOf))
          .filter((shape) => !shapes.has(shape)),
      );
      expect([...unread], theme.id).toEqual(["MinimapIcon 0 Orange Moon"]);
    }
  });
});

describe("the player's items on NeverSink's 7 files", () => {
  const profile: Profile = {
    ...DEFAULT_PROFILE,
    weapons: ["bow"],
    defences: ["armour"],
    craft: false,
    items: SWEEP.map(([item]) => item),
  };
  const without: Profile = { ...profile, items: [] };

  it.each(
    Object.keys(version.files).flatMap((severity) =>
      [darkFantasy, grimoire].map(
        (theme) => [severity, theme.id, theme] as const,
      ),
    ),
  )(
    "%s, %s: an item of a pasted base and rarity stops at its block",
    (severity, _, theme) => {
      const base = read(severity);
      const file = generated(base, profile, theme);
      const plain = generated(base, without, theme);
      // The blocks of the items come first of every block, in the order of the list.
      const blocks = file.entries.filter(
        (entry): entry is Block => entry.kind === "block",
      );
      expect(blocks.slice(0, SWEEP.length).map((block) => block.tail)).toEqual(
        SWEEP.map(([item]) => ` # Filtersmith: your item (${itemWords(item)})`),
      );
      // Then the very blocks of the file without the items, NeverSink's and the other rules'.
      const plainBlocks = plain.entries.filter(
        (entry): entry is Block => entry.kind === "block",
      );
      expect(blocks.slice(SWEEP.length).map(blockText)).toEqual(
        plainBlocks.map(blockText),
      );
      expect(plainBlocks.filter(isOwnBlock).length).toBeGreaterThan(1);
      const see = seeIn(file);
      const seePlain = seeIn(plain);
      const look = lookOf(theme).map((line) => line.trim());
      let standing = 0;
      // The samples of a pasted item the file without the items hides: by NeverSink, or by a
      // rule of Filtersmith (the gear the build doesn't use, the craft bases).
      let hiddenWithout = 0;
      let hiddenByRule = 0;
      for (const sample of samples()) {
        const seen = see(sample);
        const item = pastedOf(sample);
        if (item) {
          standing++;
          const had = seePlain(sample);
          if (!had.shown) hiddenWithout++;
          if (!had.shown && had.block && isOwnBlock(had.block)) hiddenByRule++;
          expect(seen.block?.tail, JSON.stringify(sample)).toBe(
            ` # Filtersmith: your item (${itemWords(item)})`,
          );
          expect(seen.shown).toBe(true);
          expect(
            [...seen.actions].map(([keyword, tail]) => `${keyword}${tail}`),
            JSON.stringify(sample),
          ).toEqual(look);
        } else {
          const had = seePlain(sample);
          expect(blockText(seen.block), JSON.stringify(sample)).toBe(
            blockText(had.block),
          );
          expect(seen.shown).toBe(had.shown);
          expect(seen.actions).toEqual(had.actions);
        }
      }
      // Every item of the list takes some samples.
      expect(standing).toBe(
        [...samples()].filter((sample) => pastedOf(sample)).length,
      );
      // 4 rarities × 4 areas × 4 states (plain, quality, sockets, corrupted) of the 8 bases the
      // items name, less the rarities their items don't take.
      expect(standing).toBe(256);
      // The items stand out where they would be hidden, by NeverSink and by the rules.
      // Soft hides none of these samples himself: only the rules do.
      if (severity === "0-soft.filter")
        expect(hiddenWithout).toBe(hiddenByRule);
      else expect(hiddenWithout).toBeGreaterThan(hiddenByRule);
      expect(hiddenByRule).toBeGreaterThan(0);
    },
  );
});
