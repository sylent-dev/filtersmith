// The rules of a profile on a themed filter: which rules a profile adds, with which names, and
// what is reported of a name the file doesn't hold.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { parseFilter } from "../parser/parse";
import { writeFilter } from "../parser/write";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  WEAPONS,
  type Profile,
} from "../profile/profile";
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { isOwnBlock } from "./highlight";
import { applyRules } from "./rules";

const BLOCK = [
  "Show # $type->rr $tier->t5_a1 !gear_weakrare2",
  "\tRarity Rare",
  '\tClass == "Body Armours" "Boots" "Bows" "Gloves" "Helmets" "Quivers" "Wands"',
  "",
];

/** The lines of the filter a text gives with the rules of a profile, and what they left out. */
function rule(lines: readonly string[], answers: Partial<Profile>) {
  const { file, leftOut } = applyRules(
    parseFilter(lines.join("\n")),
    { ...DEFAULT_PROFILE, ...answers },
    darkFantasy,
  );
  return { lines: writeFilter(file).split("\n"), leftOut };
}

describe("applyRules", () => {
  it("adds no rule for the suggested answers, and returns the file it was given", () => {
    const file = parseFilter(BLOCK.join("\n"));
    expect(applyRules(file, DEFAULT_PROFILE, darkFantasy)).toEqual({
      file,
      leftOut: [],
    });
    expect(applyRules(file, DEFAULT_PROFILE, darkFantasy).file).toBe(file);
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
    const { lines, leftOut } = rule(BLOCK, {
      weapons: ["bow", "spear", "shield"],
    });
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
    const { lines, leftOut } = rule(tiers, {
      weapons: ["bow", "spear"],
      defences: ["evasion"],
    });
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
    const { lines, leftOut } = rule(tiers, { weapons: ["bow", "spear"] });
    expect(leftOut).toEqual([{ keyword: "Class", name: "Spears" }]);
    expect(lines.filter((line) => line.includes("Spears"))).toEqual([tiers[5]]);
    expect(lines.slice(0, 3)).toEqual([
      "Show # Filtersmith: rare of the build (weapons)",
      "\tRarity Rare",
      '\tClass == "Bows"',
    ]);
  });

  it("writes no rule when the file names none of its classes", () => {
    const { lines, leftOut } = rule(BLOCK, { weapons: ["spear"] });
    expect(leftOut).toEqual([{ keyword: "Class", name: "Spears" }]);
    expect(lines).toEqual(BLOCK);
  });

  it("checks the pieces of armour only when a family is chosen", () => {
    const wands = [
      "Show # $type->rr $tier->t5 !gear_weakrare1",
      '\tClass == "Wands" "Boots"',
      "",
    ];
    expect(rule(wands, { weapons: ["wand"] }).leftOut).toEqual([]);
    const { lines, leftOut } = rule(wands, { defences: ["evasion"] });
    expect(leftOut).toEqual([
      { keyword: "Class", name: "Body Armours" },
      { keyword: "Class", name: "Gloves" },
      { keyword: "Class", name: "Helmets" },
    ]);
    expect(lines).toContain('\tClass == "Boots"');
  });

  it("leaves the file it was given as it was", () => {
    const file = parseFilter(BLOCK.join("\n"));
    const { file: ruled } = applyRules(
      file,
      { ...DEFAULT_PROFILE, weapons: ["bow"] },
      darkFantasy,
    );
    expect(ruled).not.toBe(file);
    expect(writeFilter(file)).toBe(BLOCK.join("\n"));
  });
});

describe.each(Object.keys(version.files))("applyRules on %s", (name) => {
  const text = readFileSync(
    new URL(`../base/${name}`, import.meta.url),
    "utf8",
  );
  const themed = applyTheme(parseFilter(text), darkFantasy);

  it("leaves no name out, whatever the weapons and the defences", () => {
    const every = { ...DEFAULT_PROFILE, weapons: WEAPONS, defences: DEFENCES };
    expect(applyRules(themed, every, darkFantasy).leftOut).toEqual([]);
    for (const weapon of WEAPONS) {
      const profile = { ...DEFAULT_PROFILE, weapons: [weapon] };
      expect(applyRules(themed, profile, darkFantasy).leftOut, weapon).toEqual(
        [],
      );
    }
  });

  it("adds no block for the suggested answers", () => {
    const { file } = applyRules(themed, DEFAULT_PROFILE, darkFantasy);
    expect(file).toBe(themed);
    expect(file.entries.some(isOwnBlock)).toBe(false);
  });
});
