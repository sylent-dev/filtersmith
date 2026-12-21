// The Scrolls of Wisdom as the player asked for them (specs.md, Scrolls of Wisdom): the block
// the rule writes for each answer, where it goes, and, on each of NeverSink's 7 files, what a
// scroll sees with and without it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { readMarkers } from "../parser/markers";
import { listNames, readNames } from "../parser/names";
import { parseFilter } from "../parser/parse";
import type { Block, FilterFile } from "../parser/syntax";
import { writeFilter } from "../parser/write";
import { SCROLLS, type Scrolls } from "../profile/profile";
import { seeIn, type Item } from "../testing/evaluator";
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { grimoire } from "../themes/grimoire";
import { inkAndVellum } from "../themes/ink-and-vellum";
import { themedFontSize, type Theme } from "../themes/theme";
import { isOwnBlock } from "./own";
import {
  DISCREET_SCROLL_SIZE,
  NEVERSINK_SCROLL_SIZE,
  SCROLL,
  SCROLL_CLASS,
  showScrolls,
} from "./scrolls";

/** NeverSink's blocks of the scrolls, as he orders them, the first one turned off. */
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
  "Show # %H1 $type->currency $tier->supplieslow !currency_supply4",
  '\tClass == "Incubators" "Stackable Currency"',
  '\tBaseType == "Alchemy Shard" "Scroll of Wisdom"',
  "",
];

/** The lines of the filter a text gives with the scrolls as asked, and what was left out. */
function scrolls(
  lines: readonly string[],
  answer: Scrolls,
  theme: Theme = darkFantasy,
) {
  const file = parseFilter(lines.join("\n"));
  // The names the game reads: those of the blocks turned on (rules.ts).
  const names = listNames({
    ...file,
    entries: file.entries.filter(
      (entry) => entry.kind !== "block" || !entry.disabled,
    ),
  });
  const ruled = showScrolls(file, answer, theme.rows.commonCurrency, names);
  return {
    lines: writeFilter(ruled.file).split("\n"),
    leftOut: ruled.leftOut,
    same: ruled.file === file,
  };
}

/** The common currency of each theme: its text, its border, its background (specs.md, The rows). */
const COMMON_CURRENCY: readonly (readonly [Theme, string, string, string])[] = [
  [darkFantasy, "171 154 120", "74 64 48", "28 24 20"],
  [inkAndVellum, "181 168 142", "77 69 55", "28 25 21"],
  [grimoire, "200 184 144", "90 76 48", "42 36 24"],
];

describe("showScrolls", () => {
  it("writes one block in front of the first block that names the scroll, turned on or off", () => {
    expect(scrolls(NEVERSINK, "discreet")).toEqual({
      lines: [
        ...NEVERSINK.slice(0, 4),
        "Show # Filtersmith: Scrolls of Wisdom (discreet)",
        '\tClass == "Stackable Currency"',
        '\tBaseType == "Scroll of Wisdom"',
        "\tSetFontSize 26",
        "\tSetTextColor 171 154 120",
        "\tSetBorderColor 0 0 0 0",
        "\tSetBackgroundColor 28 24 20",
        "",
        ...NEVERSINK.slice(4),
      ],
      leftOut: [],
      same: false,
    });
  });

  it.each(COMMON_CURRENCY)(
    "shows the scroll as a common currency of the theme, at the size of NeverSink's block ($0.id)",
    (theme, text, border, background) => {
      expect(scrolls(NEVERSINK, "show", theme).lines.slice(4, 12)).toEqual([
        "Show # Filtersmith: Scrolls of Wisdom (show)",
        '\tClass == "Stackable Currency"',
        '\tBaseType == "Scroll of Wisdom"',
        // NeverSink's 35, on the font scale of the themes (specs.md, What the theme writes).
        "\tSetFontSize 32",
        `\tSetTextColor ${text}`,
        `\tSetBorderColor ${border}`,
        `\tSetBackgroundColor ${background}`,
        "",
      ]);
    },
  );

  it.each(COMMON_CURRENCY)(
    "shows a discreet scroll smaller, in the text of the same row, with no border ($0.id)",
    (theme, text, _border, background) => {
      expect(scrolls(NEVERSINK, "discreet", theme).lines.slice(4, 12)).toEqual([
        "Show # Filtersmith: Scrolls of Wisdom (discreet)",
        '\tClass == "Stackable Currency"',
        '\tBaseType == "Scroll of Wisdom"',
        "\tSetFontSize 26",
        `\tSetTextColor ${text}`,
        "\tSetBorderColor 0 0 0 0",
        `\tSetBackgroundColor ${background}`,
        "",
      ]);
    },
  );

  it.each(COMMON_CURRENCY)(
    "hides the scroll with the look of what NeverSink's layers hide, whatever the theme ($0.id)",
    (theme) => {
      expect(scrolls(NEVERSINK, "hide", theme).lines.slice(4, 12)).toEqual([
        "Hide # Filtersmith: Scrolls of Wisdom (hide)",
        '\tClass == "Stackable Currency"',
        '\tBaseType == "Scroll of Wisdom"',
        "\tSetFontSize 18",
        "\tSetBorderColor 0 0 0 0",
        "\tSetBackgroundColor 20 20 0 0",
        "\tDisableDropSound True",
        "",
      ]);
    },
  );

  it("writes no sound, no beam and no icon, and takes the scroll whatever the area", () => {
    for (const answer of SCROLLS) {
      const { lines } = scrolls(NEVERSINK, answer);
      // The whole block, down to the empty line that ends it.
      const block = lines.slice(4, lines.indexOf("", 4));
      const keywords = block.slice(1).map((line) => line.trim().split(" ")[0]);
      expect(keywords, answer).toEqual(
        answer === "hide"
          ? [
              "Class",
              "BaseType",
              "SetFontSize",
              "SetBorderColor",
              "SetBackgroundColor",
              "DisableDropSound",
            ]
          : [
              "Class",
              "BaseType",
              "SetFontSize",
              "SetTextColor",
              "SetBorderColor",
              "SetBackgroundColor",
            ],
      );
    }
  });

  it("keeps the sizes on the font scale: discreet under shown, over hidden", () => {
    expect(themedFontSize(NEVERSINK_SCROLL_SIZE)).toBe(32);
    expect(themedFontSize(DISCREET_SCROLL_SIZE)).toBe(DISCREET_SCROLL_SIZE);
    expect(DISCREET_SCROLL_SIZE).toBeLessThan(32);
    expect(DISCREET_SCROLL_SIZE).toBeGreaterThan(18);
  });

  it("leaves the item class out when the file doesn't name it, and reports nothing: the rule is whole", () => {
    const lines = NEVERSINK.map((line) =>
      line.replaceAll('"Stackable Currency"', '"Currency"'),
    );
    const ruled = scrolls(lines, "hide");
    expect(ruled.leftOut).toEqual([]);
    // The block takes the same items: the base type alone tells the scroll.
    expect(ruled.lines.slice(4, 7)).toEqual([
      "Hide # Filtersmith: Scrolls of Wisdom (hide)",
      '\tBaseType == "Scroll of Wisdom"',
      "\tSetFontSize 18",
    ]);
  });

  it.each([
    ["names it in a block turned off alone", NEVERSINK.slice(0, 9)],
    [
      "names it as a part of a name",
      NEVERSINK.map((line) => line.replace("BaseType ==", "BaseType")),
    ],
    ["doesn't name it", NEVERSINK.slice(0, 4)],
  ])(
    "writes no block, and reports the scroll, when the file %s",
    (_, lines) => {
      for (const answer of SCROLLS) {
        const ruled = scrolls(lines, answer);
        expect(ruled.same, answer).toBe(true);
        // One cause, one name: the item class isn't reported with it.
        expect(ruled.leftOut, answer).toEqual([
          { keyword: "BaseType", name: "Scroll of Wisdom" },
        ]);
      }
    },
  );

  it("takes an answer the questionnaire doesn't have for no answer", () => {
    expect(scrolls(NEVERSINK, "burn" as Scrolls)).toEqual({
      lines: NEVERSINK,
      leftOut: [],
      same: true,
    });
  });

  it("goes in front of NeverSink's block, not of a block of Filtersmith's", () => {
    const lines = [
      "Show # Filtersmith: a block of another rule",
      '\tBaseType == "Scroll of Wisdom"',
      "",
      ...NEVERSINK,
    ];
    const ruled = scrolls(lines, "show").lines;
    expect(ruled.slice(0, 7)).toEqual(lines.slice(0, 7));
    expect(ruled[7]).toBe("Show # Filtersmith: Scrolls of Wisdom (show)");
  });

  it.each([
    ["at its start", '\tBaseType "Scroll"'],
    ["after `=`", '\tBaseType = "Scroll"'],
    ["at its end", '\tBaseType "of Wisdom"'],
    ["among other parts", '\tBaseType "Shard" "Wisdom"'],
  ])(
    "goes in front of a block that names the scroll by a part of its name, %s",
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
      const ruled = scrolls(lines, "show").lines;
      // Not in front of the first block, whose parts aren't in the name of the scroll.
      expect(ruled.slice(0, 3)).toEqual(lines.slice(0, 3));
      expect(ruled[3]).toBe("Show # Filtersmith: Scrolls of Wisdom (show)");
      expect(ruled.slice(11)).toEqual(lines.slice(3));
    },
  );

  it("doesn't take a block that names everything but the scroll for one that names it", () => {
    const lines = [
      "Show # $type->currency $tier->rest",
      '\tBaseType != "Scroll of Wisdom"',
      "",
      ...NEVERSINK,
    ];
    expect(scrolls(lines, "show").lines.slice(0, 7)).toEqual(lines.slice(0, 7));
  });

  it("leaves the file it was given as it was", () => {
    const file = parseFilter(NEVERSINK.join("\n"));
    const names = listNames(file);
    showScrolls(file, "hide", darkFantasy.rows.commonCurrency, names);
    expect(writeFilter(file)).toBe(NEVERSINK.join("\n"));
  });

  it("names the scroll as NeverSink does", () => {
    expect(SCROLL_CLASS).toBe("Stackable Currency");
    expect(SCROLL).toBe("Scroll of Wisdom");
  });
});

/** A Scroll of Wisdom on the ground. */
function scroll(areaLevel: number, stackSize: number): Item {
  return {
    class: "Stackable Currency",
    baseType: "Scroll of Wisdom",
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
const SCROLLS_ON_THE_GROUND = AREAS.flatMap((area) =>
  STACKS.map((stack) => scroll(area, stack)),
);

/** The other currency NeverSink's blocks of the scrolls name, and one they don't. */
const OTHER_CURRENCY = [
  "Alchemy Shard",
  "Artificer's Shard",
  "Regal Shard",
  "Transmutation Shard",
  "Orb of Augmentation",
  "Exalted Orb",
].flatMap((baseType) =>
  SCROLLS_ON_THE_GROUND.map((item) => ({ ...item, baseType })),
);

const categoryOf = (block: Block | undefined): string => {
  const { type, tier } = readMarkers(block?.tail ?? "");
  return `${type?.join("->")} ${tier}`;
};

const blocksOf = (file: FilterFile): Block[] =>
  file.entries.filter((entry): entry is Block => entry.kind === "block");

/** Whether the names of a block may be those of a scroll: its item class and its base type. */
function mayNameScroll(block: Block): boolean {
  return block.lines.every((line) => {
    if (line.keyword !== "Class" && line.keyword !== "BaseType") return true;
    const read = readNames(line.tail);
    if (!read) throw new RangeError(`Not read: ${line.keyword}${line.tail}`);
    const name = line.keyword === "Class" ? SCROLL_CLASS : SCROLL;
    return read.operator === "=="
      ? read.names.includes(name)
      : read.names.some((part) => name.includes(part));
  });
}

/**
 * What NeverSink does of a scroll (specs.md, Scrolls of Wisdom), by file: shown in the campaign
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

describe.each(Object.keys(version.files))("the scrolls on %s", (name) => {
  const text = readFileSync(
    new URL(`../base/${name}`, import.meta.url),
    "utf8",
  );
  const base = parseFilter(text);
  const themed = applyTheme(base, darkFantasy);
  const names = listNames({
    ...themed,
    entries: themed.entries.filter(
      (entry) => entry.kind !== "block" || !entry.disabled,
    ),
  });
  const rule = (answer: Scrolls) =>
    showScrolls(themed, answer, darkFantasy.rows.commonCurrency, names);

  it("reads what NeverSink does of a scroll: three blocks, by the area", () => {
    const see = seeIn(base);
    const shows = NEVERSINK_SHOWS[name];
    for (const item of SCROLLS_ON_THE_GROUND) {
      const where = `area ${item.areaLevel}, stack of ${item.stackSize}`;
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
      expect(categoryOf(seen.block), where).toBe(expected);
      expect(seen.shown, where).toBe(campaign ? shows.campaign : shows.maps);
    }
  });

  it("holds the blocks of NeverSink that name the scroll, the first one of the campaign", () => {
    // By its whole name or by a part of it.
    const naming = blocksOf(base).filter((block) =>
      block.lines.some(
        (line) =>
          line.keyword === "BaseType" &&
          readNames(line.tail)?.names.some((part) => SCROLL.includes(part)),
      ),
    );
    expect(naming.map(categoryOf)).toEqual([
      "currency->leveling wisdomstart",
      "currency->leveling wisdom",
      "currency supplieslow",
      "currency exhide",
    ]);
    // Each one names it exactly, and the file names its item class in a block turned on.
    for (const block of naming)
      for (const line of block.lines)
        if (line.keyword === "BaseType")
          expect(readNames(line.tail)?.operator).toBe("==");
    expect(names.classes.has(SCROLL_CLASS)).toBe(true);
    expect(names.baseTypes.has(SCROLL)).toBe(true);
  });

  it("gives « show » the size of NeverSink's block of the campaign after the first areas", () => {
    const [wisdom] = blocksOf(base).filter(
      (block) => categoryOf(block) === "currency->leveling wisdom",
    );
    expect(
      wisdom.lines
        .filter((line) => line.kind !== "condition")
        .map((line) => `${line.keyword}${line.tail}`),
    ).toEqual([
      `SetFontSize ${NEVERSINK_SCROLL_SIZE}`,
      "SetTextColor 170 158 130",
    ]);
  });

  it("writes no line the game doesn't read in a block of his turned on", () => {
    // By keyword and by shape: a name between quotes after `==`, a size, a colour of three or
    // four numbers, `DisableDropSound True`.
    const shape = (keyword: string, tail: string) =>
      `${keyword}${tail
        .replace(/"[^"]*"/g, '"…"')
        .replace(/("…" )+/g, "")
        .replace(/\d+/g, "0")}`;
    const read = new Set(
      blocksOf(base)
        .filter((block) => !block.disabled)
        .flatMap((block) =>
          block.lines.map((line) => shape(line.keyword, line.tail)),
        ),
    );
    for (const answer of SCROLLS) {
      const [own] = blocksOf(rule(answer).file).filter(isOwnBlock);
      for (const line of own.lines)
        expect(read, `${answer}: ${line.keyword}${line.tail}`).toContain(
          shape(line.keyword, line.tail),
        );
    }
  });

  it.each(SCROLLS)(
    "adds one block for « %s », right before his first block of the scrolls",
    (answer) => {
      const { file, leftOut } = rule(answer);
      expect(leftOut).toEqual([]);
      const own = file.entries.filter(isOwnBlock);
      expect(own).toHaveLength(1);
      const at = file.entries.indexOf(own[0]);
      expect(file.entries[at + 1]).toEqual({ kind: "empty", text: "" });
      expect(categoryOf(file.entries[at + 2] as Block)).toBe(
        "currency->leveling wisdomstart",
      );
      // The file without the block and its empty line is the themed file, entry for entry.
      const rest = file.entries.filter(
        (_, index) => index !== at && index !== at + 1,
      );
      expect(rest).toHaveLength(themed.entries.length);
      expect(
        rest.every((entry, index) => entry === themed.entries[index]),
      ).toBe(true);
      // It reads back from its text as the same tree.
      expect(parseFilter(writeFilter(file))).toEqual(file);
    },
  );

  it.each(SCROLLS)(
    "does of every scroll what « %s » asks, in every area and for every stack",
    (answer) => {
      const { file } = rule(answer);
      const [own] = blocksOf(file).filter(isOwnBlock);
      const see = seeIn(file);
      for (const item of SCROLLS_ON_THE_GROUND) {
        const where = `area ${item.areaLevel}, stack of ${item.stackSize}`;
        const seen = see(item);
        expect(seen.block, where).toBe(own);
        expect(seen.shown, where).toBe(answer !== "hide");
        // Nothing a block before it wrote stays on the scroll: its look is the block's alone.
        expect([...seen.actions], where).toEqual(
          own.lines
            .filter((line) => line.kind === "action")
            .map((line) => [line.keyword, line.tail]),
        );
      }
    },
  );

  it("leaves every other currency to the block of NeverSink it had", () => {
    const before = seeIn(themed);
    for (const answer of SCROLLS) {
      const after = seeIn(rule(answer).file);
      for (const item of OTHER_CURRENCY) {
        const which = `${answer}: ${item.baseType}, area ${item.areaLevel}, stack of ${item.stackSize}`;
        const seen = after(item);
        expect(seen.block, which).toBe(before(item).block);
        expect(seen.block, which).toBeDefined();
      }
    }
  });

  it("stands after no block of his that a scroll could reach", () => {
    // The blocks turned on before Filtersmith's whose names may be those of a scroll each ask
    // for what a scroll isn't: the sample scroll of this test doesn't decide alone.
    const { file } = rule("discreet");
    const blocks = blocksOf(file);
    const before = blocks
      .slice(0, blocks.findIndex(isOwnBlock))
      .filter((block) => !block.disabled && mayNameScroll(block));
    // A currency has no quality and isn't corrupted in the game; that it isn't a rare is the
    // guess of the evaluator (testing/evaluator.ts, the third one).
    const NOT_A_SCROLL = [
      "Quality >= 21",
      "TwiceCorrupted True",
      "Rarity Rare",
    ];
    for (const block of before) {
      const conditions = block.lines.map(
        (line) => `${line.keyword}${line.tail}`,
      );
      expect(
        conditions.some((condition) => NOT_A_SCROLL.includes(condition)),
        `${block.keyword}${block.tail}`,
      ).toBe(true);
    }
  });
});
