// The scrolls and the currency of quality as the player asked for them (specs.md, Scrolls and
// quality): the block the rule writes for each currency at each level, where it goes, and, on each
// of NeverSink's 7 files, what each currency sees with and without it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { readMarkers } from "../parser/markers";
import { listNamesRead, readNames } from "../parser/names";
import { parseFilter } from "../parser/parse";
import type { Block, FilterFile } from "../parser/syntax";
import { writeFilter } from "../parser/write";
import {
  CURRENCIES,
  CURRENCY_BASES,
  CURRENCY_LEVELS,
  type Currency,
  type CurrencyLevel,
} from "../profile/currencies";
import { seeIn, type Item } from "../testing/evaluator";
import { blocksOf } from "../testing/neversink";
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { grimoire } from "../themes/grimoire";
import { inkAndVellum } from "../themes/ink-and-vellum";
import { themedFontSize, type Theme } from "../themes/theme";
import { CURRENCY_CLASS, LEVEL_SIZES, showCurrencies } from "./currencies";
import { isOwnBlock } from "./own";

/** The five of quality, which NeverSink treats alike. */
const QUALITY = CURRENCIES.slice(1);

/** The base types of the five, as NeverSink writes them in a list. */
const QUALITY_NAMES = QUALITY.map((one) => `"${CURRENCY_BASES[one]}"`).join(
  " ",
);

/**
 * NeverSink's blocks of the six, as he orders them: the first of the scroll, turned off, his tier
 * `c` of the currency, then the supplies, which name the scroll too.
 */
const NEVERSINK = [
  "Show # $type->currency->leveling $tier->magic",
  '\tClass == "Stackable Currency"',
  '\tBaseType == "Orb of Augmentation"',
  "",
  "#Show # %D3 $type->currency->leveling $tier->wisdomstart",
  '#\tClass == "Stackable Currency"',
  '#\tBaseType == "Scroll of Wisdom"',
  "#\tAreaLevel <= 17",
  "",
  "Show # %H6 $type->currency $tier->c !currency_c",
  '\tClass == "Incubators" "Stackable Currency"',
  `\tBaseType == "Exalted Orb" ${QUALITY_NAMES}`,
  "",
  "Show # %H1 $type->currency $tier->supplieslow !currency_supply4",
  '\tClass == "Incubators" "Stackable Currency"',
  '\tBaseType == "Alchemy Shard" "Scroll of Wisdom"',
  "",
];

/** The lines of the filter a text gives with the six at a level, and what was left out. */
function currencies(
  lines: readonly string[],
  level: CurrencyLevel | ((currency: Currency) => CurrencyLevel),
  theme: Theme = darkFantasy,
) {
  const file = parseFilter(lines.join("\n"));
  // The names the game reads: those of the blocks turned on (rules.ts).
  const names = listNamesRead(file);
  const levelFor = typeof level === "function" ? level : () => level;
  const ruled = showCurrencies(file, levelFor, theme, names);
  return {
    lines: writeFilter(ruled.file).split("\n"),
    leftOut: ruled.leftOut,
    same: ruled.file === file,
  };
}

/** The colours of a row of a theme: its text, its border, its background. */
type Colours = readonly [text: string, border: string, background: string];

/** The common and the useful currency of each theme (specs.md, The rows), written a second time. */
const ROWS: readonly (readonly [Theme, Colours, Colours])[] = [
  [
    darkFantasy,
    ["171 154 120", "74 64 48", "28 24 20"],
    ["217 189 130", "143 114 64", "43 33 20"],
  ],
  [
    inkAndVellum,
    ["181 168 142", "77 69 55", "28 25 21"],
    ["233 220 192", "160 138 100", "42 36 28"],
  ],
  [
    grimoire,
    ["200 184 144", "90 76 48", "42 36 24"],
    ["42 31 16", "138 106 42", "224 207 160"],
  ],
];

/** The block of a currency at a level, with the empty line after it, written without the rule. */
function blockOf(
  currency: Currency,
  level: CurrencyLevel,
  [text, border, background]: Colours,
): string[] {
  const start = [
    `${level === "hidden" ? "Hide" : "Show"} # Filtersmith: ${CURRENCY_BASES[currency]} (${level})`,
    '\tClass == "Stackable Currency"',
    `\tBaseType == "${CURRENCY_BASES[currency]}"`,
  ];
  const look = {
    // The look of what NeverSink's layers hide, whatever the theme.
    hidden: [
      "\tSetFontSize 18",
      "\tSetBorderColor 0 0 0 0",
      "\tSetBackgroundColor 20 20 0 0",
      "\tDisableDropSound True",
    ],
    discreet: [
      "\tSetFontSize 26",
      `\tSetTextColor ${text}`,
      "\tSetBorderColor 0 0 0 0",
      `\tSetBackgroundColor ${background}`,
    ],
    shown: [
      "\tSetFontSize 32",
      `\tSetTextColor ${text}`,
      `\tSetBorderColor ${border}`,
      `\tSetBackgroundColor ${background}`,
    ],
    imposing: [
      "\tSetFontSize 40",
      `\tSetTextColor ${text}`,
      `\tSetBorderColor ${border}`,
      // Opaque, as his tier `c`: without an alpha, the game draws a background at 240.
      `\tSetBackgroundColor ${background} 255`,
      "\tPlayAlertSound 2 300",
      // The beam flashes: the one that lasts is kept for the S tier.
      "\tPlayEffect White Temp",
      "\tMinimapIcon 1 Yellow Circle",
    ],
  }[level];
  return [...start, ...look, ""];
}

describe("showCurrencies", () => {
  for (const [theme, common, useful] of ROWS)
    it.each(CURRENCY_LEVELS)(
      `writes one block for each, in front of the first block that names it: %s (${theme.id})`,
      (level) => {
        const colours = level === "imposing" ? useful : common;
        expect(currencies(NEVERSINK, level, theme)).toEqual({
          lines: [
            ...NEVERSINK.slice(0, 4),
            // In front of a block turned off too.
            ...blockOf("scroll-of-wisdom", level, colours),
            ...NEVERSINK.slice(4, 9),
            // In the order of the questionnaire.
            ...QUALITY.flatMap((one) => blockOf(one, level, colours)),
            ...NEVERSINK.slice(9),
          ],
          leftOut: [],
          same: false,
        });
      },
    );

  it("gives each one its own level", () => {
    const levels: Readonly<Record<Currency, CurrencyLevel>> = {
      "scroll-of-wisdom": "imposing",
      "arcanists-etcher": "hidden",
      "armourers-scrap": "discreet",
      "blacksmiths-whetstone": "shown",
      "glassblowers-bauble": "hidden",
      "gemcutters-prism": "imposing",
    };
    const { lines } = currencies(NEVERSINK, (currency) => levels[currency]);
    expect(lines.filter((line) => line.includes("Filtersmith"))).toEqual([
      "Show # Filtersmith: Scroll of Wisdom (imposing)",
      "Hide # Filtersmith: Arcanist's Etcher (hidden)",
      "Show # Filtersmith: Armourer's Scrap (discreet)",
      "Show # Filtersmith: Blacksmith's Whetstone (shown)",
      "Hide # Filtersmith: Glassblower's Bauble (hidden)",
      "Show # Filtersmith: Gemcutter's Prism (imposing)",
    ]);
  });

  it("keeps the sizes on the font scale: each level over the one before, over hidden", () => {
    const sizes = Object.values(LEVEL_SIZES);
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
    expect(new Set(sizes).size).toBe(3);
    expect(LEVEL_SIZES.discreet).toBeGreaterThan(18);
    expect(themedFontSize(LEVEL_SIZES.discreet)).toBe(LEVEL_SIZES.discreet);
  });

  it("leaves the item class out when the file doesn't name it, and reports nothing: the rule is whole", () => {
    const lines = NEVERSINK.map((line) =>
      line.replaceAll('"Stackable Currency"', '"Currency"'),
    );
    const ruled = currencies(lines, "hidden");
    expect(ruled.leftOut).toEqual([]);
    // The block takes the same items: the base type alone tells the scroll.
    expect(ruled.lines.slice(4, 7)).toEqual([
      "Hide # Filtersmith: Scroll of Wisdom (hidden)",
      '\tBaseType == "Scroll of Wisdom"',
      "\tSetFontSize 18",
    ]);
  });

  it.each([
    [
      "names them in blocks turned off alone",
      NEVERSINK.map((line) => line.replace(/^(Show|\t)/, "#$1")),
    ],
    [
      "names them as a part of a name",
      NEVERSINK.map((line) => line.replace("BaseType ==", "BaseType")),
    ],
    ["names none", NEVERSINK.slice(0, 4)],
  ])("writes no block, and reports the six, when the file %s", (_, lines) => {
    for (const level of CURRENCY_LEVELS) {
      const ruled = currencies(lines, level);
      expect(ruled.same, level).toBe(true);
      // One cause, one name: the item class isn't reported with it.
      expect(ruled.leftOut, level).toEqual(
        CURRENCIES.map((one) => ({
          keyword: "BaseType",
          name: CURRENCY_BASES[one],
        })),
      );
    }
  });

  it("writes the others when the file no longer names one, which stays to NeverSink", () => {
    const lines = NEVERSINK.map((line) =>
      line.replace(` "Armourer's Scrap"`, ""),
    );
    const ruled = currencies(lines, "hidden");
    expect(ruled.leftOut).toEqual([
      { keyword: "BaseType", name: "Armourer's Scrap" },
    ]);
    const own = ruled.lines.filter((line) => line.startsWith("Hide # Filter"));
    expect(own).toHaveLength(5);
    expect(ruled.lines.join("\n")).not.toContain("Armourer's Scrap");
  });

  it("goes in front of NeverSink's block, not of a block of Filtersmith's", () => {
    const lines = [
      "Show # Filtersmith: a block of another rule",
      '\tBaseType == "Scroll of Wisdom"',
      "",
      ...NEVERSINK,
    ];
    const ruled = currencies(lines, "shown").lines;
    expect(ruled.slice(0, 7)).toEqual(lines.slice(0, 7));
    expect(ruled[7]).toBe("Show # Filtersmith: Scroll of Wisdom (shown)");
  });

  it.each([
    ["at its start", '\tBaseType "Scroll"'],
    ["after `=`", '\tBaseType = "Scroll"'],
    ["at its end", '\tBaseType "of Wisdom"'],
    ["among other parts", '\tBaseType "Shard" "Wisdom"'],
  ])(
    "goes in front of a block that names the currency by a part of its name, %s",
    (_, condition) => {
      // The game looks for such a part in the names: this block takes the scroll too.
      const lines = [
        "Show # $type->currency $tier->other",
        '\tBaseType "Shard" "Wisdom of" "Scrolls"',
        "",
        "Show # $type->currency $tier->scrolls",
        condition,
        "",
        ...NEVERSINK,
      ];
      const ruled = currencies(lines, "shown").lines;
      // Not in front of the first block, whose parts aren't in the name of the scroll.
      expect(ruled.slice(0, 3)).toEqual(lines.slice(0, 3));
      expect(ruled[3]).toBe("Show # Filtersmith: Scroll of Wisdom (shown)");
      // The scroll alone: the others keep their place, further down.
      expect(ruled.slice(11, 14)).toEqual(lines.slice(3, 6));
    },
  );

  it("doesn't take a block that names everything but the currency for one that names it", () => {
    const lines = [
      "Show # $type->currency $tier->rest",
      '\tBaseType != "Scroll of Wisdom"',
      "",
      ...NEVERSINK,
    ];
    expect(currencies(lines, "shown").lines.slice(0, 7)).toEqual(
      lines.slice(0, 7),
    );
  });

  it("leaves the file it was given as it was", () => {
    const file = parseFilter(NEVERSINK.join("\n"));
    showCurrencies(file, () => "hidden", darkFantasy, listNamesRead(file));
    expect(writeFilter(file)).toBe(NEVERSINK.join("\n"));
  });
});

/** A currency on the ground. */
function currency(
  baseType: string,
  areaLevel: number,
  stackSize: number,
): Item {
  return {
    class: "Stackable Currency",
    baseType,
    rarity: "Normal",
    areaLevel,
    itemLevel: areaLevel,
    dropLevel: 1,
    quality: 0,
    sockets: 0,
    unidentifiedTier: 0,
    width: 1,
    height: 1,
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
    stackSize,
  };
}

/** The areas around each limit of NeverSink's blocks, and the sizes of a stack. */
const AREAS = [1, 16, 17, 18, 64, 65, 70, 75, 82, 90];
const STACKS = [1, 2, 10, 40];
const onTheGround = (baseType: string): Item[] =>
  AREAS.flatMap((area) =>
    STACKS.map((stack) => currency(baseType, area, stack)),
  );
const whereOf = ({ baseType, areaLevel, stackSize }: Item): string =>
  `${baseType}, area ${areaLevel}, stack of ${stackSize}`;

/** Other currency NeverSink's blocks of the six name, and some they don't. */
const OTHER_CURRENCY = [
  "Alchemy Shard",
  "Artificer's Shard",
  "Regal Shard",
  "Transmutation Shard",
  "Orb of Augmentation",
  "Exalted Orb",
  "Orb of Alchemy",
  "Greater Jeweller's Orb",
].flatMap(onTheGround);

const categoryOf = (block: Block | undefined): string => {
  const { type, tier } = readMarkers(block?.tail ?? "");
  return `${type?.join("->")} ${tier}`;
};

/** The lines of a block that draw or sound, as they are written. */
const actionsOf = (block: Block): string[] =>
  block.lines
    .filter((line) => line.kind === "action")
    .map((line) => `${line.keyword}${line.tail}`);

/** Whether the names of a block may be those of a base type: its item class and its name. */
function mayName(block: Block, base: string): boolean {
  return block.lines.every((line) => {
    if (line.keyword !== "Class" && line.keyword !== "BaseType") return true;
    const read = readNames(line.tail);
    if (!read) throw new RangeError(`Not read: ${line.keyword}${line.tail}`);
    const name = line.keyword === "Class" ? CURRENCY_CLASS : base;
    return read.operator === "=="
      ? read.names.includes(name)
      : read.names.some((part) => name.includes(part));
  });
}

/**
 * What NeverSink does of a scroll (specs.md, Scrolls and quality), by file: shown in the campaign
 * and, in the maps, in his two softest files; hidden everywhere from Very Strict.
 */
const NEVERSINK_SHOWS: Readonly<
  Record<string, { readonly campaign: boolean; readonly maps: boolean }>
> = {
  "0-soft.filter": { campaign: true, maps: true },
  "1-regular.filter": { campaign: true, maps: true },
  "2-semi-strict.filter": { campaign: true, maps: false },
  "3-strict.filter": { campaign: true, maps: false },
  "4-very-strict.filter": { campaign: false, maps: false },
  "5-uber-strict.filter": { campaign: false, maps: false },
  "6-uber-plus-strict.filter": { campaign: false, maps: false },
};

describe.each(Object.keys(version.files))("the six on %s", (name) => {
  const text = readFileSync(
    new URL(`../base/${name}`, import.meta.url),
    "utf8",
  );
  const base = parseFilter(text);
  const themed = applyTheme(base, darkFantasy);
  const names = listNamesRead(themed);
  const rule = (level: CurrencyLevel) =>
    showCurrencies(themed, () => level, darkFantasy, names);
  /** NeverSink's block of a category, of which there is one. */
  const only = (file: FilterFile, category: string): Block => {
    const found = blocksOf(file).filter((one) => categoryOf(one) === category);
    expect(found, category).toHaveLength(1);
    return found[0]!;
  };

  it("reads what NeverSink does of a scroll: three blocks, by the area", () => {
    const see = seeIn(base);
    const shows = NEVERSINK_SHOWS[name]!;
    for (const item of onTheGround("Scroll of Wisdom")) {
      const seen = see(item);
      const campaign = item.areaLevel <= 64;
      // His two blocks of the campaign, when they are on; then the block of the supplies.
      const expected = !shows.campaign
        ? "currency supplieslow"
        : item.areaLevel <= 17
          ? "currency->leveling wisdomstart"
          : campaign
            ? "currency->leveling wisdom"
            : "currency supplieslow";
      expect(categoryOf(seen.block), whereOf(item)).toBe(expected);
      expect(seen.shown, whereOf(item)).toBe(
        campaign ? shows.campaign : shows.maps,
      );
    }
  });

  it("reads what he does of the currency of quality: his tier c, shown everywhere", () => {
    const see = seeIn(base);
    for (const one of QUALITY)
      for (const item of onTheGround(CURRENCY_BASES[one])) {
        const seen = see(item);
        expect(categoryOf(seen.block), whereOf(item)).toBe("currency c");
        expect(seen.shown, whereOf(item)).toBe(true);
      }
  });

  it("holds the blocks of NeverSink that name each one, by its whole name", () => {
    for (const one of CURRENCIES) {
      // By its whole name or by a part of it.
      const naming = blocksOf(base).filter((block) =>
        block.lines.some(
          (line) =>
            line.keyword === "BaseType" &&
            readNames(line.tail)?.names.some((part) =>
              CURRENCY_BASES[one].includes(part),
            ),
        ),
      );
      expect(naming.map(categoryOf), one).toEqual(
        one === "scroll-of-wisdom"
          ? [
              "currency->leveling wisdomstart",
              "currency->leveling wisdom",
              "currency supplieslow",
              "currency exhide",
            ]
          : ["currency c", "currency exhide"],
      );
      for (const block of naming)
        for (const line of block.lines)
          if (line.keyword === "BaseType")
            expect(readNames(line.tail)?.operator).toBe("==");
      expect(names.baseTypes.has(CURRENCY_BASES[one]), one).toBe(true);
    }
    expect(names.classes.has(CURRENCY_CLASS)).toBe(true);
  });

  it("gives « shown » the size of his scrolls of the campaign", () => {
    const wisdom = only(base, "currency->leveling wisdom");
    expect(actionsOf(wisdom)).toEqual([
      "SetFontSize 35",
      "SetTextColor 170 158 130",
    ]);
    expect(LEVEL_SIZES.shown).toBe(themedFontSize(35));
  });

  it("gives « imposing » the look of his tier c, as the theme draws it", () => {
    const own = blocksOf(rule("imposing").file).filter(isOwnBlock);
    expect(own).toHaveLength(6);
    const tier = only(themed, "currency c");
    for (const block of own)
      expect(actionsOf(block), block.tail).toEqual(
        // 255 is the default of the game for a text and a border, not for a background (240).
        actionsOf(tier).map((line) =>
          line.replace(/^(Set(?:Text|Border)Color.*) 255$/, "$1"),
        ),
      );
  });

  it.each(CURRENCY_LEVELS)(
    "adds one block for each, right before his first block that names it: %s",
    (level) => {
      const { file, leftOut } = rule(level);
      expect(leftOut).toEqual([]);
      const own = file.entries.filter(isOwnBlock);
      expect(own).toHaveLength(6);
      const before = own.map((block) => {
        const at = file.entries.indexOf(block);
        expect(file.entries[at + 1]).toEqual({ kind: "empty", text: "" });
        const next = file.entries
          .slice(at + 1)
          .find((entry) => entry.kind === "block" && !isOwnBlock(entry));
        return categoryOf(next as Block);
      });
      expect(before.sort()).toEqual([
        ...QUALITY.map(() => "currency c"),
        "currency->leveling wisdomstart",
      ]);
      // The file without the blocks and their empty lines is the themed file, entry for entry.
      const rest = file.entries.filter(
        (entry, index) =>
          !isOwnBlock(entry) &&
          !(index > 0 && isOwnBlock(file.entries[index - 1]!)),
      );
      expect(rest).toHaveLength(themed.entries.length);
      expect(
        rest.every((entry, index) => entry === themed.entries[index]),
      ).toBe(true);
      // It reads back from its text as the same tree.
      expect(parseFilter(writeFilter(file))).toEqual(file);
    },
  );

  it.each(CURRENCY_LEVELS)(
    "does of each one what « %s » asks, in every area and for every stack",
    (level) => {
      const { file } = rule(level);
      const see = seeIn(file);
      for (const one of CURRENCIES) {
        const own = blocksOf(file).find(({ tail }) =>
          tail.startsWith(` # Filtersmith: ${CURRENCY_BASES[one]} (`),
        )!;
        for (const item of onTheGround(CURRENCY_BASES[one])) {
          const seen = see(item);
          expect(seen.block, whereOf(item)).toBe(own);
          expect(seen.shown, whereOf(item)).toBe(level !== "hidden");
          // Nothing a block before it wrote stays on the item: its look is the block's alone.
          expect(
            [...seen.actions].map(([keyword, tail]) => `${keyword}${tail}`),
            whereOf(item),
          ).toEqual(actionsOf(own));
        }
      }
    },
  );

  it("leaves every other currency to the block of NeverSink it had", () => {
    const before = seeIn(themed);
    for (const level of CURRENCY_LEVELS) {
      const after = seeIn(rule(level).file);
      for (const item of OTHER_CURRENCY) {
        const seen = after(item);
        expect(seen.block, `${level}: ${whereOf(item)}`).toBeDefined();
        expect(seen.block, `${level}: ${whereOf(item)}`).toBe(
          before(item).block,
        );
      }
    }
  });

  it("stands after no block of his that one of the six could reach", () => {
    // The blocks turned on before Filtersmith's whose names may be those of the currency each ask
    // for what a currency isn't: the sample items of this test don't decide alone.
    const blocks = blocksOf(rule("discreet").file);
    // A currency has no quality and isn't corrupted in the game; that it isn't a rare is the
    // guess of the evaluator (testing/evaluator.ts, the third one).
    const NOT_A_CURRENCY = [
      "Quality >= 21",
      "TwiceCorrupted True",
      "Rarity Rare",
    ];
    for (const one of CURRENCIES) {
      const own = blocks.findIndex(({ tail }) =>
        tail.startsWith(` # Filtersmith: ${CURRENCY_BASES[one]} (`),
      );
      expect(own, one).toBeGreaterThan(0);
      const before = blocks
        .slice(0, own)
        .filter(
          (block) => !block.disabled && mayName(block, CURRENCY_BASES[one]),
        );
      for (const block of before) {
        const conditions = block.lines.map(
          (line) => `${line.keyword}${line.tail}`,
        );
        expect(
          conditions.some((condition) => NOT_A_CURRENCY.includes(condition)),
          `${one}: ${block.keyword}${block.tail}`,
        ).toBe(true);
      }
    }
  });
});
