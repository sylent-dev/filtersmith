// The generator: on short texts, what a generated file is made of; then on NeverSink's base, each
// theme on each of the 7 severities, 21 of the 24 files the local command writes (specs.md,
// Generation pipeline), then the same with the rules of a build; the last three, at Pinnacle Strict,
// have a suite of their own. What the file must keep of NeverSink's is
// checked on its text, line by line, without the parser: the last check before the game reads it.
//
// The file of the suggested answers holds six blocks of Filtersmith's, the scrolls and the currency
// of quality at their suggested level: they are taken out on the text before the file is compared
// with NeverSink's.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import version from "./base/version.json";
import { generateFilter } from "./generate";
import { headerOf, type HeaderOptions } from "./header";
import { readBaseTable } from "./items/bases";
import data from "./items/exiled-exchange-2/bases.json";
import { ITEM_RARITIES, type PastedItem } from "./items/list";
import type { BaseTableData } from "./items/table";
import { parseFilter } from "./parser/parse";
import type { FilterFile } from "./parser/syntax";
import { writeFilter } from "./parser/write";
import {
  CURRENCIES,
  CURRENCY_BASES,
  CURRENCY_LEVELS,
  type Currency,
  type CurrencyLevel,
  type CurrencyLevels,
} from "./profile/currencies";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  WEAPONS,
  type Profile,
} from "./profile/profile";
import { isOwnBlock, ownRulesOf, type OwnRules } from "./rules/own";
import {
  baseFileOf,
  LOOT_LEVELS,
  severityFor,
  type Severity,
} from "./severity";
import {
  blocksOf,
  severityOf,
  shapeOf,
  shapesReadIn,
} from "./testing/neversink";
import { applyTheme } from "./themes/apply";
import { darkFantasy } from "./themes/dark-fantasy";
import type { Hex, Theme } from "./themes/theme";
import { THEMES } from "./themes/themes";

const date = new Date(2026, 11, 19);

/** The suggested answers: no rule on the build, and the six currencies at their suggestion. */
const profile = DEFAULT_PROFILE;

/** A build: two weapons of one hand each, one of two classes of the base, and two families. */
const BUILD: Profile = {
  ...DEFAULT_PROFILE,
  weapons: ["bow", "shield", "quiver"],
  defences: ["evasion", "armour-evasion"],
};

/** A file with no block of Filtersmith's: a base that names none of the six currencies. */
const NO_RULE: OwnRules = {
  highlight: false,
  hide: false,
  craft: false,
  ssfShards: false,
  ssfRares: false,
  pinnacle: false,
  bestTier: false,
  verisium: false,
  currencies: {},
  items: 0,
};

/** The six at the level a function gives. */
const levels = (
  levelFor: (currency: Currency) => CurrencyLevel,
): CurrencyLevels =>
  Object.fromEntries(CURRENCIES.map((one) => [one, levelFor(one)]));

/**
 * The levels suggested (specs.md, Scrolls and quality), written a second time: the scroll shown in
 * the two softest files, the five others in the four softest, all discreet in the next ones.
 */
const SHOWN_IN = (currency: Currency): readonly Severity[] =>
  currency === "scroll-of-wisdom"
    ? ["soft", "regular"]
    : ["soft", "regular", "semi-strict", "strict"];
const suggestedIn = (severity: Severity): CurrencyLevels =>
  levels((one) => (SHOWN_IN(one).includes(severity) ? "shown" : "discreet"));

/** The loot level of the short texts, where everything is suggested discreet. */
const severity: Severity = "very-strict";

/** The file of the suggested answers at that level. */
const SUGGESTED: OwnRules = { ...NO_RULE, currencies: suggestedIn(severity) };

/** What a short text that names none of the six leaves out of their rule. */
const NO_CURRENCY = CURRENCIES.map((one) => ({
  keyword: "BaseType" as const,
  name: CURRENCY_BASES[one],
}));

/** The lines of the header of a file, its empty line included. */
function headerLines(
  options: Partial<HeaderOptions> & Pick<HeaderOptions, "rules">,
): string[] {
  return headerOf({
    theme: darkFantasy,
    date,
    profile,
    leftOut: [],
    items: [],
    itemsLeftOut: [],
    ...options,
  }).map((line) => line.text);
}

/**
 * The lines of a generated file: its header, which ends with its one empty line, then the file.
 */
function split(text: string): { header: string[]; body: string[] } {
  const lines = text.split("\n");
  const end = lines.indexOf("") + 1;
  return { header: lines.slice(0, end), body: lines.slice(end) };
}

/**
 * The lines of a file without Filtersmith's blocks, and the headers of these blocks: on the
 * text, without the parser nor the rules. A block of Filtersmith is its header, its rules and
 * the empty line after it.
 */
function withoutOwn(lines: readonly string[]): {
  kept: string[];
  own: string[];
} {
  const kept: string[] = [];
  const own: string[] = [];
  let inOwn = false;
  for (const line of lines) {
    if (/^(Show|Hide) # Filtersmith: /.test(line)) {
      inOwn = true;
      own.push(line);
    } else if (inOwn && line === "") inOwn = false;
    else if (!inOwn) kept.push(line);
    else expect(line.startsWith("\t")).toBe(true);
  }
  return { kept, own };
}

/** `#ab9a78` → `171 154 120`: a colour of a theme as a filter line writes it. */
const rgb = (hex: Hex): string =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(" ");

/**
 * The block of a currency at a level, in the colours of a theme, with the empty line after it
 * (specs.md, Scrolls and quality), written here without the rule.
 */
function currencyBlock(
  currency: Currency,
  level: CurrencyLevel,
  { rows }: Theme,
): string[] {
  const { text, background, border } =
    level === "imposing" ? rows.usefulCurrency : rows.commonCurrency;
  const names = [
    '\tClass == "Stackable Currency"',
    `\tBaseType == "${CURRENCY_BASES[currency]}"`,
  ];
  if (level === "hidden")
    return [
      `Hide # Filtersmith: ${CURRENCY_BASES[currency]} (hidden)`,
      ...names,
      "\tSetFontSize 18",
      "\tSetBorderColor 0 0 0 0",
      "\tSetBackgroundColor 20 20 0 0",
      "\tDisableDropSound True",
      "",
    ];
  return [
    `Show # Filtersmith: ${CURRENCY_BASES[currency]} (${level})`,
    ...names,
    `\tSetFontSize ${{ discreet: 26, shown: 32, imposing: 40 }[level]}`,
    `\tSetTextColor ${rgb(text)}`,
    `\tSetBorderColor ${level === "discreet" ? "0 0 0 0" : rgb(border)}`,
    // Opaque when it is imposing, as NeverSink's tier `c` (the default of the game is 240).
    `\tSetBackgroundColor ${rgb(background)}${level === "imposing" ? " 255" : ""}`,
    ...(level === "imposing"
      ? [
          "\tPlayAlertSound 2 300",
          "\tPlayEffect White Temp",
          "\tMinimapIcon 1 Yellow Circle",
        ]
      : []),
    "",
  ];
}

/**
 * The block of the small stacks of Verisium in the colours of a theme, with the empty line after it
 * (specs.md, Verisium), written here without the rule.
 */
const verisiumBlock = ({ rows: { commonCurrency } }: Theme): string[] => [
  "Show # Filtersmith: Verisium (small stacks)",
  '\tBaseType == "Verisium"',
  "\tSetFontSize 36",
  `\tSetTextColor ${rgb(commonCurrency.text)} 255`,
  `\tSetBorderColor ${rgb(commonCurrency.border)} 255`,
  `\tSetBackgroundColor ${rgb(commonCurrency.background)}`,
  "\tPlayAlertSound 2 300",
  "\tPlayEffect Yellow Temp",
  "\tMinimapIcon 2 White UpsideDownHouse",
  "",
];

/**
 * A line a theme may write, in a block turned on or off: the size, the three colours and the
 * beam. The icons of the minimap are not among them: a theme leaves them as NeverSink writes them.
 */
const STYLE_LINE =
  /^#?\t(SetFontSize|SetTextColor|SetBorderColor|SetBackgroundColor|PlayEffect)(?=[ \t]|$)/;

describe("generateFilter", () => {
  const base = [
    "# NeverSink's header",
    "",
    "Show # $type->currency $tier->a !currency_a",
    '\tClass == "Stackable Currency"',
    "\tSetFontSize 42",
    "\tPlayEffect Blue",
    "",
    "Hide # $type->rest $tier->any",
    "\tSetFontSize 18",
    "",
  ].join("\n");

  it("writes the header, then NeverSink's file with the look of the theme", () => {
    const { text, leftOut } = generateFilter({
      base,
      level: severity,
      profile,
      date,
      table: undefined,
    });
    // The text names none of the six: their rule isn't written, and the header says so.
    expect(leftOut).toEqual(NO_CURRENCY);
    const header = headerLines({ rules: NO_RULE, leftOut: NO_CURRENCY });
    expect(header.join("\n")).toContain(
      "# They change nothing in this file.\n#\n# Left out of these rules, since NeverSink's base no longer names them:\n" +
        '# - BaseType "Scroll of Wisdom"',
    );
    expect(text.split("\n")).toEqual([
      ...header,
      "# NeverSink's header",
      "",
      "Show # $type->currency $tier->a !currency_a",
      '\tClass == "Stackable Currency"',
      "\tSetFontSize 40",
      // The major currency of dark fantasy (specs.md, The rows): #f0dfb4 on #4a1a16, #c9a45c.
      "\tSetTextColor 240 223 180",
      "\tSetBorderColor 201 164 92",
      "\tSetBackgroundColor 74 26 22",
      "\tPlayEffect Blue Temp",
      "",
      "Hide # $type->rest $tier->any",
      "\tSetFontSize 18",
      "",
    ]);
  });

  it("adds the six currencies of the suggested answers, and says so in the header", () => {
    const scroll = [
      "Show # $type->currency->leveling $tier->wisdom !currency_supply4",
      '\tClass == "Stackable Currency"',
      '\tBaseType == "Scroll of Wisdom"',
      "\tAreaLevel <= 64",
      "\tSetFontSize 35",
      "\tSetTextColor 170 158 130",
      "",
    ];
    const quality = [
      "Show # $type->currency $tier->c !currency_c",
      `\tBaseType == ${CURRENCIES.slice(1)
        .map((one) => `"${CURRENCY_BASES[one]}"`)
        .join(" ")}`,
      "\tSetFontSize 42",
      "",
    ];
    const { text, leftOut } = generateFilter({
      base: [...scroll, ...quality].join("\n"),
      level: severity,
      profile,
      date,
      table: undefined,
    });
    expect(leftOut).toEqual([]);
    const { header, body } = split(text);
    expect(header).toEqual(headerLines({ rules: SUGGESTED }));
    expect(header).toContain("# - the Scroll of Wisdom is shown small;");
    expect(header).toContain("# - the currency of quality is shown small.");
    expect(body).toEqual([
      "Show # Filtersmith: Scroll of Wisdom (discreet)",
      '\tClass == "Stackable Currency"',
      '\tBaseType == "Scroll of Wisdom"',
      "\tSetFontSize 26",
      "\tSetTextColor 171 154 120",
      "\tSetBorderColor 0 0 0 0",
      "\tSetBackgroundColor 28 24 20",
      "",
      // NeverSink's block, with the look of the theme: the common currency of dark fantasy.
      ...scroll.slice(0, 4),
      "\tSetFontSize 32",
      "\tSetTextColor 171 154 120",
      "\tSetBorderColor 74 64 48",
      "\tSetBackgroundColor 28 24 20",
      "",
      ...CURRENCIES.slice(1).flatMap((one) =>
        currencyBlock(one, "discreet", darkFantasy),
      ),
      ...quality.slice(0, 2),
      "\tSetFontSize 40",
      // The useful currency.
      "\tSetTextColor 217 189 130",
      "\tSetBorderColor 143 114 64",
      "\tSetBackgroundColor 43 33 20",
      "",
    ]);
  });

  it("follows the loot level it is given, for the lines the player hasn't touched", () => {
    const named = [
      "Show # $type->currency $tier->c !currency_c",
      `\tBaseType == ${CURRENCIES.map((one) => `"${CURRENCY_BASES[one]}"`).join(" ")}`,
      "",
    ].join("\n");
    const chosen: Profile = {
      ...profile,
      currencies: { "armourers-scrap": "imposing" },
    };
    for (const level of ["regular", "strict", "uber-strict"] as const) {
      const { text } = generateFilter({
        base: named,
        level,
        profile: chosen,
        date,
        table: undefined,
      });
      expect(ownRulesOf(parseFilter(text)).currencies, level).toEqual({
        ...suggestedIn(level),
        "armourers-scrap": "imposing",
      });
    }
  });

  it("writes the header with the line ends of the base", () => {
    const { text } = generateFilter({
      base: base.replaceAll("\n", "\r\n"),
      level: severity,
      profile,
      date,
      table: undefined,
    });
    expect(text).toBe(
      generateFilter({
        base,
        level: severity,
        profile,
        date,
        table: undefined,
      }).text.replaceAll("\n", "\r\n"),
    );
    expect(text.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  it("keeps a base that doesn't end with a line end as it is", () => {
    const { text } = generateFilter({
      base: base.trimEnd(),
      level: severity,
      profile,
      date,
      table: undefined,
    });
    expect(text.endsWith("\n\tSetFontSize 18")).toBe(true);
  });

  it("writes the date it is given and the theme of the profile", () => {
    const [, , , , generated, theme] = generateFilter({
      base,
      level: severity,
      profile: { ...profile, theme: "grimoire" },
      date: new Date(2027, 1, 3),
      table: undefined,
    }).text.split("\n");
    expect(generated).toBe("# GENERATED: 2027-02-03");
    expect(theme).toBe("# THEME:     grimoire");
  });

  it("gives no file for a header that isn't one", () => {
    expect(() =>
      generateFilter({
        base,
        level: severity,
        profile,
        date: new Date(NaN),
        table: undefined,
      }),
    ).toThrow(RangeError);
  });
});

describe("generateFilter, with the player's items", () => {
  const table = readBaseTable(data as unknown as BaseTableData);
  const named = [
    "Show # $type->currency $tier->c !currency_c",
    '\tClass == "Stackable Currency"',
    `\tBaseType == ${CURRENCIES.map((one) => `"${CURRENCY_BASES[one]}"`).join(" ")}`,
    "",
  ].join("\n");
  const staff: PastedItem = { bases: ["Gothic Quarterstaff"], rarity: "rare" };
  const gone: PastedItem = { bases: ["Patched Ring"], rarity: "rare" };
  const withItems: Profile = { ...DEFAULT_PROFILE, items: [staff, gone] };

  it("writes the items first of every block, and says them and those left out in the header", () => {
    const generated = generateFilter({
      base: named,
      level: severity,
      profile: withItems,
      date,
      table,
    });
    expect(generated.leftOut).toEqual([]);
    expect(generated.itemsLeftOut).toEqual([gone]);
    const { header, body } = split(generated.text);
    expect(header).toEqual(
      headerLines({
        profile: withItems,
        rules: { ...SUGGESTED, items: 1 },
        items: [staff],
        itemsLeftOut: [gone],
      }),
    );
    expect(header.join("\n")).toContain(
      "# Your items:        rare Gothic Quarterstaff\n#\n",
    );
    expect(header.join("\n")).toContain(
      "# Left out of your items, since Filtersmith no longer knows their base:\n# - rare Patched Ring\n",
    );
    expect(body.filter((line) => line.startsWith("Show"))).toEqual([
      "Show # Filtersmith: your item (rare Gothic Quarterstaff)",
      ...CURRENCIES.map(
        (one) => `Show # Filtersmith: ${CURRENCY_BASES[one]} (discreet)`,
      ),
      "Show # $type->currency $tier->c !currency_c",
    ]);
  });

  it("never throws on the names a stored profile may hold, and writes none the table hasn't", () => {
    const stored: PastedItem[] = [
      { bases: ["Iron\x7fRing"], rarity: "rare" },
      { bases: ['Gold"\n\tSetFontSize 1'], rarity: "currency" },
      { bases: ["Chain Vestments\u2028", "x".repeat(500)], rarity: "rare" },
      { bases: ["Chain Vestments", "Mail Vestments"], rarity: "unique" },
    ];
    const bases = readBaseTable({
      ...(data as unknown as BaseTableData),
      bases: [["Iron Ring", "Anneau de fer"]],
    });
    const generated = generateFilter({
      base: named,
      level: severity,
      profile: { ...DEFAULT_PROFILE, items: stored },
      date,
      table: bases,
    });
    expect(generated.itemsLeftOut).toEqual(stored);
    expect(generated.text).not.toContain("your item (");
    expect(generated.text).toContain(
      "# Left out of your items, since Filtersmith no longer knows their base:\n" +
        "# - rare Iron?Ring\n" +
        '# - Gold" SetFontSize 1\n',
    );
    expect(generated.text).toContain(
      "# - unique Chain Vestments or Mail Vestments\n",
    );
  });

  it("needs the table only for a profile with items", () => {
    expect(() =>
      generateFilter({
        base: named,
        level: severity,
        profile: withItems,
        date,
        table: undefined,
      }),
    ).toThrow(TypeError);
    expect(
      generateFilter({
        base: named,
        level: severity,
        profile,
        date,
        table: undefined,
      }).itemsLeftOut,
    ).toEqual([]);
  });
});

describe("generateFilter, with the weapons and the defences of a build", () => {
  const base = [
    "Show # $type->rr $tier->t5_a1 !gear_weakrare2",
    "\tItemLevel >= 75",
    "\tRarity Rare",
    '\tClass == "Body Armours" "Boots" "Bows" "Gloves" "Helmets" "Wands"',
    "\tSetFontSize 32",
    "\tSetBackgroundColor 80 80 80 190",
    "",
  ].join("\n");

  it("adds the gear to hide and the rares of the build in front of NeverSink's block", () => {
    const { text, leftOut } = generateFilter({
      base,
      level: severity,
      profile: { ...profile, weapons: ["bow"], defences: ["evasion"] },
      date,
      table: undefined,
    });
    // The short text names 6 of the 24 item classes of the gear: the 18 others can't be hidden.
    // It names none of the six currencies either.
    expect(leftOut).toHaveLength(18 + 6);
    expect(leftOut.slice(18)).toEqual(NO_CURRENCY);
    // The header says that the file holds blocks that aren't NeverSink's, and what they do.
    const build = { ...profile, weapons: ["bow"], defences: ["evasion"] };
    const { header, body } = split(text);
    expect(header).toEqual(
      headerLines({
        profile: build as Profile,
        rules: { ...NO_RULE, highlight: true, hide: true },
        leftOut,
      }),
    );
    expect(body).toEqual([
      // The gear the build doesn't use, hidden in the maps: the one other weapon the text
      // names, then the five other families, with the look of NeverSink's own layers that hide.
      "Hide # Filtersmith: gear the build doesn't use (weapons)",
      "\tSockets 0",
      "\tQuality 0",
      "\tAlwaysShow False",
      "\tUnidentifiedItemTier <= 1",
      "\tRarity Rare",
      '\tClass == "Wands"',
      "\tAreaLevel >= 65",
      "\tSetFontSize 18",
      "\tSetBorderColor 0 0 0 0",
      "\tSetBackgroundColor 20 20 0 0",
      "\tDisableDropSound True",
      "",
      ...[
        ["armour", "0", "0", "> 0"],
        ["energy-shield", "> 0", "0", "0"],
        ["armour-evasion", "0", "> 0", "> 0"],
        ["armour-energy-shield", "> 0", "0", "> 0"],
        ["evasion-energy-shield", "> 0", "> 0", "0"],
      ].flatMap(([family, energyShield, evasion, armour]) => [
        `Hide # Filtersmith: gear the build doesn't use (${family})`,
        "\tSockets 0",
        "\tQuality 0",
        "\tAlwaysShow False",
        "\tUnidentifiedItemTier <= 1",
        `\tBaseEnergyShield ${energyShield}`,
        `\tBaseEvasion ${evasion}`,
        `\tBaseArmour ${armour}`,
        "\tRarity Rare",
        '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
        "\tAreaLevel >= 65",
        "\tSetFontSize 18",
        "\tSetBorderColor 0 0 0 0",
        "\tSetBackgroundColor 20 20 0 0",
        "\tDisableDropSound True",
        "",
      ]),
      // The rare of the build of dark fantasy (specs.md, The rows): #d6c78f on #24211a, #857a4e.
      "Show # Filtersmith: rare of the build (weapons)",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Bows"',
      "\tSetFontSize 30",
      "\tSetTextColor 214 199 143",
      "\tSetBorderColor 133 122 78",
      "\tSetBackgroundColor 36 33 26 190",
      "",
      "Show # Filtersmith: rare of the build (evasion)",
      "\tBaseEnergyShield 0",
      "\tBaseEvasion > 0",
      "\tBaseArmour 0",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
      "\tSetFontSize 30",
      "\tSetTextColor 214 199 143",
      "\tSetBorderColor 133 122 78",
      "\tSetBackgroundColor 36 33 26 190",
      "",
      // NeverSink's block, with the look of the theme: the other rares (#d2bd6a on #1a1815).
      "Show # $type->rr $tier->t5_a1 !gear_weakrare2",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Body Armours" "Boots" "Bows" "Gloves" "Helmets" "Wands"',
      "\tSetFontSize 30",
      "\tSetTextColor 210 189 106",
      "\tSetBorderColor 61 57 44",
      "\tSetBackgroundColor 26 24 21 190",
      "",
    ]);
  });

  it("reports the names of a rule the base doesn't hold, and writes the rule without them", () => {
    // A tier that names no class comes first: its copy gets the whole list of the build, where
    // a name the base doesn't hold would be written if the rules didn't leave it out.
    const tier = [
      "Show # $type->rr $tier->t1_top !gear_highlightedsize",
      "\tRarity Rare",
      '\tBaseType == "Gemini Bow"',
      "",
    ].join("\n");
    const { text, leftOut } = generateFilter({
      base: `${tier}\n${base}`,
      level: severity,
      profile: { ...profile, weapons: ["bow", "quiver"] },
      date,
      table: undefined,
    });
    // The weapon of the build the base doesn't name, then the 17 weapons to hide it doesn't
    // name either: of the 18 the build leaves, it names the wands alone; then the six currencies.
    expect(leftOut[0]).toEqual({ keyword: "Class", name: "Quivers" });
    expect(leftOut).toHaveLength(1 + 17 + 6);
    expect(leftOut.map(({ name }) => name)).not.toContain("Wands");
    expect(
      text.split("\n").filter((line) => line.startsWith("\tClass")),
    ).toEqual([
      // The weapons to hide, then the copies of the two tiers and NeverSink's own block.
      '\tClass == "Wands"',
      '\tClass == "Bows"',
      '\tClass == "Bows"',
      '\tClass == "Body Armours" "Boots" "Bows" "Gloves" "Helmets" "Wands"',
    ]);
    // The name is written nowhere in the rules, and the header says it was left out.
    const { header, body } = split(text);
    expect(body.join("\n")).not.toContain("Quivers");
    expect(header).toContain('# - Class "Quivers"');
  });
});

describe("generateFilter, given a tree that doesn't read back", () => {
  // Nothing the generator is given can build such a tree today: the header and the theme refuse
  // their own wrong values first. The theme is replaced here by one that writes a comment the
  // game would read as a block, to see the last check refuse the file.
  afterEach(() => {
    vi.doUnmock("./themes/apply");
    vi.resetModules();
  });

  it("gives no file", async () => {
    vi.resetModules();
    vi.doMock("./themes/apply", () => ({
      applyTheme: (file: FilterFile): FilterFile => ({
        ...file,
        entries: [
          ...file.entries,
          { kind: "comment", text: "#Show everything" },
        ],
      }),
    }));
    const broken = await import("./generate");
    // The header of a text that names none of the six currencies, then its one comment and the one the
    // broken theme adds.
    const last =
      headerLines({ rules: NO_RULE, leftOut: NO_CURRENCY }).length + 2;
    expect(() =>
      broken.generateFilter({
        base: "# NeverSink's header\n",
        level: severity,
        profile,
        date,
        table: undefined,
      }),
    ).toThrow(
      `This filter doesn't read back as it was built (entry ${last} of ${last}, "#Show everything"): the file isn't given.`,
    );
  });
});

describe("the lines of a generated file", () => {
  /** Answers that write, together, every rule and every line a rule can write. */
  const EVERY_RULE: readonly Profile[] = [
    // The two places of the gear left unticked, the craft bases and the six currencies hidden, and an
    // item of each rarity.
    {
      ...BUILD,
      craft: false,
      currencies: levels(() => "hidden"),
      items: [
        { bases: ["Gemini Bow"], rarity: "normal-magic" },
        { bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" },
        { bases: ["Gothic Quarterstaff"], rarity: "unique" },
        { bases: ["Omen of Chance"], rarity: "currency" },
        { bases: ["Amanamu's Gaze"], rarity: "gem" },
        { bases: ["Bronze Key"], rarity: "quest" },
      ],
    },
    // Every class and family but one hidden, the six on their suggestions: shown, then small.
    { ...DEFAULT_PROFILE, weapons: ["wand"], defences: ["energy-shield"] },
    // SSF, with every tier of rares a strict file turns off, and the six imposing.
    {
      ...DEFAULT_PROFILE,
      weapons: WEAPONS,
      defences: DEFENCES,
      economy: "ssf",
      currencies: levels(() => "imposing"),
    },
  ];
  const bases = LOOT_LEVELS.map((level) => ({
    base: readFileSync(
      new URL(`./base/${baseFileOf(severityFor(level))}`, import.meta.url),
      "utf8",
    ),
    level,
  }));
  const table = readBaseTable(data as unknown as BaseTableData);
  const files = bases.flatMap(({ base, level }) =>
    THEMES.flatMap((theme) =>
      EVERY_RULE.map((answers) => {
        const { text, leftOut, itemsLeftOut } = generateFilter({
          base,
          level,
          profile: { ...answers, theme: theme.id },
          date,
          table,
        });
        return { file: parseFilter(text), leftOut, itemsLeftOut };
      }),
    ),
  );

  it("come from every rule, with nothing left out", () => {
    for (const { leftOut, itemsLeftOut } of files)
      expect([...leftOut, ...itemsLeftOut]).toEqual([]);
    const rules = files.map(({ file }) => ownRulesOf(file));
    for (const rule of [
      "highlight",
      "hide",
      "craft",
      "ssfShards",
      "ssfRares",
      "pinnacle",
      "bestTier",
    ] as const)
      expect(
        rules.some((written) => written[rule]),
        rule,
      ).toBe(true);
    for (const one of CURRENCIES)
      expect(
        new Set(rules.map(({ currencies }) => currencies[one])),
        one,
      ).toEqual(new Set(CURRENCY_LEVELS));
    expect(new Set(EVERY_RULE[0]!.items.map(({ rarity }) => rarity))).toEqual(
      new Set(ITEM_RARITIES),
    );
  });

  it("keep the white ground and the lasting white beam for the S tier alone", () => {
    // Filtersmith's own blocks count too, which the test of the themes doesn't read.
    const blocks = files.flatMap(({ file }) => blocksOf(file));
    const thatWrite = (keyword: string, value: RegExp) =>
      blocks.filter((block) =>
        block.lines.some(
          (line) => line.keyword === keyword && value.test(line.tail),
        ),
      );
    const top = blocks.filter(({ tail }) => / !apex_stier( |$)/.test(tail));
    expect(top.length).toBeGreaterThan(files.length * 10);
    expect(thatWrite("SetBackgroundColor", /^ 255 255 255( \d+)?$/)).toEqual(
      top,
    );
    expect(thatWrite("PlayEffect", /^ White$/)).toEqual(top);
  });

  it("are read by the game in a block of NeverSink's turned on, but four", () => {
    // The game refuses a whole file for one line it can't read. This list is closed: a line a
    // rule or a theme writes that no block turned on of his 7 files holds, by its keyword and
    // its shape (testing/neversink.ts), is first loaded in the game (specs.md, The lines the
    // game reads). The four were, on 2026-12-24. Each is held with what writes it: a rule that
    // starts to write one of them fails too.
    const read = shapesReadIn(bases.map(({ base }) => parseFilter(base)));
    const unread: Record<string, string[]> = {};
    for (const block of files.flatMap(({ file }) => blocksOf(file))) {
      if (block.disabled) continue;
      // ` # Filtersmith: your item (rare Gemini Bow)` → `your item`.
      const writer = isOwnBlock(block)
        ? (/: ([^(]+) \(/.exec(block.tail)?.[1] ?? block.tail)
        : "the theme";
      for (const shape of block.lines.map(shapeOf)) {
        if (read.has(shape)) continue;
        const writers = (unread[shape] ??= []);
        if (!writers.includes(writer)) writers.push(writer);
      }
    }
    for (const writers of Object.values(unread)) writers.sort();
    const hiding = ["bases worth crafting on", "gear the build doesn't use"];
    expect(unread).toEqual({
      "AlwaysShow False": ["Pinnacle Strict", ...hiding],
      "MinimapIcon 0 Red Moon": ["your item"],
      "PlayEffect Brown Temp": ["the theme"],
      "Sockets 0": hiding,
    });
  });
});

describe("Pinnacle Strict, on the text", () => {
  // The level is no file of NeverSink's: the suites below, one for each of his files, don't read it.
  const base = readFileSync(
    new URL(`./base/${baseFileOf("uber-plus-strict")}`, import.meta.url),
    "utf8",
  );
  const ssf: Profile = { ...BUILD, economy: "ssf" };

  it.each(THEMES)(
    "is NeverSink's strictest file with the theme $id, but for Filtersmith's blocks",
    (theme) => {
      const themed = writeFilter(applyTheme(parseFilter(base), theme));
      for (const answers of [profile, BUILD, ssf]) {
        const { text, leftOut } = generateFilter({
          base,
          level: "pinnacle-strict",
          profile: { ...answers, theme: theme.id },
          date,
          table: undefined,
        });
        expect(leftOut).toEqual([]);
        const { kept, own } = withoutOwn(split(text).body);
        expect(
          own.filter((line) => line.includes("Pinnacle Strict")),
        ).toHaveLength(4);
        expect(own.filter((line) => line.includes("Verisium"))).toEqual([
          "Show # Filtersmith: Verisium (small stacks)",
        ]);
        expect(kept.join("\n")).toBe(themed);
      }
    },
  );
});

describe.each(Object.keys(version.files))("%s", (name) => {
  const source = readFileSync(new URL(`./base/${name}`, import.meta.url));
  const base = source.toString("utf8");
  const baseLines = base.split("\n");
  const fileSeverity = severityOf(name);
  const currenciesHere = suggestedIn(fileSeverity);
  // His strictest file alone hides the small stacks of Verisium: one block more there.
  const hidesVerisium = name === "6-uber-plus-strict.filter";
  const rulesHere: OwnRules = { ...NO_RULE, verisium: hidesVerisium };

  describe.each(THEMES)("with the theme $id", (theme) => {
    /** The suggested answers and the build, in this theme. */
    const suggested: Profile = { ...profile, theme: theme.id };
    const build: Profile = { ...BUILD, theme: theme.id };
    const { text, leftOut } = generateFilter({
      base,
      level: fileSeverity,
      profile: suggested,
      date,
      table: undefined,
    });
    const { header, body } = split(text);
    // The file without its blocks of Filtersmith's, those of the suggested answers.
    const { kept: themed, own } = withoutOwn(body);

    it("starts with the header of this theme, then NeverSink's own header", () => {
      expect(leftOut).toEqual([]);
      expect(header).toEqual(
        headerLines({
          theme,
          rules: { ...rulesHere, currencies: currenciesHere },
        }),
      );
      // NeverSink's header: the lines of the base before its first block.
      const first = baseLines.findIndex((line) =>
        /^#?(Show|Hide)\b/.test(line),
      );
      expect(first).toBeGreaterThan(100);
      expect(body.slice(0, first)).toEqual(baseLines.slice(0, first));
      expect(body[3]).toBe(`# VERSION:  ${version.version}`);
      expect(header[6]).toContain(`version ${version.version}`);
    });

    /** The headers of NeverSink's first block of the scroll, turned on or off, and of his tier c. */
    const FIRST_BLOCKS = {
      scroll: /^#?Show # %D3 \$type->currency->leveling \$tier->wisdomstart$/,
      quality: /^Show # %H\d \$type->currency \$tier->c !currency_c$/,
      verisium: /^Hide # %H\d \$type->verisium \$tier->any !xeno_d$/,
    };

    /** The places of the six blocks and of Verisium's in a file, line by line, in this theme. */
    function expectBlocks(
      lines: readonly string[],
      written: CurrencyLevels,
    ): void {
      const [scroll, ...quality] = CURRENCIES.map((one) =>
        currencyBlock(one, written[one]!, theme),
      );
      for (const [block, next] of [
        [scroll!, FIRST_BLOCKS.scroll],
        [quality.flat(), FIRST_BLOCKS.quality],
        ...(hidesVerisium
          ? ([[verisiumBlock(theme), FIRST_BLOCKS.verisium]] as const)
          : []),
      ] as const) {
        const at = lines.indexOf(block[0]!);
        expect(lines.slice(at, at + block.length)).toEqual(block);
        expect(lines[at + block.length]).toMatch(next);
      }
      expect(lines).toHaveLength(
        themed.length +
          scroll!.length +
          quality.flat().length +
          (hidesVerisium ? verisiumBlock(theme).length : 0),
      );
    }

    it("holds a block for each of the six with the suggested answers, and one for the Verisium he hides", () => {
      expect(own).toHaveLength(hidesVerisium ? 7 : 6);
      expectBlocks(body, currenciesHere);
    });

    it.each(CURRENCY_LEVELS)("writes the six as asked: %s", (level) => {
      const currencies = levels(() => level);
      const asked = generateFilter({
        base,
        level: fileSeverity,
        profile: { ...suggested, currencies },
        date,
        table: undefined,
      });
      const file = split(asked.text);
      expect(asked.leftOut).toEqual([]);
      expect(file.header).toEqual(
        headerLines({
          theme,
          profile: { ...suggested, currencies },
          rules: { ...rulesHere, currencies },
        }),
      );
      expect(withoutOwn(file.body).kept).toEqual(themed);
      expectBlocks(file.body, currencies);
    });

    it("is NeverSink's file, line for line, but the lines a theme may write and the blocks of Filtersmith's", () => {
      // On the text, without the parser nor the theme: every condition, `Continue`, sound,
      // minimap icon, `Show`/`Hide`, comment and empty line of the base, in its order, and
      // nothing more.
      const kept = themed.filter((line) => !STYLE_LINE.test(line));
      const expected = baseLines.filter((line) => !STYLE_LINE.test(line));
      expect(kept.length).toBeGreaterThan(3500);
      expect(kept.length).toBeLessThan(baseLines.length);
      expect(kept).toEqual(expected);
    });

    it("is the base with the theme applied, and nothing else after the header but Filtersmith's blocks", () => {
      expect(themed.join("\n")).toBe(
        writeFilter(applyTheme(parseFilter(base), theme)),
      );
      expect(themed.join("\n")).not.toBe(base);
    });

    describe("and the rules of a build", () => {
      const built = generateFilter({
        base,
        level: fileSeverity,
        profile: build,
        date,
        table: undefined,
      });
      // The blocks of NeverSink that show an ordinary rare piece of gear, turned on, counted on
      // the text: none in his strictest file, where the build has nothing to highlight.
      const rareGear = baseLines.filter((line) =>
        /^Show .*(\$type->(rr|leveling->rare->(weapons|armours)) \$tier->|\$type->ut->rare \$tier->gear\w+ !gear_highlightedsize$)/.test(
          line,
        ),
      ).length;

      it("leaves no name out", () => {
        expect(built.leftOut).toEqual([]);
      });

      it("says in its header what Filtersmith's blocks do", () => {
        // The strictest file shows no ordinary rare: its blocks only hide.
        expect(split(built.text).header).toEqual(
          headerLines({
            theme,
            profile: build,
            rules: {
              ...rulesHere,
              highlight: rareGear > 0,
              hide: true,
              currencies: currenciesHere,
            },
          }),
        );
      });

      it("is the file of the suggested answers once Filtersmith's blocks are taken out", () => {
        // On the text, without the parser nor the rules: what is left is every line of the file
        // without a build, in its order, after the header.
        const { kept, own: blocks } = withoutOwn(split(built.text).body);
        const count = (start: string) =>
          blocks.filter((line) => line.startsWith(start)).length;
        expect(count("Show # Filtersmith: rare of the build (") > 0).toBe(
          rareGear > 0,
        );
        // The weapons and the four families the build leaves, in each of the three places.
        expect(count("Hide # Filtersmith: gear the build doesn't use (")).toBe(
          3 * 5,
        );
        expect(blocks.filter((line) => own.includes(line))).toEqual(own);
        expect(blocks).toHaveLength(
          count("Show # Filtersmith: rare of the build (") + 3 * 5 + own.length,
        );
        expect(kept).toEqual(themed);
      });

      it("draws Filtersmith's blocks in the rare of the build of this theme", () => {
        const row = theme.rows.buildRare;
        const expected = [
          `\tSetBackgroundColor ${rgb(row.background)}`,
          `\tSetBorderColor ${rgb(row.border)}`,
          `\tSetTextColor ${rgb(row.text)}`,
        ];
        const blocks = built.text
          .split("\nShow # Filtersmith: rare of the build (")
          .slice(1);
        expect(blocks.length > 0).toBe(rareGear > 0);
        for (const block of blocks) {
          // The three colours of the block, without the alpha NeverSink wrote.
          const colours = block
            .slice(0, block.indexOf("\n\n"))
            .split("\n")
            .filter((rule) => /^\tSet(Text|Border|Background)Color /.test(rule))
            .map((rule) => rule.split(" ").slice(0, 4).join(" "));
          expect(colours.sort()).toEqual(expected);
        }
      });

      it("writes Filtersmith's name on its own blocks only", () => {
        const named = split(built.text).body.filter((line) =>
          line.includes("Filtersmith"),
        );
        expect(named.some((line) => line.includes("rare of the build"))).toBe(
          rareGear > 0,
        );
        expect(rareGear > 0).toBe(name !== "6-uber-plus-strict.filter");
        for (const line of named)
          expect(line).toMatch(
            /^(Show # Filtersmith: rare of the build \((weapons|evasion|armour-evasion)\)|Hide # Filtersmith: gear the build doesn't use \((weapons|armour|energy-shield|armour-energy-shield|evasion-energy-shield)\)|Show # Filtersmith: (Scroll of Wisdom|Arcanist's Etcher|Armourer's Scrap|Blacksmith's Whetstone|Glassblower's Bauble|Gemcutter's Prism) \((shown|discreet)\)|Show # Filtersmith: Verisium \(small stacks\))$/,
          );
        expect(base).not.toContain("Filtersmith");
      });
    });

    it("has the line ends of the base, and its names outside ASCII", () => {
      expect(text).not.toContain("\r");
      expect(text.endsWith("\n")).toBe(true);
      // The base is read here as the script and the site read it, as UTF-8, and its bytes come
      // back from the text: the two names it writes with an accent reach the generated file.
      expect(Buffer.from(base, "utf8").equals(source)).toBe(true);
      expect(text).toContain(`"Mórrigan's Insight"`);
      expect(text).toContain(`"Oisín's Oath"`);
      expect(text.startsWith("#==")).toBe(true);
    });
  });
});
