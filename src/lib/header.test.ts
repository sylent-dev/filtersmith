// The header of a generated file: what it must say (specs.md, Generation pipeline; Contact details
// and legal information), written a second time here, and the shape of its lines. The versions,
// the addresses and NeverSink's license are read from their files, without the code checked.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DISCLAIMER, headerOf, type HeaderOptions } from "./header";
import type { PastedItem } from "./items/list";
import { parseFilter } from "./parser/parse";
import type { FilterFile } from "./parser/syntax";
import { writeFilter } from "./parser/write";
import {
  CURRENCIES,
  CURRENCY_LEVELS,
  type CurrencyLevel,
  type CurrencyLevels,
} from "./profile/currencies";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  WEAPONS,
  type Defence,
  type Economy,
  type Weapon,
} from "./profile/profile";
import type { OwnRules } from "./rules/own";
import { darkFantasy } from "./themes/dark-fantasy";
import type { Theme, ThemeId } from "./themes/theme";
import { THEMES } from "./themes/themes";

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

const filtersmith = JSON.parse(read("../../package.json")) as {
  version: string;
  homepage: string;
  bugs: { url: string };
};
const neversink = JSON.parse(read("./base/version.json")) as {
  version: string;
  repository: string;
};
const license = read("./base/LICENSE");

/** A file with no block of Filtersmith's: a base that doesn't name the scroll. */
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

/** The five currencies of quality at one level. */
const quality = (level: CurrencyLevel): CurrencyLevels => ({
  "arcanists-etcher": level,
  "armourers-scrap": level,
  "blacksmiths-whetstone": level,
  "glassblowers-bauble": level,
  "gemcutters-prism": level,
});

/** The six as a strict file suggests them. */
const DISCREET: CurrencyLevels = {
  "scroll-of-wisdom": "discreet",
  ...quality("discreet"),
};

/** The file of the suggested answers: its one rule is the six currencies, shown small. */
const SUGGESTED: OwnRules = { ...NO_RULE, currencies: DISCREET };

type Answers = Pick<
  HeaderOptions,
  "profile" | "rules" | "leftOut" | "items" | "itemsLeftOut"
>;

const SUGGESTED_ANSWERS: Answers = {
  profile: DEFAULT_PROFILE,
  rules: SUGGESTED,
  leftOut: [],
  items: [],
  itemsLeftOut: [],
};

/** A build: two weapons and a family, the scroll hidden, every rule written. */
const BUILD: Answers = {
  profile: {
    ...DEFAULT_PROFILE,
    weapons: ["bow", "quiver"],
    defences: ["evasion"],
    currencies: { "scroll-of-wisdom": "hidden" },
  },
  rules: {
    ...NO_RULE,
    highlight: true,
    hide: true,
    currencies: { ...quality("discreet"), "scroll-of-wisdom": "hidden" },
  },
  leftOut: [],
  items: [],
  itemsLeftOut: [],
};

/**
 * Twenty items, the most the list holds, of every rarity, the longest name of the table among
 * them, a name with accents and one a profile may hold that no base has.
 */
const ITEMS: readonly PastedItem[] = [
  { bases: ["Gothic Quarterstaff"], rarity: "rare" },
  { bases: ["Gothic Quarterstaff"], rarity: "unique" },
  { bases: ["Gemini Bow"], rarity: "normal-magic" },
  { bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" },
  { bases: ["Omen of Chance"], rarity: "currency" },
  { bases: ["Legacy of Mjölner"], rarity: "gem" },
  {
    bases: ["[DNT] Incursion Gemcutter's Prism (not visible to players)"],
    rarity: "quest",
  },
  { bases: ["Runeforged Divine Crown"], rarity: "rare" },
  { bases: ['Bad\n"Name\u2028\t' + "x".repeat(200)], rarity: "rare" },
  ...Array.from({ length: 11 }, (_, index) => ({
    bases: [`Iron Ring ${index}`],
    rarity: "rare" as const,
  })),
];

/** Every weapon and every family, names and items left out: the longest header. */
const EVERYTHING: Answers = {
  profile: {
    ...DEFAULT_PROFILE,
    weapons: WEAPONS,
    defences: DEFENCES,
    items: ITEMS,
  },
  rules: { ...NO_RULE, highlight: true, currencies: DISCREET, items: 19 },
  leftOut: [
    { keyword: "Class", name: "Bows" },
    { keyword: "BaseType", name: "Scroll of Wisdom" },
  ],
  items: ITEMS.filter((_, index) => index !== 8),
  itemsLeftOut: [ITEMS[8]],
};

/** The answers of each kind of file a profile can give. */
const CASES: readonly (readonly [string, Answers])[] = [
  ["the suggested answers", SUGGESTED_ANSWERS],
  ["no rule", { ...SUGGESTED_ANSWERS, rules: NO_RULE }],
  ["a build", BUILD],
  ["every answer", EVERYTHING],
];

/** The lines of a header, as the file holds them. */
function linesOf(
  theme: Theme = darkFantasy,
  date = new Date(2026, 11, 19),
  answers: Answers = SUGGESTED_ANSWERS,
) {
  return headerOf({ theme, date, ...answers }).map((line) => line.text);
}

describe("headerOf", () => {
  const lines = linesOf();

  it("says what the file is, before NeverSink's license", () => {
    const ruler = "#" + "=".repeat(111);
    const small = "#" + "-".repeat(36);
    const start = [
      ruler,
      `# Filtersmith ${filtersmith.version} - a loot filter for Path of Exile 2`,
      ruler,
      `# WEBSITE:   ${filtersmith.homepage}`,
      "# GENERATED: 2026-12-19",
      "# THEME:     dark-fantasy",
      `# BASE:      NeverSink's filter for PoE2, version ${neversink.version}`,
      `#            ${neversink.repository}`,
      "#",
      "# Filtersmith isn't affiliated with or endorsed by Grinding Gear Games or NeverSink in any way.",
      "# Path of Exile is a trademark of Grinding Gear Games.",
      "#",
      small,
      "# WHAT FILTERSMITH CHANGED",
      small,
      "#",
      "# This file is NeverSink's filter with the look of a Filtersmith theme: the colours and the",
      "# font sizes of the labels, and the beams of the drops. What the filter shows and hides is",
      `# NeverSink's work, but for the blocks marked "# Filtersmith:", which follow your answers`,
      "# below. NeverSink's own header follows this one.",
      "#",
      "# It isn't NeverSink's own file: report a problem with it to Filtersmith, not to NeverSink.",
      `# REPORT A PROBLEM: ${filtersmith.bugs.url}`,
      "#",
      small,
      "# YOUR ANSWERS",
      small,
      "#",
      "# Weapons:           none picked",
      "# Defence:           none picked",
      "# Trade or SSF:      trade",
      "# Crafting:          yes",
      "# Scrolls, quality:  as suggested",
      "#",
      "# What they change:",
      "# - the Scroll of Wisdom is shown small;",
      "# - the currency of quality is shown small.",
      "#",
      small,
      "# CREDIT AND LICENCE",
      small,
      "#",
      "# NeverSink's filter for Path of Exile 2 is used and changed under the MIT licence:",
      "#",
      "# MIT License",
    ];
    expect(lines.slice(0, start.length)).toEqual(start);
  });

  describe("with the rules of a profile", () => {
    /** The lines of a section, between its title and the next section or the report. */
    const section = (title: string, answers: Answers): string[] => {
      const all = linesOf(darkFantasy, undefined, answers);
      const from = all.indexOf(`# ${title}`) + 3;
      const to = all.findIndex(
        (line, index) =>
          index > from &&
          (line.startsWith("#---") ||
            line.startsWith("# It isn't NeverSink's")),
      );
      return all.slice(from, to - 1);
    };
    const changes = (rules: OwnRules) =>
      section("WHAT FILTERSMITH CHANGED", { ...SUGGESTED_ANSWERS, rules });
    const answers = (given: Answers) => section("YOUR ANSWERS", given);
    const THEME = [
      "# This file is NeverSink's filter with the look of a Filtersmith theme: the colours and the",
      "# font sizes of the labels, and the beams of the drops. What the filter shows and hides is",
    ];
    const ONE_RULE: readonly OwnRules[] = [
      { ...NO_RULE, highlight: true },
      { ...NO_RULE, hide: true },
      ...CURRENCIES.map((one) => ({
        ...NO_RULE,
        currencies: { [one]: "shown" as const },
      })),
    ];

    it("says which blocks aren't NeverSink's, whatever the rule that wrote them", () => {
      for (const rules of [...ONE_RULE, BUILD.rules])
        expect(changes(rules), JSON.stringify(rules)).toEqual([
          ...THEME,
          `# NeverSink's work, but for the blocks marked "# Filtersmith:", which follow your answers`,
          "# below. NeverSink's own header follows this one.",
        ]);
    });

    it("leaves what the filter shows and hides to NeverSink without one", () => {
      expect(changes(NO_RULE)).toEqual([
        ...THEME,
        "# NeverSink's work. NeverSink's own header follows this one.",
      ]);
    });

    it("lists the answers a rule reads, then what each rule changes", () => {
      expect(answers(BUILD)).toEqual([
        "# Weapons:           bow, quiver",
        "# Defence:           evasion",
        "# Trade or SSF:      trade",
        "# Crafting:          yes",
        "# Scrolls, quality:  as suggested, but Scroll of Wisdom (hidden)",
        "#",
        "# What they change:",
        "# - the rares of your build are highlighted;",
        "# - the gear your build doesn't use is hidden from act 2 (rares in maps only);",
        "# - the Scroll of Wisdom is hidden, everywhere;",
        "# - the currency of quality is shown small.",
      ]);
    });

    it("wraps a long answer under its first word, lists the items, and names what was left out", () => {
      expect(answers(EVERYTHING)).toEqual([
        "# Weapons:           crossbow, bow, spear, quarterstaff, one-hand mace, two-hand mace,",
        "#                    one-hand sword, two-hand sword, dagger, sceptre, wand, staff, talisman,",
        "#                    trap, shield, buckler, quiver, focus",
        "# Defence:           armour, evasion, energy shield, armour / evasion, armour / energy shield,",
        "#                    evasion / energy shield",
        "# Trade or SSF:      trade",
        "# Crafting:          yes",
        "# Scrolls, quality:  as suggested",
        "# Your items:        rare Gothic Quarterstaff",
        "#                    unique Gothic Quarterstaff",
        "#                    normal or magic Gemini Bow",
        "#                    rare Chain Vestments or Mail Vestments",
        "#                    Omen of Chance",
        "#                    Legacy of Mjolner",
        "#                    [DNT] Incursion Gemcutter's Prism (not visible to players)",
        "#                    rare Runeforged Divine Crown",
        "#                    rare Iron Ring 0",
        "#                    rare Iron Ring 1",
        "#                    rare Iron Ring 2",
        "#                    rare Iron Ring 3",
        "#                    rare Iron Ring 4",
        "#                    rare Iron Ring 5",
        "#                    rare Iron Ring 6",
        "#                    rare Iron Ring 7",
        "#                    rare Iron Ring 8",
        "#                    rare Iron Ring 9",
        "#                    rare Iron Ring 10",
        "#",
        "# What they change:",
        "# - the rares of your build are highlighted;",
        "# - the Scroll of Wisdom is shown small;",
        "# - the currency of quality is shown small;",
        "# - your 19 items stand out, every item of their base and rarity, at every loot level,",
        "#   whatever your other answers.",
        "#",
        "# Left out of these rules, since NeverSink's base no longer names them:",
        '# - Class "Bows"',
        '# - BaseType "Scroll of Wisdom"',
        "#",
        "# Left out of your items, since Filtersmith no longer knows their base:",
        '# - rare Bad "Name xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx...',
      ]);
      // No wider than the longest line written by hand, the first of the disclaimer.
      const widest = Math.max(
        ...answers(EVERYTHING).map((line) => line.length),
      );
      expect(`# ${DISCLAIMER[0]}`).toHaveLength(95);
      expect(widest).toBeLessThanOrEqual(95);
    });

    it("says one item in the singular, and lists no item when there is none", () => {
      const one = answers({
        ...SUGGESTED_ANSWERS,
        profile: { ...DEFAULT_PROFILE, items: [ITEMS[0]] },
        rules: { ...SUGGESTED, items: 1 },
        items: [ITEMS[0]],
      });
      expect(one.slice(5)).toEqual([
        "# Your items:        rare Gothic Quarterstaff",
        "#",
        "# What they change:",
        "# - the Scroll of Wisdom is shown small;",
        "# - the currency of quality is shown small;",
        "# - your item stands out, every item of its base and rarity, at every loot level,",
        "#   whatever your other answers.",
      ]);
      expect(answers(SUGGESTED_ANSWERS).join("\n")).not.toContain("item");
    });

    it("cuts an item wider than an answer, in the list and among those left out", () => {
      const named = (length: number): PastedItem => ({
        bases: ["y".repeat(length - 5)],
        rarity: "rare",
      });
      const lines = (length: number) =>
        answers({
          ...SUGGESTED_ANSWERS,
          items: [named(length)],
          itemsLeftOut: [named(length)],
        });
      expect(lines(74)).toContain(
        `# Your items:        rare ${"y".repeat(69)}`,
      );
      expect(lines(74)).toContain(`# - rare ${"y".repeat(69)}`);
      expect(lines(75)).toContain(
        `# Your items:        rare ${"y".repeat(66)}...`,
      );
      expect(lines(75)).toContain(`# - rare ${"y".repeat(66)}...`);
    });

    it("says what each level of a currency does", () => {
      const last = (currencies: CurrencyLevels) =>
        answers({
          ...SUGGESTED_ANSWERS,
          rules: { ...NO_RULE, currencies },
        }).at(-1);
      for (const [level, words] of [
        ["hidden", "hidden, everywhere"],
        ["discreet", "shown small"],
        ["shown", "shown"],
        ["imposing", "shown large, with a sound and a beam"],
      ] as const) {
        expect(last({ "scroll-of-wisdom": level })).toBe(
          `# - the Scroll of Wisdom is ${words}.`,
        );
        expect(last(quality(level))).toBe(
          `# - the currency of quality is ${words}.`,
        );
      }
    });

    it("names the currencies of quality of each level when they aren't at one", () => {
      const changed = (currencies: CurrencyLevels) =>
        answers({
          ...SUGGESTED_ANSWERS,
          rules: { ...NO_RULE, currencies },
        }).slice(7);
      expect(
        changed({
          ...quality("imposing"),
          "scroll-of-wisdom": "shown",
          "gemcutters-prism": "hidden",
          "armourers-scrap": "discreet",
          "arcanists-etcher": "discreet",
        }),
      ).toEqual([
        "# - the Scroll of Wisdom is shown;",
        "# - the Gemcutter's Prism is hidden, everywhere;",
        "# - the Arcanist's Etcher and the Armourer's Scrap are shown small;",
        "# - the Blacksmith's Whetstone and the Glassblower's Bauble are shown large,",
        "#   with a sound and a beam.",
      ]);
      // Four at a level: the line goes on under its first word.
      expect(
        changed({ ...quality("discreet"), "arcanists-etcher": "shown" }),
      ).toEqual([
        "# - the Armourer's Scrap, the Blacksmith's Whetstone,",
        "#   the Glassblower's Bauble and the Gemcutter's Prism are shown small;",
        "# - the Arcanist's Etcher is shown.",
      ]);
      // The longest there is: two folds.
      expect(
        changed({ ...quality("imposing"), "arcanists-etcher": "shown" }),
      ).toEqual([
        "# - the Arcanist's Etcher is shown;",
        "# - the Armourer's Scrap, the Blacksmith's Whetstone,",
        "#   the Glassblower's Bauble and the Gemcutter's Prism are shown large,",
        "#   with a sound and a beam.",
      ]);
    });

    it("writes no line over 95 characters, whatever the level of each", () => {
      const all = CURRENCIES.reduce<CurrencyLevels[]>(
        (some, currency) =>
          some.flatMap((levels) =>
            CURRENCY_LEVELS.map((level) => ({ ...levels, [currency]: level })),
          ),
        [{}],
      );
      expect(all).toHaveLength(4096);
      const tooLong = all.flatMap((currencies) =>
        answers({
          ...SUGGESTED_ANSWERS,
          profile: { ...DEFAULT_PROFILE, currencies },
          rules: { ...NO_RULE, currencies },
        }).filter((line) => line.length > 95),
      );
      expect(tooLong).toEqual([]);
    });

    it("says the lines the player touched, the others as suggested", () => {
      const line = (currencies: CurrencyLevels) => {
        const all = answers({
          ...SUGGESTED_ANSWERS,
          profile: { ...DEFAULT_PROFILE, currencies },
        });
        return all.slice(4, all.indexOf("#"));
      };
      expect(line({})).toEqual(["# Scrolls, quality:  as suggested"]);
      expect(
        line({ "scroll-of-wisdom": "imposing", "gemcutters-prism": "hidden" }),
      ).toEqual([
        "# Scrolls, quality:  as suggested, but Scroll of Wisdom (imposing), Gemcutter's Prism (hidden)",
      ]);
      expect(
        line({ "scroll-of-wisdom": "shown", ...quality("hidden") }),
      ).toEqual([
        "# Scrolls, quality:  Scroll of Wisdom (shown), Arcanist's Etcher (hidden),",
        "#                    Armourer's Scrap (hidden), Blacksmith's Whetstone (hidden),",
        "#                    Glassblower's Bauble (hidden), Gemcutter's Prism (hidden)",
      ]);
    });

    it("names each rule alone, and ends the last one with a full stop", () => {
      const changed = (rules: OwnRules) =>
        answers({ ...BUILD, rules }).slice(6);
      expect(changed({ ...NO_RULE, highlight: true })).toEqual([
        "# What they change:",
        "# - the rares of your build are highlighted.",
      ]);
      expect(changed({ ...NO_RULE, hide: true })).toEqual([
        "# What they change:",
        "# - the gear your build doesn't use is hidden from act 2 (rares in maps only).",
      ]);
      expect(changed({ ...NO_RULE, craft: true })).toEqual([
        "# What they change:",
        "# - the bases worth crafting on, of a high item level, are hidden.",
      ]);
      expect(changed({ ...NO_RULE, ssfShards: true })).toEqual([
        "# What they change:",
        "# - SSF: the four currency shards stay shown.",
      ]);
      expect(changed({ ...NO_RULE, ssfRares: true })).toEqual([
        "# What they change:",
        "# - SSF: the rares of your build stay shown in maps, small where NeverSink hides them.",
      ]);
      expect(changed({ ...NO_RULE, pinnacle: true })).toEqual([
        "# What they change:",
        "# - Pinnacle Strict: the magic and rare gear under tier 5 is hidden in maps,",
        "#   the jewellery under tier 3.",
      ]);
      expect(changed({ ...NO_RULE, bestTier: true })).toEqual([
        "# What they change:",
        "# - the tier 5 gear of your build is shown in maps, on every base.",
      ]);
      expect(changed({ ...NO_RULE, verisium: true })).toEqual([
        "# What they change:",
        "# - the small stacks of Verisium stay shown, though NeverSink's strictest file hides them.",
      ]);
    });

    it("lists the rules in the order of the questionnaire", () => {
      // Every rule at once: no profile writes them all (SSF holds the craft on « Yes »), but
      // the header reads what the file holds.
      const every: OwnRules = {
        highlight: true,
        hide: true,
        craft: true,
        ssfShards: true,
        ssfRares: true,
        pinnacle: true,
        bestTier: true,
        verisium: true,
        currencies: { "scroll-of-wisdom": "shown", ...quality("imposing") },
        items: 2,
      };
      expect(answers({ ...BUILD, rules: every }).slice(6)).toEqual([
        "# What they change:",
        "# - the rares of your build are highlighted;",
        "# - the gear your build doesn't use is hidden from act 2 (rares in maps only);",
        "# - SSF: the four currency shards stay shown;",
        "# - SSF: the rares of your build stay shown in maps, small where NeverSink hides them;",
        "# - the bases worth crafting on, of a high item level, are hidden;",
        "# - the Scroll of Wisdom is shown;",
        "# - the currency of quality is shown large, with a sound and a beam;",
        "# - the small stacks of Verisium stay shown, though NeverSink's strictest file hides them;",
        "# - Pinnacle Strict: the magic and rare gear under tier 5 is hidden in maps,",
        "#   the jewellery under tier 3;",
        "# - the tier 5 gear of your build is shown in maps, on every base;",
        "# - your 2 items stand out, every item of their base and rarity, at every loot level,",
        "#   whatever your other answers.",
      ]);
    });

    it("says trade or SSF, and the craft held on « Yes » in SSF", () => {
      const of = (economy: Economy, craft: boolean) =>
        answers({
          ...SUGGESTED_ANSWERS,
          profile: { ...DEFAULT_PROFILE, economy, craft },
        }).slice(2, 4);
      expect(of("trade", true)).toEqual([
        "# Trade or SSF:      trade",
        "# Crafting:          yes",
      ]);
      expect(of("trade", false)).toEqual([
        "# Trade or SSF:      trade",
        "# Crafting:          no",
      ]);
      // The answer the player gave stays in the profile, for a return to trade.
      for (const craft of [true, false])
        expect(of("ssf", craft)).toEqual([
          "# Trade or SSF:      SSF",
          "# Crafting:          yes (always in SSF)",
        ]);
    });

    it("says what the file holds, not what the profile asked for", () => {
      // The rules a base couldn't take wrote no block: the header names none of them.
      expect(answers({ ...BUILD, rules: NO_RULE })).toEqual([
        "# Weapons:           bow, quiver",
        "# Defence:           evasion",
        "# Trade or SSF:      trade",
        "# Crafting:          yes",
        "# Scrolls, quality:  as suggested, but Scroll of Wisdom (hidden)",
        "#",
        "# They change nothing in this file.",
      ]);
    });

    it("lists each answer once, in the order of the questionnaire, and none it doesn't have", () => {
      const profile = {
        ...DEFAULT_PROFILE,
        weapons: ["quiver", "sword" as Weapon, "bow", "quiver"] as Weapon[],
        defences: ["ward" as Defence, "evasion", "armour"] as Defence[],
        economy: "barter" as Economy,
        craft: "maybe" as unknown as boolean,
        currencies: { "scroll-of-wisdom": "burn" as CurrencyLevel },
      };
      expect(answers({ ...SUGGESTED_ANSWERS, profile }).slice(0, 5)).toEqual([
        "# Weapons:           bow, quiver",
        "# Defence:           armour, evasion",
        "# Trade or SSF:      none picked",
        "# Crafting:          none picked",
        "# Scrolls, quality:  as suggested",
      ]);
      // With trade or SSF unknown, no rule reads the craft, whatever it holds.
      const unknown = { ...profile, craft: false };
      expect(
        answers({ ...SUGGESTED_ANSWERS, profile: unknown }).slice(2, 4),
      ).toEqual([
        "# Trade or SSF:      none picked",
        "# Crafting:          none picked",
      ]);
    });

    it("changes nothing else of the header", () => {
      const plain = linesOf();
      const credit = (lines: readonly string[]) =>
        lines.slice(lines.indexOf("# CREDIT AND LICENCE") - 1);
      for (const [, given] of CASES) {
        const lines = linesOf(darkFantasy, undefined, given);
        expect(lines.slice(0, 18)).toEqual(plain.slice(0, 18));
        expect(credit(lines)).toEqual(credit(plain));
        const report = lines.indexOf("# YOUR ANSWERS") - 5;
        expect(lines.slice(report, report + 4)).toEqual([
          "#",
          "# It isn't NeverSink's own file: report a problem with it to Filtersmith, not to NeverSink.",
          `# REPORT A PROBLEM: ${filtersmith.bugs.url}`,
          "#",
        ]);
      }
    });
  });

  it("names what its files name", () => {
    // What the header reads from the files of the project, written here as it stands today:
    // a file that moves, or a field that changes its name, shows.
    expect(filtersmith.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(filtersmith.homepage).toBe("https://filtersmith.sylent.tools");
    expect(filtersmith.bugs.url).toBe(
      "https://github.com/sylent-dev/filtersmith/issues",
    );
    expect(neversink.repository).toBe(
      "https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2",
    );
    expect(neversink.version).toMatch(/^\d+\.\d+\.\d+[a-z]?$/);
  });

  it("holds the whole of NeverSink's license, then ends", () => {
    const text = license.trimEnd().split("\n");
    expect(text[0]).toBe("MIT License");
    expect(text).toContain("Copyright (c) 2026 NeverSink");
    expect(text.at(-1)).toBe("SOFTWARE.");
    expect(text.length).toBeGreaterThan(15);
    expect(lines.slice(lines.indexOf("# MIT License"))).toEqual([
      ...text.map((line) => (line === "" ? "#" : `# ${line}`)),
      "#",
      "",
    ]);
  });

  it("holds the disclaimer of the specifications, in plain ASCII", () => {
    // specs.md, Contact details and legal information, with a straight apostrophe.
    expect(DISCLAIMER).toEqual([
      "Filtersmith isn't affiliated with or endorsed by Grinding Gear Games or NeverSink in any way.",
      "Path of Exile is a trademark of Grinding Gear Games.",
    ]);
    const specs = read("../../specs.md").replaceAll("’", "'");
    expect(specs).toContain(`« ${DISCLAIMER.join(" ")} »`);
  });

  it("says what the footer of the site says", () => {
    // There, a typographic apostrophe, and no full stop at the end of a line.
    const { footer } = JSON.parse(read("../i18n/en.json")) as {
      footer: { disclaimer: string[] };
    };
    expect(
      footer.disclaimer.map((line) => `${line.replaceAll("’", "'")}.`),
    ).toEqual(DISCLAIMER);
  });

  it.each(THEMES)("names the theme $id", (theme) => {
    expect(linesOf(theme)[5]).toBe(`# THEME:     ${theme.id}`);
  });

  /** The day the header writes for a date. */
  const dayOf = (date: Date) => linesOf(darkFantasy, date)[4].slice(13);

  it("writes the day year first, each part on two digits", () => {
    expect(dayOf(new Date(2026, 11, 19))).toBe("2026-12-19");
    expect(dayOf(new Date(2027, 0, 5))).toBe("2027-01-05");
    expect(dayOf(new Date(2026, 11, 31, 0, 0, 0))).toBe("2026-12-31");
    expect(dayOf(new Date(2026, 11, 31, 23, 59, 59))).toBe("2026-12-31");
  });

  describe("at one moment, on both sides of Greenwich", () => {
    // The time zone is set here: on a machine in the time of Greenwich (the CI), the day of
    // the player and the day in Greenwich are the same, and a header that wrote the second
    // would pass.
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it.each([
      ["Pacific/Kiritimati", "2027-01-01"], // 14 hours ahead of Greenwich
      ["Pacific/Pago_Pago", "2026-12-31"], // 11 hours behind
    ])("writes the day of the player's clock in %s", (zone, day) => {
      vi.stubEnv("TZ", zone);
      expect(dayOf(new Date(Date.UTC(2026, 11, 31, 11, 30)))).toBe(day);
    });
  });

  it("refuses a date that isn't one", () => {
    expect(() => linesOf(darkFantasy, new Date("yesterday"))).toThrow(
      RangeError,
    );
  });

  it.each(
    THEMES.flatMap((theme) =>
      CASES.map(([name, answers]) => ({ id: theme.id, theme, name, answers })),
    ),
  )(
    "is made of comments of one line of plain ASCII, with the theme $id and $name",
    ({ theme, answers }) => {
      const header = headerOf({
        theme,
        date: new Date(2026, 11, 19),
        ...answers,
      });
      expect(header.length).toBeGreaterThan(40);
      const comments = header.slice(0, -1);
      expect(header.at(-1)).toEqual({ kind: "empty", text: "" });
      expect(comments.filter((line) => line.kind !== "comment")).toEqual([]);
      // `#` alone, a ruler, or `# ` and a text with no space at its end; none wider than
      // NeverSink's rulers.
      const odd = comments.filter(
        (line) =>
          !/^#( [\x20-\x7e]*[\x21-\x7e]|[=-]+)?$/.test(line.text) ||
          line.text.length > 112,
      );
      expect(odd).toEqual([]);
    },
  );

  it.each(CASES)(
    "reads back from its text as comments, none taken for a block or a title, with %s",
    (_, answers) => {
      const header = headerOf({
        theme: darkFantasy,
        date: new Date(2026, 11, 19),
        ...answers,
      });
      const file: FilterFile = {
        lineEnd: "\n",
        endsWithLineEnd: true,
        entries: header,
      };
      expect(parseFilter(writeFilter(file))).toEqual(file);
    },
  );

  it.each([
    ["a line end", "dark\nShow"],
    ["a carriage return", "dark\rShow"],
    ["a tab", "dark\tfantasy"],
    ["a letter outside ASCII", "grimoïre"],
    ["a typographic apostrophe", "smith’s"],
  ])("refuses a theme whose name holds %s", (_, id) => {
    expect(() => linesOf({ ...darkFantasy, id: id as ThemeId })).toThrow(
      RangeError,
    );
  });
});
