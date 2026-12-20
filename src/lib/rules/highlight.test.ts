// The rares of the build highlighted: on short texts, which blocks get a copy and what a copy
// holds; then on NeverSink's base, each theme on each of the 7 severities, where what a copy
// must be is worked out from the text of its block, not through the code it checks.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { readMarkers } from "../parser/markers";
import { readNames } from "../parser/names";
import { parseFilter } from "../parser/parse";
import type { Block, Entry } from "../parser/syntax";
import { writeChecked, writeFilter } from "../parser/write";
import { DEFENCES, WEAPONS, type Defence } from "../profile/profile";
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { lookOf } from "../themes/rows";
import type { RowColours } from "../themes/theme";
import { THEMES } from "../themes/themes";
import { ARMOUR_CLASSES, WEAPON_CLASSES, weaponClassesOf } from "./gear";
import {
  highlightBuild,
  isOwnBlock,
  OWN_BLOCK,
  type BuildGear,
} from "./highlight";

/** The rare of the build of dark fantasy (specs.md, The rows): #d6c78f on #24211a, #857a4e. */
const ROW: RowColours = darkFantasy.rows.buildRare;
const TEXT = "\tSetTextColor 214 199 143";
const BORDER = "\tSetBorderColor 133 122 78";
const BACKGROUND = "\tSetBackgroundColor 36 33 26";

const NO_GEAR: BuildGear = {
  weaponClasses: [],
  armourClasses: [],
  defences: [],
};
const BOWS: BuildGear = { ...NO_GEAR, weaponClasses: ["Bows", "Quivers"] };
const EVASION: BuildGear = {
  ...NO_GEAR,
  armourClasses: ARMOUR_CLASSES,
  defences: ["evasion"],
};

/** The lines of the filter a text gives once the build is highlighted. */
function highlight(lines: readonly string[], gear: BuildGear): string[] {
  const file = highlightBuild(parseFilter(lines.join("\n")), gear, ROW);
  return writeChecked(file).split("\n");
}

describe("highlightBuild, the weapons", () => {
  it("copies a block that names classes, kept to those of the build", () => {
    const block = [
      "Show # %D1 $type->rr $tier->t5_a1 !gear_weakrare2",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Boots" "Bows" "Quivers" "Wands"',
      "\tSetFontSize 30",
      "\tSetTextColor 210 189 106",
      "\tSetBorderColor 61 57 44",
      "\tSetBackgroundColor 26 24 21 190",
      "\tPlayAlertSound 3 300",
      "\tMinimapIcon 2 Yellow Diamond",
    ];
    expect(highlight([...block, ""], BOWS)).toEqual([
      "Show # Filtersmith: rare of the build (weapons)",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Bows" "Quivers"',
      "\tSetFontSize 30",
      TEXT,
      BORDER,
      // The alpha of NeverSink's line is kept, as the theme keeps it.
      `${BACKGROUND} 190`,
      "\tPlayAlertSound 3 300",
      "\tMinimapIcon 2 Yellow Diamond",
      "",
      ...block,
      "",
    ]);
  });

  it("keeps the order in which the block names its classes", () => {
    const [, , classes] = highlight(
      [
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        "\tRarity Rare",
        '\tClass == "Quivers" "Wands" "Bows"',
      ],
      BOWS,
    );
    expect(classes).toBe('\tClass == "Quivers" "Bows"');
  });

  it("gives its classes to a block that names none, before its base types", () => {
    expect(
      highlight(
        [
          "Show # $type->rr $tier->t1_top !gear_highlightedsize",
          "\tItemLevel >= 82",
          "\tRarity Rare",
          '\tBaseType == "Gemini Bow" "Vile Robe"',
          "\tSetFontSize 36",
        ],
        BOWS,
      ).slice(0, 9),
    ).toEqual([
      "Show # Filtersmith: rare of the build (weapons)",
      "\tItemLevel >= 82",
      "\tRarity Rare",
      '\tClass == "Bows" "Quivers"',
      '\tBaseType == "Gemini Bow" "Vile Robe"',
      "\tSetFontSize 36",
      // The colours the block doesn't write are added where NeverSink writes his.
      TEXT,
      BORDER,
      BACKGROUND,
    ]);
  });

  it("gives its classes after the last condition of a block with no base type", () => {
    expect(
      highlight(
        [
          "Show # $type->rr $tier->any !gear_weakrare1",
          "\tRarity Rare",
          "\tItemLevel >= 65",
          "\tSetFontSize 36",
        ],
        BOWS,
      ).slice(0, 5),
    ).toEqual([
      "Show # Filtersmith: rare of the build (weapons)",
      "\tRarity Rare",
      "\tItemLevel >= 65",
      '\tClass == "Bows" "Quivers"',
      "\tSetFontSize 36",
    ]);
    expect(
      highlight(["Show # $type->rr $tier->any !gear_weakrare1"], BOWS).slice(
        0,
        2,
      ),
    ).toEqual([
      "Show # Filtersmith: rare of the build (weapons)",
      '\tClass == "Bows" "Quivers"',
    ]);
  });

  it("copies a block of the campaign of a weapon of the build, and no other", () => {
    const bows = [
      "Show # %D4 $type->leveling->rare->weapons $tier->bows !gear_highlightedsize",
      "\tRarity Rare",
      '\tClass == "Bows"',
      "\tAreaLevel <= 64",
    ];
    const wands = [
      "Show # %D4 $type->leveling->rare->weapons $tier->wands !gear_highlightedsize",
      "\tRarity Rare",
      '\tClass == "Wands"',
      "\tAreaLevel <= 64",
    ];
    expect(highlight([...wands, "", ...bows, ""], BOWS)).toEqual([
      ...wands,
      "",
      "Show # Filtersmith: rare of the build (weapons)",
      "\tRarity Rare",
      '\tClass == "Bows"',
      "\tAreaLevel <= 64",
      TEXT,
      BORDER,
      BACKGROUND,
      "",
      ...bows,
      "",
    ]);
  });
});

describe("highlightBuild, the families of armour", () => {
  it("gives the conditions of the family to a block that names none, at its top", () => {
    expect(
      highlight(
        [
          "Show # $type->rr $tier->t1_top !gear_highlightedsize",
          "\tItemLevel >= 82",
          "\tRarity Rare",
          '\tBaseType == "Gemini Bow" "Vile Robe"',
          "\tSetFontSize 36",
        ],
        EVASION,
      ).slice(0, 11),
    ).toEqual([
      "Show # Filtersmith: rare of the build (evasion)",
      "\tBaseEnergyShield 0",
      "\tBaseEvasion > 0",
      "\tBaseArmour 0",
      "\tItemLevel >= 82",
      "\tRarity Rare",
      '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
      '\tBaseType == "Gemini Bow" "Vile Robe"',
      "\tSetFontSize 36",
      TEXT,
      BORDER,
    ]);
  });

  it("copies a block per family, in the order of the questionnaire, after the weapons", () => {
    const lines = highlight(
      [
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        "\tRarity Rare",
        '\tClass == "Boots" "Bows" "Gloves"',
      ],
      {
        weaponClasses: ["Bows"],
        armourClasses: ARMOUR_CLASSES,
        defences: ["armour", "evasion-energy-shield"],
      },
    );
    expect(lines.filter((line) => /^(Show|\tClass|\tBase)/.test(line))).toEqual(
      [
        "Show # Filtersmith: rare of the build (weapons)",
        '\tClass == "Bows"',
        "Show # Filtersmith: rare of the build (armour)",
        "\tBaseEnergyShield 0",
        "\tBaseEvasion 0",
        "\tBaseArmour > 0",
        '\tClass == "Boots" "Gloves"',
        "Show # Filtersmith: rare of the build (evasion-energy-shield)",
        "\tBaseEnergyShield > 0",
        "\tBaseEvasion > 0",
        "\tBaseArmour 0",
        '\tClass == "Boots" "Gloves"',
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        '\tClass == "Boots" "Bows" "Gloves"',
      ],
    );
  });

  it("copies a block of the campaign of a family of the build as it is, and no other", () => {
    const evasion = [
      "Show # %D4 $type->leveling->rare->armours $tier->ev !gear_highlightedsize",
      "\tBaseEnergyShield 0",
      "\tBaseEvasion > 0",
      "\tBaseArmour 0",
      "\tRarity Rare",
      '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
      "\tAreaLevel <= 64",
    ];
    const armour = [
      "Show # %D4 $type->leveling->rare->armours $tier->ar !gear_highlightedsize",
      "\tBaseEnergyShield 0",
      "\tBaseEvasion 0",
      "\tBaseArmour > 0",
      "\tRarity Rare",
      '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
      "\tAreaLevel <= 64",
    ];
    expect(highlight([...armour, "", ...evasion, ""], EVASION)).toEqual([
      ...armour,
      "",
      "Show # Filtersmith: rare of the build (evasion)",
      ...evasion.slice(1),
      TEXT,
      BORDER,
      BACKGROUND,
      "",
      ...evasion,
      "",
    ]);
  });

  it("copies nothing for a family when no piece of armour is known", () => {
    const block = [
      "Show # $type->rr $tier->t5 !gear_weakrare1",
      "\tRarity Rare",
    ];
    expect(highlight(block, { ...EVASION, armourClasses: [] })).toEqual(block);
  });
});

describe("highlightBuild, the rares of a higher unidentified tier", () => {
  const tiers = [
    "Show # $type->rr $tier->t1_top !gear_highlightedsize",
    "\tRarity Rare",
    '\tBaseType == "Gemini Bow" "Vile Robe"',
    "",
    "#Show # $type->rr $tier->t4_a1 !gear_weakrare2",
    "#\tRarity Rare",
    '#\tBaseType == "Heavy Bow"',
    "",
  ];
  const copy = "Show # Filtersmith: rare of the build (weapons)";

  it("copies a block drawn like an ordinary rare, on base types of the gear", () => {
    const block = [
      "Show # %D4 $type->ut->rare $tier->gear2a !gear_highlightedsize",
      "\tUnidentifiedItemTier >= 2",
      "\tRarity Rare",
      '\tBaseType == "Gemini Bow" "Heavy Bow"',
      "\tAreaLevel >= 65",
    ];
    const lines = highlight([...block, "", ...tiers], BOWS);
    expect(lines.slice(0, 6)).toEqual([
      copy,
      "\tUnidentifiedItemTier >= 2",
      "\tRarity Rare",
      '\tClass == "Bows" "Quivers"',
      '\tBaseType == "Gemini Bow" "Heavy Bow"',
      "\tAreaLevel >= 65",
    ]);
    // One copy for this block, one for the tier turned on.
    expect(lines.filter((line) => line === copy)).toHaveLength(2);
  });

  it.each([
    [
      "drawn as a base to craft",
      "Show # $type->ut->rare $tier->gear5a !exotics_btier",
      '== "Gemini Bow"',
    ],
    [
      "of jewellery",
      "Show # $type->ut->rare $tier->j2c !gear_highlightedsize",
      '== "Gemini Bow" "Gold Ring"',
    ],
    [
      "of bases no tier of the gear names",
      "Show # $type->ut->rare $tier->gear2a !gear_highlightedsize",
      '== "Crude Bow"',
    ],
    [
      "whose base types are not exact names",
      "Show # $type->ut->rare $tier->gear2a !gear_highlightedsize",
      '"Gemini Bow"',
    ],
  ])("leaves alone a block %s", (_, header, bases) => {
    const block = [header, "\tRarity Rare", `\tBaseType ${bases}`];
    const lines = highlight([...block, "", ...tiers], BOWS);
    expect(lines.slice(0, 3)).toEqual(block);
    expect(lines.filter((line) => line === copy)).toHaveLength(1);
  });
});

describe("highlightBuild, the blocks it leaves alone", () => {
  const rules = [
    "\tRarity Rare",
    '\tClass == "Bows" "Boots"',
    "\tSetFontSize 36",
  ];
  const gear: BuildGear = { ...EVASION, weaponClasses: ["Bows"] };

  it.each([
    [
      "a block that hides",
      ["Hide # $type->rr $tier->t5 !gear_weakrare1", ...rules],
    ],
    [
      "a block drawn in another row",
      ["Show # $type->rr $tier->t5 !exotics_btier", ...rules],
    ],
    ["a block with no style", ["Show # $type->rr $tier->t5", ...rules]],
    [
      "a block that keeps NeverSink's look",
      ["Show # $type->rr $tier->t5 !utility_minimize", ...rules],
    ],
    [
      "a block whose base types are not exact names",
      [
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        ...rules,
        '\tBaseType "Bow"',
      ],
    ],
    [
      "a block turned off",
      [
        "#Show # $type->rr $tier->t5 !gear_weakrare1",
        ...rules.map((rule) => `#${rule}`),
      ],
    ],
    [
      "a decorator",
      ["Show # $type->rr $tier->t5 !gear_weakrare1", ...rules, "\tContinue"],
    ],
    [
      "the jewellery",
      ["Show # $type->rr->jewellery $tier->t1 !gear_jewellery1", ...rules],
    ],
    [
      "the other rares of the campaign",
      [
        "Show # $type->leveling->rare->remaining $tier->any !gear_weakrare1",
        ...rules,
      ],
    ],
    [
      "the weapons of the campaign that are not rare",
      [
        "Show # $type->leveling->normalmagic->weapons $tier->bows !gear_unstyled",
        ...rules,
      ],
    ],
    [
      "a category that only starts like one of the rares",
      ["Show # $type->rrr $tier->t5 !gear_weakrare1", ...rules],
    ],
    ["a block with no category", ["Show # !gear_weakrare1", ...rules]],
    [
      "a block Filtersmith added",
      [`Show${OWN_BLOCK}$type->rr $tier->t5 !gear_weakrare1`, ...rules],
    ],
    [
      "a block with no class of the build",
      [
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        '\tClass == "Wands" "Rings"',
      ],
    ],
    [
      "a block whose classes are not exact names",
      ["Show # $type->rr $tier->t5 !gear_weakrare1", '\tClass "Bows" "Boots"'],
    ],
    [
      "a block that excludes classes",
      [
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        '\tClass != "Bows" "Boots"',
      ],
    ],
    [
      "a block whose class line isn't read",
      ["Show # $type->rr $tier->t5 !gear_weakrare1", '\tClass == "Bows'],
    ],
    [
      "a block with two conditions on the class",
      [
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        '\tClass == "Bows" "Boots"',
        '\tClass == "Bows" "Boots"',
      ],
    ],
  ])("%s", (_, block) => {
    expect(highlight([...block, ""], gear)).toEqual([...block, ""]);
  });

  it("a block whose family isn't read gets its weapons, not its armour", () => {
    const lines = highlight(
      [
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        "\tBaseArmour > 20",
        '\tClass == "Bows" "Boots"',
      ],
      gear,
    );
    expect(lines.filter((line) => line.startsWith("Show"))).toEqual([
      "Show # Filtersmith: rare of the build (weapons)",
      "Show # $type->rr $tier->t5 !gear_weakrare1",
    ]);
  });

  it("returns the file it was given when it adds nothing", () => {
    const file = parseFilter(
      ["Show # $type->rr $tier->t5 !gear_weakrare1", ...rules, ""].join("\n"),
    );
    expect(highlightBuild(file, NO_GEAR, ROW)).toBe(file);
    expect(
      highlightBuild(file, { ...NO_GEAR, defences: ["evasion"] }, ROW),
    ).toBe(file);
    expect(
      highlightBuild(file, { ...NO_GEAR, weaponClasses: ["Wands"] }, ROW),
    ).toBe(file);
  });

  it("leaves the file it was given as it was", () => {
    const text = [
      "Show # $type->rr $tier->t5 !gear_weakrare1",
      ...rules,
      "",
    ].join("\n");
    const file = parseFilter(text);
    const highlighted = highlightBuild(file, gear, ROW);
    expect(highlighted).not.toBe(file);
    expect(writeFilter(file)).toBe(text);
    expect(file).toEqual(parseFilter(text));
    // NeverSink's block is the very object of the file it came from: two copies and their
    // empty lines stand before it.
    expect(highlighted.entries[4]).toBe(file.entries[0]);
    expect(highlighted.entries).toHaveLength(file.entries.length + 4);
  });
});

describe("isOwnBlock", () => {
  it("tells a block Filtersmith added from one of NeverSink's", () => {
    const [own, , neversink, , comment] = highlightBuild(
      parseFilter(
        [
          "Show # $type->rr $tier->t5 !gear_weakrare1",
          "\tRarity Rare",
          "",
          "# Filtersmith: a note",
        ].join("\n"),
      ),
      BOWS,
      ROW,
    ).entries;
    expect(isOwnBlock(own)).toBe(true);
    expect(isOwnBlock(neversink)).toBe(false);
    expect(isOwnBlock(comment)).toBe(false);
  });
});

// What the base shows of an ordinary rare piece of gear, read on the text of each file.
// The categories of the ordinary rares, and the five tiers of gear of a higher unidentified tier
// that NeverSink draws like them (not `j2c`, the one tier of jewellery with that style).
const CATEGORY =
  "\\$type->(rr|leveling->rare->(weapons|armours)) \\$tier->|\\$type->ut->rare \\$tier->gear[23][abc] !gear_highlightedsize$";
const RARE_GEAR = new RegExp(`^Show .*(${CATEGORY})`);
const RARE_GEAR_OFF = new RegExp(`^#Show .*(${CATEGORY})`);
const RARE_GEAR_HIDDEN = new RegExp(`^#?Hide .*(${CATEGORY})`);

/**
 * Every category (`$type`) of the base whose blocks can show a rare weapon or piece of armour in
 * the row of the gear: the four the rules copy, then those left without a copy, each with its
 * reason (specs.md, The rares of the build highlighted). A category NeverSink adds fails the
 * test of the base until it is sorted here.
 */
const COPIED = [
  "leveling->rare->armours",
  "leveling->rare->weapons",
  "rr",
  "ut->rare",
];
const NOT_COPIED = [
  // The catch-all of the campaign: out of reach of a weapon or a piece of armour while the
  // blocks by class and by family are on; in Uber Strict, it shows every rare of act 1.
  "leveling->rare->remaining",
  // Soft alone: a rare of a level under 65 in an area of level 65 or more.
  "lowstrictnessshowlayer",
  // The rares with quality or sockets, shown for what they salvage into where a strict file
  // turned their tier off.
  "rare->salvagable",
  // Jewellery, which names its base types and no class.
  "rr->jewellery",
  "rr->jewelleryeg",
];

/** The rules of a block as texts, sorted into what narrows it, its other conditions, its actions. */
function partsOf(block: Block) {
  const rules = writeFilter({
    lineEnd: "\n",
    endsWithLineEnd: false,
    entries: [{ ...block, disabled: false }],
  })
    .split("\n")
    .slice(1);
  const isColour = (rule: string) =>
    /^\tSet(Text|Border|Background)Color /.test(rule);
  const isCondition = (rule: string) =>
    !/^\t(Set|Play|Minimap|Disable|Enable|Custom)/.test(rule);
  return {
    classes: rules
      .filter((rule) => rule.startsWith("\tClass "))
      .map((rule) => [...rule.matchAll(/"([^"]*)"/g)].map((match) => match[1])),
    classRules: rules.filter((rule) => rule.startsWith("\tClass ")),
    bases: rules.filter((rule) =>
      /^\tBase(Armour|Evasion|EnergyShield) /.test(rule),
    ),
    conditions: rules.filter(
      (rule) =>
        isCondition(rule) &&
        !rule.startsWith("\tClass ") &&
        !/^\tBase(Armour|Evasion|EnergyShield) /.test(rule),
    ),
    colours: rules.filter(isColour),
    otherActions: rules.filter((rule) => !isCondition(rule) && !isColour(rule)),
  };
}

/** The three conditions of each family, as specs.md writes them. */
const FAMILY_RULES: Readonly<Record<Defence, readonly string[]>> = {
  armour: ["\tBaseEnergyShield 0", "\tBaseEvasion 0", "\tBaseArmour > 0"],
  evasion: ["\tBaseEnergyShield 0", "\tBaseEvasion > 0", "\tBaseArmour 0"],
  "energy-shield": [
    "\tBaseEnergyShield > 0",
    "\tBaseEvasion 0",
    "\tBaseArmour 0",
  ],
  "armour-evasion": [
    "\tBaseEnergyShield 0",
    "\tBaseEvasion > 0",
    "\tBaseArmour > 0",
  ],
  "armour-energy-shield": [
    "\tBaseEnergyShield > 0",
    "\tBaseEvasion 0",
    "\tBaseArmour > 0",
  ],
  "evasion-energy-shield": [
    "\tBaseEnergyShield > 0",
    "\tBaseEvasion > 0",
    "\tBaseArmour 0",
  ],
};

/** The builds the base is highlighted for: one weapon, a usual build, and every answer. */
const BUILDS: readonly { name: string; gear: BuildGear }[] = [
  { name: "a bow alone", gear: { ...NO_GEAR, weaponClasses: ["Bows"] } },
  {
    name: "a shield, a mace and two families",
    gear: {
      weaponClasses: weaponClassesOf(["one-hand-mace", "shield"]),
      armourClasses: ARMOUR_CLASSES,
      defences: ["armour", "armour-evasion"],
    },
  },
  {
    name: "every weapon and every family",
    gear: {
      weaponClasses: weaponClassesOf(WEAPONS),
      armourClasses: ARMOUR_CLASSES,
      defences: DEFENCES,
    },
  },
];

describe.each(Object.keys(version.files))("%s", (name) => {
  const text = readFileSync(
    new URL(`../base/${name}`, import.meta.url),
    "utf8",
  );
  const baseLines = text.split("\n");
  const base = parseFilter(text);
  const shown = baseLines.filter((line) => RARE_GEAR.test(line)).length;

  it("has the blocks of the ordinary rares the rules look for, turned on or off", () => {
    // 15 tiers of the maps and 5 of a higher unidentified tier, 20 weapon classes and 6
    // families of the campaign: a category NeverSink renames leaves the count short, and the
    // build without its highlight.
    const off = baseLines.filter((line) => RARE_GEAR_OFF.test(line)).length;
    expect(shown + off).toBe(46);
    expect(
      baseLines.filter((line) =>
        / \$type->ut->rare \$tier->\S+ !gear_highlightedsize$/.test(line),
      ),
    ).toHaveLength(6);
    expect(baseLines.filter((line) => RARE_GEAR_HIDDEN.test(line))).toEqual([]);
    expect(text).not.toContain("Filtersmith");
  });

  it("shows a rare piece of gear in the row of the gear from the categories known, and no other", () => {
    // The row is the theme's (`lookOf`, which has its own tests); the rest is read here: a
    // block turned on that goes no further (`Continue`), takes a rare, and a weapon or a piece
    // of armour when it names classes.
    const gearClasses = new Set([
      ...Object.values(WEAPON_CLASSES).flat(),
      ...ARMOUR_CLASSES,
    ]);
    const found = new Set<string>();
    for (const entry of base.entries) {
      if (entry.kind !== "block" || entry.disabled) continue;
      if (entry.keyword !== "Show") continue;
      const tails = (keyword: string) =>
        entry.lines
          .filter((line) => line.keyword === keyword)
          .map((line) => line.tail);
      const markers = readMarkers(entry.tail);
      if (lookOf(markers) !== "gear" || tails("Continue").length > 0) continue;
      if (!tails("Rarity").every((tail) => /\bRare\b/.test(tail))) continue;
      const takesGear = tails("Class").every((tail) =>
        (readNames(tail)?.names ?? []).some((named) => gearClasses.has(named)),
      );
      if (takesGear) found.add(markers.type?.join("->") ?? entry.tail);
    }
    const known = [...COPIED, ...NOT_COPIED];
    expect([...found].filter((type) => !known.includes(type))).toEqual([]);
    // The softest file turns every one of them on: the list holds no category of the past.
    if (name === "0-soft.filter")
      expect([...found].sort()).toEqual(known.sort());
  });

  it("has no such block the rules can't narrow", () => {
    // With every weapon and every family, each block turned on gets a copy for its weapons or
    // for its armour: none is skipped for a class line or a family the rules don't read.
    const every = BUILDS[2].gear;
    const entries = highlightBuild(base, every, ROW).entries;
    const sources = entries.filter(
      (entry, index) =>
        index > 1 && isOwnBlock(entries[index - 2]) && !isOwnBlock(entry),
    );
    expect(sources).toHaveLength(shown);
  });

  describe.each(THEMES)("with the theme $id", (theme) => {
    const themed = applyTheme(base, theme);
    const row = theme.rows.buildRare;

    describe.each(BUILDS)("and $name", ({ gear }) => {
      const highlighted = highlightBuild(themed, gear, row);
      const entries = highlighted.entries;

      it("reads back from its text", () => {
        expect(parseFilter(writeChecked(highlighted))).toEqual(highlighted);
      });

      it("is the themed file once Filtersmith's blocks are taken out", () => {
        // A block of Filtersmith and the empty line after it; what is left is the very
        // entries of the themed file, NeverSink's blocks untouched.
        const kept = entries.filter(
          (entry, index) =>
            !isOwnBlock(entry) &&
            !(index > 0 && isOwnBlock(entries[index - 1])),
        );
        expect(kept).toHaveLength(themed.entries.length);
        expect(
          kept.every((entry, index) => entry === themed.entries[index]),
        ).toBe(true);
        expect(entries.filter(isOwnBlock).length > 0).toBe(shown > 0);
      });

      it("puts each copy right before its block, which shows an ordinary rare", () => {
        expect(entries.some(isOwnBlock)).toBe(shown > 0);
        entries.forEach((entry, index) => {
          if (!isOwnBlock(entry)) return;
          expect(entries[index + 1]).toEqual({ kind: "empty", text: "" });
          // After its empty line: another copy of the same block, or the block itself.
          const source = sourceOf(entries, index);
          expect(source.keyword).toBe("Show");
          expect(source.disabled).toBe(false);
          expect(`Show${source.tail}`).toMatch(RARE_GEAR);
        });
      });

      it("gives each block of an ordinary rare the copies of the build that can reach it", () => {
        let blocks = 0;
        entries.forEach((entry, index) => {
          if (entry.kind !== "block" || isOwnBlock(entry)) return;
          if (
            entry.disabled ||
            !RARE_GEAR.test(`Show${entry.tail}`) ||
            entry.keyword !== "Show"
          ) {
            // No copy before any other block.
            expect(index > 1 && isOwnBlock(entries[index - 2])).toBe(false);
            return;
          }
          blocks += 1;
          const labels: string[] = [];
          for (let at = index - 2; at >= 0 && isOwnBlock(entries[at]); at -= 2)
            labels.unshift((entries[at] as Block).tail);
          expect(labels).toEqual(expectedLabels(entry, gear));
        });
        expect(blocks).toBe(shown);
      });

      it("writes on each copy the conditions of its block, narrowed to the build, and its row", () => {
        const [text, border, background] = [
          row.text,
          row.border,
          row.background,
        ].map((hex) =>
          [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(" "),
        );
        expect(entries.some(isOwnBlock)).toBe(shown > 0);
        entries.forEach((entry, index) => {
          if (entry.kind !== "block" || !isOwnBlock(entry)) return;
          const source = partsOf(sourceOf(entries, index));
          const copy = partsOf(entry);
          const label = /^ # Filtersmith: rare of the build \((.+)\)$/.exec(
            entry.tail,
          )?.[1];

          // Every condition of the block, in its order, and its actions but the colours.
          expect(copy.conditions).toEqual(source.conditions);
          expect(copy.otherActions).toEqual(source.otherActions);
          // One condition on the class: names of the build, among those of the block.
          expect(copy.classes).toHaveLength(1);
          const allowed =
            label === "weapons" ? gear.weaponClasses : gear.armourClasses;
          expect(copy.classes[0].length).toBeGreaterThan(0);
          for (const name of copy.classes[0]) expect(allowed).toContain(name);
          if (source.classes.length > 0) {
            expect(source.classes).toHaveLength(1);
            expect(copy.classes[0]).toEqual(
              source.classes[0].filter((name) => allowed.includes(name)),
            );
          } else expect(copy.classes[0]).toEqual(allowed);
          expect(copy.classRules[0]).toMatch(/^\tClass == "/);
          // The family of the copy, or the conditions of the block when the copy is of weapons.
          if (label === "weapons") expect(copy.bases).toEqual(source.bases);
          else {
            expect(gear.defences).toContain(label);
            expect(copy.bases).toEqual(FAMILY_RULES[label as Defence]);
            if (source.bases.length > 0)
              expect(source.bases).toEqual(copy.bases);
          }
          // The row of the build, with the alpha of the block's own lines.
          const alphaOf = (keyword: string) =>
            source.colours
              .find((rule) => rule.startsWith(`\t${keyword} `))
              ?.split(" ")
              .slice(4)
              .map((alpha) => ` ${alpha}`)
              .join("") ?? "";
          expect(copy.colours).toEqual([
            `\tSetTextColor ${text}${alphaOf("SetTextColor")}`,
            `\tSetBorderColor ${border}${alphaOf("SetBorderColor")}`,
            `\tSetBackgroundColor ${background}${alphaOf("SetBackgroundColor")}`,
          ]);
        });
      });
    });
  });
});

/** The block of NeverSink a copy stands before: the first block after it that isn't a copy. */
function sourceOf(entries: readonly Entry[], index: number): Block {
  let at = index;
  while (isOwnBlock(entries[at])) at += 2;
  const source = entries[at];
  if (source?.kind !== "block")
    throw new Error(`No block after the copy at entry ${index}.`);
  return source;
}

/** The headers of the copies a block of the base must get, worked out from its text. */
function expectedLabels(block: Block, gear: BuildGear): string[] {
  const { classes, bases } = partsOf(block);
  const reaches = (names: readonly string[]) =>
    names.length > 0 &&
    (classes.length === 0 || classes[0].some((name) => names.includes(name)));
  const labels: string[] = [];
  if (reaches(gear.weaponClasses)) labels.push("weapons");
  for (const defence of gear.defences) {
    const sameFamily =
      bases.length === 0 ||
      FAMILY_RULES[defence].every((rule, at) => rule === bases[at]);
    if (sameFamily && reaches(gear.armourClasses)) labels.push(defence);
  }
  return labels.map((label) => ` # Filtersmith: rare of the build (${label})`);
}
