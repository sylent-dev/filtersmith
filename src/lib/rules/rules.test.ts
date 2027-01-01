// The rules of a profile on a themed filter: which rules a profile adds, with which names, and
// what is reported of a name the file doesn't hold.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { generateFilter } from "../generate";
import { parseFilter } from "../parser/parse";
import { writeFilter } from "../parser/write";
import {
  CURRENCIES,
  CURRENCY_BASES,
  suggestedLevelOf,
  type CurrencyLevel,
} from "../profile/currencies";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  keptInSsf,
  WEAPONS,
  type Defence,
  type Economy,
  type Profile,
  type Weapon,
} from "../profile/profile";
import {
  baseFileOf,
  LOOT_LEVELS,
  notchesBetween,
  SEVERITIES,
  severityFor,
  type LootLevel,
} from "../severity";
import { seeIn, type Item } from "../testing/evaluator";
import { severityOf } from "../testing/neversink";
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { ARMOUR_CLASSES, weaponClassesOf } from "./gear";
import { isOwnBlock, ownRulesOf, ownTail } from "./own";
import { applyRules } from "./rules";

const BLOCK = [
  "Show # $type->rr $tier->t5_a1 !gear_weakrare2",
  "\tRarity Rare",
  '\tClass == "Body Armours" "Boots" "Bows" "Gloves" "Helmets" "Quivers" "Wands"',
  "",
];

/** A plain piece of gear, on a base NeverSink doesn't name. */
const PIECE: Item = {
  class: "",
  baseType: "A base NeverSink doesn't name",
  rarity: "Normal",
  areaLevel: 1,
  itemLevel: 1,
  dropLevel: 1,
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

/** Every item class of the gear, in the order of the questionnaire. */
const GEAR_CLASSES = [...weaponClassesOf(WEAPONS), ...ARMOUR_CLASSES];

/** A block that names the six currencies of question 7: their blocks go in front of it. */
const CURRENCY_BLOCK = [
  "Show # $type->currency $tier->c !currency_c",
  '\tClass == "Stackable Currency"',
  `\tBaseType == ${CURRENCIES.map((one) => `"${CURRENCY_BASES[one]}"`).join(" ")}`,
  "",
];

/** The loot level of the short texts, where the six are suggested discreet. */
const LEVEL: LootLevel = "very-strict";

/**
 * The last blocks of a file: the one of the six currencies, then one that names the classes of the
 * gear, as NeverSink's last layer does, but those a test takes away: a rule then leaves these
 * out, and no other.
 */
function layer(missing: readonly string[]): string[] {
  const named = GEAR_CLASSES.filter((name) => !missing.includes(name));
  return [
    ...CURRENCY_BLOCK,
    "Hide # $type->hidelayer $tier->final",
    `\tClass == ${named.map((name) => `"${name}"`).join(" ")}`,
    "",
  ];
}

/** The header of a block of one of the six: a level between brackets, which no other rule writes. */
const CURRENCY_HEADER =
  / # Filtersmith: .+ \((hidden|discreet|shown|imposing)\)$/;

/**
 * What the rules of a profile give on a text followed by the last blocks: its lines without
 * them and without Filtersmith's blocks that hide the gear or take the six currencies, these blocks
 * apart, and what was left out.
 */
function rule(
  lines: readonly string[],
  answers: Partial<Profile>,
  missing: readonly string[] = [],
) {
  const last = layer(missing);
  const { file, leftOut } = applyRules(
    parseFilter([...lines, ...last].join("\n")),
    { ...DEFAULT_PROFILE, ...answers },
    darkFantasy,
    LEVEL,
  );
  const kept: string[] = [];
  const hidden: string[] = [];
  const currencies: string[] = [];
  let into = kept;
  for (const line of writeFilter(file).split("\n")) {
    if (CURRENCY_HEADER.test(line)) into = currencies;
    else if (line.startsWith("Hide # Filtersmith: ")) into = hidden;
    into.push(line);
    if (line === "") into = kept;
  }
  return { lines: kept.slice(0, -last.length), hidden, currencies, leftOut };
}

describe("applyRules", () => {
  it("adds one rule for the suggested answers: the six currencies at their suggestion", () => {
    const { lines, hidden, currencies, leftOut } = rule(BLOCK, {});
    expect(lines).toEqual(BLOCK);
    expect(hidden).toEqual([]);
    expect(leftOut).toEqual([]);
    expect(currencies.slice(0, 8)).toEqual([
      "Show # Filtersmith: Scroll of Wisdom (discreet)",
      '\tClass == "Stackable Currency"',
      '\tBaseType == "Scroll of Wisdom"',
      "\tSetFontSize 26",
      // The text and the background of the common currency of dark fantasy (specs.md, The rows).
      "\tSetTextColor 171 154 120",
      "\tSetBorderColor 0 0 0 0",
      "\tSetBackgroundColor 28 24 20",
      "",
    ]);
    expect(
      currencies.filter((line) => line.includes("(discreet)")),
    ).toHaveLength(6);
  });

  it("writes each currency as the profile asks, the others as the loot level suggests", () => {
    const file = parseFilter(CURRENCY_BLOCK.join("\n"));
    const levelsAt = (level: LootLevel) =>
      ownRulesOf(
        applyRules(
          file,
          { ...DEFAULT_PROFILE, currencies: { "gemcutters-prism": "hidden" } },
          darkFantasy,
          level,
        ).file,
      ).currencies;
    for (const level of LOOT_LEVELS)
      expect(levelsAt(level), level).toEqual({
        ...Object.fromEntries(
          CURRENCIES.map((one) => [one, suggestedLevelOf(one, level)]),
        ),
        "gemcutters-prism": "hidden",
      });
  });

  it("returns the file it was given, and reports the six currencies, when the file names none", () => {
    const file = parseFilter(BLOCK.join("\n"));
    expect(applyRules(file, DEFAULT_PROFILE, darkFantasy, LEVEL)).toEqual({
      file,
      leftOut: CURRENCIES.map((one) => ({
        keyword: "BaseType",
        name: CURRENCY_BASES[one],
      })),
    });
    expect(applyRules(file, DEFAULT_PROFILE, darkFantasy, LEVEL).file).toBe(
      file,
    );
  });

  it("reads the weapons and the defences of the profile, not its classes", () => {
    const { lines, leftOut } = rule(BLOCK, { classes: ["ranger", "warrior"] });
    expect(lines).toEqual(BLOCK);
    expect(leftOut).toEqual([]);
  });

  it("highlights the weapons of the profile, in the row of the theme", () => {
    const { lines, leftOut } = rule(BLOCK, { weapons: ["bow", "quiver"] });
    expect(leftOut).toEqual([]);
    expect(lines).toEqual([
      "Show # Filtersmith: rare of the build (weapons)",
      "\tRarity Rare",
      '\tClass == "Bows" "Quivers"',
      // The rare of the build of dark fantasy (specs.md, The rows).
      "\tSetTextColor 214 199 143",
      "\tSetBorderColor 133 122 78",
      "\tSetBackgroundColor 36 33 26",
      "",
      ...BLOCK,
    ]);
  });

  it("highlights the pieces of armour of each family of the profile, once, in the order of the questionnaire", () => {
    const { lines, leftOut } = rule(BLOCK, {
      defences: ["energy-shield", "armour", "energy-shield"],
    });
    expect(leftOut).toEqual([]);
    expect(lines.filter((line) => /^(Show|\tClass|\tBase)/.test(line))).toEqual(
      [
        "Show # Filtersmith: rare of the build (armour)",
        "\tBaseEnergyShield 0",
        "\tBaseEvasion 0",
        "\tBaseArmour > 0",
        '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
        "Show # Filtersmith: rare of the build (energy-shield)",
        "\tBaseEnergyShield > 0",
        "\tBaseEvasion 0",
        "\tBaseArmour 0",
        '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
        BLOCK[0],
        BLOCK[2],
      ],
    );
  });

  it("leaves out and reports a class the file doesn't name, and writes the rest of the rule", () => {
    const { lines, leftOut } = rule(
      BLOCK,
      { weapons: ["bow", "spear", "shield"] },
      ["Spears", "Tower Shields", "Targes", "Crest Shields"],
    );
    expect(leftOut).toEqual([
      { keyword: "Class", name: "Spears" },
      { keyword: "Class", name: "Tower Shields" },
      { keyword: "Class", name: "Targes" },
      { keyword: "Class", name: "Crest Shields" },
    ]);
    expect(lines.filter((line) => /^(Show|\tClass)/.test(line))).toEqual([
      "Show # Filtersmith: rare of the build (weapons)",
      '\tClass == "Bows"',
      BLOCK[0],
      BLOCK[2],
    ]);
  });

  it("keeps a class the file doesn't name out of a block that names none", () => {
    // The copy of a block that names its classes keeps those the two share, so a name the file
    // doesn't hold can't reach it; the copy of a block that names none gets the whole list of
    // the build, and only the check keeps the name out of it.
    const tiers = [
      "Show # $type->rr $tier->t1_top !gear_highlightedsize",
      "\tRarity Rare",
      '\tBaseType == "Gemini Bow"',
      "",
      "Show # $type->rr $tier->t5 !gear_weakrare1",
      '\tClass == "Bows" "Boots"',
      "",
    ];
    const { lines, leftOut } = rule(
      tiers,
      { weapons: ["bow", "spear"], defences: ["evasion"] },
      ["Spears", "Body Armours", "Gloves", "Helmets"],
    );
    expect(leftOut.map(({ name }) => name)).toEqual([
      "Spears",
      "Body Armours",
      "Gloves",
      "Helmets",
    ]);
    // The two copies of the tier that names no class: the weapons, then the family.
    const copies = lines.slice(0, lines.indexOf(tiers[0]));
    expect(copies.filter((line) => line.startsWith("\tClass"))).toEqual([
      '\tClass == "Bows"',
      '\tClass == "Boots"',
    ]);
  });

  it("doesn't take a class for known when only a block turned off names it", () => {
    // The game never read that block: the name may be one it dropped.
    const tiers = [
      "Show # $type->rr $tier->t1_top !gear_highlightedsize",
      "\tRarity Rare",
      '\tBaseType == "Gemini Bow"',
      "",
      "#Show # $type->rr $tier->t5 !gear_weakrare1",
      '#\tClass == "Bows" "Spears"',
      "",
      "Show # $type->rr $tier->t5_other !gear_weakrare1",
      '\tClass == "Bows"',
      "",
    ];
    const { lines, hidden, leftOut } = rule(
      tiers,
      { weapons: ["bow", "spear"] },
      ["Spears"],
    );
    expect(leftOut).toEqual([{ keyword: "Class", name: "Spears" }]);
    expect(lines.filter((line) => line.includes("Spears"))).toEqual([tiers[5]]);
    expect(hidden.filter((line) => line.includes("Spears"))).toEqual([]);
    expect(lines.slice(0, 3)).toEqual([
      "Show # Filtersmith: rare of the build (weapons)",
      "\tRarity Rare",
      '\tClass == "Bows"',
    ]);
  });

  it("writes no copy when the file names none of the classes of the build", () => {
    const { lines, leftOut } = rule(BLOCK, { weapons: ["spear"] }, ["Spears"]);
    expect(leftOut).toEqual([{ keyword: "Class", name: "Spears" }]);
    expect(lines).toEqual(BLOCK);
  });

  it("checks the pieces of armour only when a family is chosen", () => {
    const wands = [
      "Show # $type->rr $tier->t5 !gear_weakrare1",
      '\tClass == "Wands" "Boots"',
      "",
    ];
    const missing = ["Body Armours", "Gloves", "Helmets"];
    expect(rule(wands, { weapons: ["wand"] }, missing).leftOut).toEqual([]);
    const { lines, leftOut } = rule(wands, { defences: ["evasion"] }, missing);
    expect(leftOut).toEqual([
      { keyword: "Class", name: "Body Armours" },
      { keyword: "Class", name: "Gloves" },
      { keyword: "Class", name: "Helmets" },
    ]);
    expect(lines).toContain('\tClass == "Boots"');
  });

  it("hides the weapons left unticked, in the order of the questionnaire, and no piece of armour", () => {
    const { hidden, leftOut } = rule(BLOCK, { weapons: ["bow", "shield"] });
    expect(leftOut).toEqual([]);
    expect(
      hidden.filter((line) => /^(Hide|\tClass|\tBase)/.test(line)),
    ).toEqual([
      "Hide # Filtersmith: gear the build doesn't use (weapons)",
      '\tClass == "Crossbows" "Spears" "Quarterstaves" "One Hand Maces" "Two Hand Maces" "One Hand Swords" "Two Hand Swords" "Daggers" "Sceptres" "Wands" "Staves" "Talismans" "Traps" "Bucklers" "Quivers" "Foci"',
    ]);
  });

  it("hides the families left unticked, and no weapon when none is ticked", () => {
    const { hidden, leftOut } = rule(BLOCK, {
      defences: ["armour", "evasion", "armour-evasion", "energy-shield"],
    });
    expect(leftOut).toEqual([]);
    expect(
      hidden.filter((line) => /^(Hide|\tClass|\tBase)/.test(line)),
    ).toEqual([
      "Hide # Filtersmith: gear the build doesn't use (armour-energy-shield)",
      "\tBaseEnergyShield > 0",
      "\tBaseEvasion 0",
      "\tBaseArmour > 0",
      '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
      "Hide # Filtersmith: gear the build doesn't use (evasion-energy-shield)",
      "\tBaseEnergyShield > 0",
      "\tBaseEvasion > 0",
      "\tBaseArmour 0",
      '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
    ]);
  });

  it("hides nothing of what every answer ticks", () => {
    expect(rule(BLOCK, { weapons: WEAPONS }).hidden).toEqual([]);
    expect(rule(BLOCK, { defences: DEFENCES }).hidden).toEqual([]);
    const { hidden } = rule(BLOCK, { weapons: WEAPONS, defences: ["armour"] });
    expect(hidden.filter((line) => line.startsWith("Hide"))).toHaveLength(5);
    expect(hidden.join("\n")).not.toContain("(weapons)");
  });

  it("takes an answer the questionnaire doesn't have for no answer: alone, it hides nothing", () => {
    // A profile that didn't go through `readProfile`, or a weapon a later version renamed:
    // every weapon would be left unticked, the one the player holds among them.
    const file = parseFilter([...BLOCK, ...layer([])].join("\n"));
    const unknown: Profile = {
      ...DEFAULT_PROFILE,
      weapons: ["sword" as Weapon],
      defences: ["ward" as Defence],
      currencies: { "scroll-of-wisdom": "burn" as CurrencyLevel },
    };
    expect(applyRules(file, unknown, darkFantasy, LEVEL)).toEqual(
      applyRules(file, DEFAULT_PROFILE, darkFantasy, LEVEL),
    );
    // Next to answers the questionnaire has, it changes nothing.
    expect(
      rule(BLOCK, {
        weapons: ["sword" as Weapon, "bow"],
        defences: ["evasion", "ward" as Defence],
      }),
    ).toEqual(rule(BLOCK, { weapons: ["bow"], defences: ["evasion"] }));
  });

  it("writes the blocks that hide before the copies, which stay right before their block", () => {
    const { file } = applyRules(
      parseFilter([...BLOCK, ...layer([])].join("\n")),
      { ...DEFAULT_PROFILE, weapons: ["bow"], defences: ["evasion"] },
      darkFantasy,
      LEVEL,
    );
    const headers = file.entries.flatMap((entry) =>
      entry.kind === "block" ? [`${entry.keyword}${entry.tail}`] : [],
    );
    expect(headers).toEqual([
      "Hide # Filtersmith: gear the build doesn't use (weapons)",
      "Hide # Filtersmith: gear the build doesn't use (armour)",
      "Hide # Filtersmith: gear the build doesn't use (energy-shield)",
      "Hide # Filtersmith: gear the build doesn't use (armour-evasion)",
      "Hide # Filtersmith: gear the build doesn't use (armour-energy-shield)",
      "Hide # Filtersmith: gear the build doesn't use (evasion-energy-shield)",
      "Show # Filtersmith: rare of the build (weapons)",
      "Show # Filtersmith: rare of the build (evasion)",
      BLOCK[0],
      // The six currencies have a place of their own, in front of NeverSink's block.
      ...CURRENCIES.map(
        (one) => `Show # Filtersmith: ${CURRENCY_BASES[one]} (discreet)`,
      ),
      CURRENCY_BLOCK[0],
      "Hide # $type->hidelayer $tier->final",
    ]);
  });

  it("leaves out and reports a class to hide that the file doesn't name: it stays shown", () => {
    // A tier that names no class: the last layer alone says which ones the file holds.
    const tier = [
      "Show # $type->rr $tier->t1_top !gear_highlightedsize",
      "\tRarity Rare",
      '\tBaseType == "Gemini Bow"',
      "",
    ];
    const { hidden, leftOut } = rule(
      tier,
      { weapons: ["bow"], defences: ["evasion"] },
      ["Wands", "Traps", "Gloves"],
    );
    // The weapons of the build, those it leaves, then the pieces of armour.
    expect(leftOut).toEqual([
      { keyword: "Class", name: "Wands" },
      { keyword: "Class", name: "Traps" },
      { keyword: "Class", name: "Gloves" },
    ]);
    const classes = hidden.filter((line) => line.startsWith("\tClass"));
    expect(classes).toHaveLength(6);
    expect(classes[0]).toContain('"Crossbows"');
    expect(classes[1]).toBe('\tClass == "Body Armours" "Boots" "Helmets"');
    for (const name of ["Wands", "Traps", "Gloves", "Bows"])
      expect(hidden.join("\n")).not.toContain(`"${name}"`);
  });

  it("leaves the file it was given as it was", () => {
    const file = parseFilter(BLOCK.join("\n"));
    const { file: ruled } = applyRules(
      file,
      { ...DEFAULT_PROFILE, weapons: ["bow"] },
      darkFantasy,
      LEVEL,
    );
    expect(ruled).not.toBe(file);
    expect(writeFilter(file)).toBe(BLOCK.join("\n"));
    // The same for the six currencies, the one rule of the suggested answers.
    const text = [...BLOCK, ...layer([])].join("\n");
    const named = parseFilter(text);
    expect(
      applyRules(named, DEFAULT_PROFILE, darkFantasy, LEVEL).file,
    ).not.toBe(named);
    expect(writeFilter(named)).toBe(text);
  });
});

describe.each(Object.keys(version.files))("applyRules on %s", (name) => {
  const text = readFileSync(
    new URL(`../base/${name}`, import.meta.url),
    "utf8",
  );
  const severity = severityOf(name);
  const themed = applyTheme(parseFilter(text), darkFantasy);

  it("leaves no name out, whatever the weapons and the defences", () => {
    const every = { ...DEFAULT_PROFILE, weapons: WEAPONS, defences: DEFENCES };
    expect(applyRules(themed, every, darkFantasy, severity).leftOut).toEqual(
      [],
    );
    for (const weapon of WEAPONS) {
      const profile = { ...DEFAULT_PROFILE, weapons: [weapon] };
      expect(
        applyRules(themed, profile, darkFantasy, severity).leftOut,
        weapon,
      ).toEqual([]);
    }
  });

  it("adds one block for each currency for the suggested answers, and one for the Verisium he hides", () => {
    const { file, leftOut } = applyRules(
      themed,
      DEFAULT_PROFILE,
      darkFantasy,
      severity,
    );
    expect(leftOut).toEqual([]);
    const own = file.entries.filter(isOwnBlock);
    expect(
      own.map((entry) => entry.kind === "block" && entry.tail).sort(),
    ).toEqual(
      [
        ...CURRENCIES.map((one) =>
          ownTail(one, suggestedLevelOf(one, severity)),
        ),
        ...(severity === "uber-plus-strict"
          ? [ownTail("verisium", "small stacks")]
          : []),
      ].sort(),
    );
    // The file without the blocks and the empty line after each is the themed file, entry for
    // entry.
    const rest = file.entries.filter(
      (entry, index) =>
        !isOwnBlock(entry) &&
        !(index > 0 && isOwnBlock(file.entries[index - 1]!)),
    );
    expect(rest).toHaveLength(themed.entries.length);
    expect(rest.every((entry, index) => entry === themed.entries[index])).toBe(
      true,
    );
  });
});

describe("trade or SSF, and the craft", () => {
  const semiStrict = readFileSync(
    new URL("../base/2-semi-strict.filter", import.meta.url),
    "utf8",
  );
  const themed = applyTheme(parseFilter(semiStrict), darkFantasy);

  it("takes an answer to trade or SSF the questionnaire doesn't have for no answer", () => {
    // Neither SSF, which would show more, nor trade, which would read the craft.
    const profile: Profile = {
      ...DEFAULT_PROFILE,
      weapons: ["bow"],
      economy: "solo" as Economy,
      craft: false,
    };
    const rules = ownRulesOf(
      applyRules(themed, profile, darkFantasy, "semi-strict").file,
    );
    expect(rules).toMatchObject({
      craft: false,
      ssfShards: false,
      ssfRares: false,
      highlight: true,
    });
  });

  it("reports a shard the base no longer names, next to the download and in the header", () => {
    const tampered = semiStrict.replaceAll(' "Regal Shard"', "");
    expect(tampered).not.toBe(semiStrict);
    const { text, leftOut } = generateFilter({
      base: tampered,
      level: "semi-strict",
      profile: { ...DEFAULT_PROFILE, economy: "ssf" },
      date: new Date("2026-12-22T12:00:00Z"),
      table: undefined,
    });
    expect(leftOut).toEqual([{ keyword: "BaseType", name: "Regal Shard" }]);
    expect(text).toContain('# - BaseType "Regal Shard"\n');
    expect(text).toContain("# - SSF: the four currency shards stay shown;\n");
  });
});

describe("an exceptional base is worth a lot, and always shown", () => {
  const files = Object.keys(version.files).map((name) =>
    applyTheme(
      parseFilter(
        readFileSync(new URL(`../base/${name}`, import.meta.url), "utf8"),
      ),
      darkFantasy,
    ),
  );
  const answers: readonly Partial<Profile>[] = [
    {},
    { craft: false },
    // Every other weapon and family is then one the build doesn't use.
    { craft: false, weapons: ["quiver"], defences: ["armour-evasion"] },
    { craft: true, weapons: ["wand"], defences: ["energy-shield"] },
  ];
  /** What drops with two sockets at most, the rest with one (`oversockt2s3`, `oversockt2s2`). */
  const TWO_SOCKETS = new Set([
    "Body Armours",
    "Bows",
    "Crossbows",
    "Quarterstaves",
    "Staves",
    "Talismans",
    "Traps",
    "Two Hand Maces",
    "Two Hand Swords",
  ]);
  /** The defences of a base, over 0 for one family or the other. */
  const families = [
    { armour: 100, evasion: 0, energyShield: 0 },
    { armour: 0, evasion: 100, energyShield: 100 },
  ];
  const areas = [1, 16, 17, 40, 64, 65, 72, 79, 82];
  const exceptional = GEAR_CLASSES.flatMap((name) => [
    { class: name, quality: 21, sockets: 0 },
    // One socket more than its kind drops with. A quiver has none, and NeverSink names it in
    // neither of his lists: its quality alone makes it exceptional.
    ...(name === "Quivers"
      ? []
      : [{ class: name, quality: 0, sockets: TWO_SOCKETS.has(name) ? 3 : 2 }]),
  ]);

  it.each(answers.map((one) => [JSON.stringify(one), one] as const))(
    "with %s, at every loot level",
    (_, given) => {
      const hidden = LOOT_LEVELS.flatMap((level) => {
        const file = files[SEVERITIES.indexOf(severityFor(level))]!;
        const see = seeIn(
          applyRules(file, { ...DEFAULT_PROFILE, ...given }, darkFantasy, level)
            .file,
        );
        return exceptional.flatMap((piece) =>
          families.flatMap((family) =>
            areas.flatMap((areaLevel) =>
              (["Normal", "Magic", "Rare"] as const).flatMap((rarity) => {
                const item: Item = {
                  ...PIECE,
                  ...piece,
                  ...family,
                  rarity,
                  areaLevel,
                  itemLevel: areaLevel,
                };
                return see(item).shown
                  ? []
                  : [
                      `${level}: ${rarity} ${piece.class}, area ${areaLevel}, quality ${piece.quality}, ${piece.sockets} sockets`,
                    ];
              }),
            ),
          ),
        );
      });
      expect(hidden).toEqual([]);
    },
  );
});

describe("what the card says SSF keeps, against the file of each loot level", () => {
  const answers: readonly Partial<Profile>[] = [
    { economy: "ssf" },
    { economy: "ssf", weapons: ["bow"] },
    { economy: "ssf", defences: ["armour"] },
    { economy: "trade", weapons: ["bow"] },
  ];
  it.each(LOOT_LEVELS)("%s", (level) => {
    const base = parseFilter(
      readFileSync(
        new URL(`../base/${baseFileOf(severityFor(level))}`, import.meta.url),
        "utf8",
      ),
    );
    const themed = applyTheme(base, darkFantasy);
    for (const given of answers) {
      const profile: Profile = {
        ...DEFAULT_PROFILE,
        ...given,
        stage: "maps-tier-15-up",
        // Beyond the slider for the softest levels, which this stage doesn't reach.
        lootShift: notchesBetween("uber-strict", level),
      };
      const { ssfShards, ssfRares } = ownRulesOf(
        applyRules(themed, profile, darkFantasy, level).file,
      );
      expect(keptInSsf(profile), JSON.stringify(given)).toBe(
        ssfRares ? "shards-and-rares" : ssfShards ? "shards" : null,
      );
    }
  });
});
