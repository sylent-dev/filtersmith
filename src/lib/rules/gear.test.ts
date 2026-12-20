// The gear of a build in the words of the filter: the tables of specs.md (The rules of the
// build) written a second time, the conditions of a family, then the 7 files of the base, which
// must hold every name and no weapon the questionnaire leaves out.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { parseFilter } from "../parser/parse";
import type { RuleLine } from "../parser/syntax";
import { writeFilter } from "../parser/write";
import { DEFENCES, WEAPONS } from "../profile/profile";
import {
  ARMOUR_CLASSES,
  defenceConditions,
  defenceOf,
  WEAPON_CLASSES,
  weaponClassesOf,
} from "./gear";

/** The rule lines of a block written as a text. */
function linesOf(...rules: string[]): readonly RuleLine[] {
  const file = parseFilter(
    ["Show", ...rules.map((rule) => `\t${rule}`)].join("\n"),
  );
  const [block] = file.entries;
  if (block.kind !== "block" || block.lines.length !== rules.length)
    throw new Error("Not the rules of one block.");
  return block.lines;
}

/** The lines as the filter writes them, without their tab. */
function textOf(lines: readonly RuleLine[]): string[] {
  const text = writeFilter({
    lineEnd: "\n",
    endsWithLineEnd: false,
    entries: [
      { kind: "block", keyword: "Show", disabled: false, tail: "", lines },
    ],
  });
  return text
    .split("\n")
    .slice(1)
    .map((line) => line.slice(1));
}

describe("the item classes of the weapons", () => {
  it("are the table of the specifications", () => {
    expect(WEAPON_CLASSES).toEqual({
      crossbow: ["Crossbows"],
      bow: ["Bows"],
      spear: ["Spears"],
      quarterstaff: ["Quarterstaves"],
      "one-hand-mace": ["One Hand Maces"],
      "two-hand-mace": ["Two Hand Maces"],
      "one-hand-sword": ["One Hand Swords"],
      "two-hand-sword": ["Two Hand Swords"],
      dagger: ["Daggers"],
      sceptre: ["Sceptres"],
      wand: ["Wands"],
      staff: ["Staves"],
      talisman: ["Talismans"],
      trap: ["Traps"],
      shield: ["Tower Shields", "Targes", "Crest Shields"],
      buckler: ["Bucklers"],
      quiver: ["Quivers"],
      focus: ["Foci"],
    });
    expect(ARMOUR_CLASSES).toEqual([
      "Body Armours",
      "Boots",
      "Gloves",
      "Helmets",
    ]);
  });

  it("name each item class once", () => {
    const all = [...Object.values(WEAPON_CLASSES).flat(), ...ARMOUR_CLASSES];
    expect(new Set(all).size).toBe(all.length);
    expect(all).toHaveLength(24);
  });

  it("are given in the order of the questionnaire, each one once", () => {
    expect(weaponClassesOf([])).toEqual([]);
    expect(weaponClassesOf(["quiver", "bow"])).toEqual(["Bows", "Quivers"]);
    expect(weaponClassesOf(["shield", "one-hand-mace", "shield"])).toEqual([
      "One Hand Maces",
      "Tower Shields",
      "Targes",
      "Crest Shields",
    ]);
    expect(weaponClassesOf(WEAPONS)).toHaveLength(20);
  });
});

describe("the conditions of a family of armour bases", () => {
  // The table of specs.md (The rules of the build): what the bases of each family have.
  const FAMILIES = {
    armour: ["BaseEnergyShield 0", "BaseEvasion 0", "BaseArmour > 0"],
    evasion: ["BaseEnergyShield 0", "BaseEvasion > 0", "BaseArmour 0"],
    "energy-shield": ["BaseEnergyShield > 0", "BaseEvasion 0", "BaseArmour 0"],
    "armour-evasion": [
      "BaseEnergyShield 0",
      "BaseEvasion > 0",
      "BaseArmour > 0",
    ],
    "armour-energy-shield": [
      "BaseEnergyShield > 0",
      "BaseEvasion 0",
      "BaseArmour > 0",
    ],
    "evasion-energy-shield": [
      "BaseEnergyShield > 0",
      "BaseEvasion > 0",
      "BaseArmour 0",
    ],
  } as const;

  it.each(DEFENCES)("are written as NeverSink writes them: %s", (defence) => {
    const lines = defenceConditions(defence);
    expect(textOf(lines)).toEqual(FAMILIES[defence]);
    expect(lines.every((line) => line.kind === "condition")).toBe(true);
  });

  it.each(DEFENCES)("are read back as their family: %s", (defence) => {
    expect(defenceOf(defenceConditions(defence))).toBe(defence);
    expect(
      defenceOf(linesOf("Rarity Rare", ...FAMILIES[defence], "SetFontSize 40")),
    ).toBe(defence);
    // In any order, and whatever the spacing.
    expect(defenceOf(linesOf(...[...FAMILIES[defence]].reverse()))).toBe(
      defence,
    );
    expect(
      defenceOf(
        linesOf(...FAMILIES[defence].map((rule) => rule.replaceAll(" ", "  "))),
      ),
    ).toBe(defence);
  });

  it("are absent from a block that names no defence of a base", () => {
    expect(defenceOf([])).toBe("none");
    expect(
      defenceOf(linesOf("Rarity Rare", 'Class == "Boots"', "SetFontSize 40")),
    ).toBe("none");
  });

  it.each([
    ["one condition alone", ["BaseArmour > 0"]],
    ["two of the three", ["BaseEvasion 0", "BaseArmour > 0"]],
    [
      "no defence at all",
      ["BaseEnergyShield 0", "BaseEvasion 0", "BaseArmour 0"],
    ],
    [
      "the three defences",
      ["BaseEnergyShield > 0", "BaseEvasion > 0", "BaseArmour > 0"],
    ],
    [
      "a value over 0",
      ["BaseEnergyShield 0", "BaseEvasion 0", "BaseArmour > 100"],
    ],
    [
      "another operator",
      ["BaseEnergyShield 0", "BaseEvasion 0", "BaseArmour >= 1"],
    ],
    [
      "an operator glued to its value",
      ["BaseEnergyShield 0", "BaseEvasion 0", "BaseArmour >0"],
    ],
    [
      "an equal sign",
      ["BaseEnergyShield == 0", "BaseEvasion 0", "BaseArmour > 0"],
    ],
    [
      "a value between quotes",
      ['BaseEnergyShield "0"', "BaseEvasion 0", "BaseArmour > 0"],
    ],
    ["no value", ["BaseEnergyShield", "BaseEvasion 0", "BaseArmour > 0"]],
    [
      "a condition written twice",
      [
        "BaseEnergyShield 0",
        "BaseEvasion 0",
        "BaseArmour > 0",
        "BaseArmour > 0",
      ],
    ],
    [
      "a condition twice in place of another",
      ["BaseEnergyShield 0", "BaseArmour 0", "BaseArmour > 0"],
    ],
  ])("are not read from %s", (_, rules) => {
    expect(defenceOf(linesOf(...rules))).toBeUndefined();
  });
});

describe.each(Object.keys(version.files))("the gear in %s", (name) => {
  const text = readFileSync(
    new URL(`../base/${name}`, import.meta.url),
    "utf8",
  );
  const lines = text.split("\n");

  /** The names of the `Class ==` line of each block of a category, turned on or off. */
  function classesOf(type: string): string[][] {
    const found: string[][] = [];
    lines.forEach((line, index) => {
      if (!/^#?Show /.test(line) || !line.includes(` $type->${type} $tier->`))
        return;
      for (let next = index + 1; /^#?\t/.test(lines[next]); next += 1) {
        const rule = lines[next].replace(/^#?\t/, "");
        if (rule.startsWith("Class == "))
          found.push([...rule.matchAll(/"([^"]*)"/g)].map((match) => match[1]));
      }
    });
    return found;
  }

  it("names every item class of the tables exactly, in a block turned on", () => {
    // A block turned off is a comment to the game: only a line it reads proves the name.
    const exact = new Set(
      lines
        .filter((line) => /^\tClass == /.test(line))
        .flatMap((line) =>
          [...line.matchAll(/"([^"]*)"/g)].map((match) => match[1]),
        ),
    );
    for (const name of [
      ...Object.values(WEAPON_CLASSES).flat(),
      ...ARMOUR_CLASSES,
    ])
      expect(exact, name).toContain(name);
  });

  it("has a block of the campaign for each weapon class of the tables, and for no other", () => {
    // NeverSink shows the rares of the campaign weapon class by weapon class: his list of the
    // weapons, read on the text. A class he adds after a patch fails here until the
    // questionnaire has its weapon.
    const blocks = classesOf("leveling->rare->weapons");
    expect(blocks).toHaveLength(20);
    expect(blocks.every((names) => names.length === 1)).toBe(true);
    expect(blocks.flat().sort()).toEqual(
      Object.values(WEAPON_CLASSES).flat().sort(),
    );
  });

  it("has a block of the campaign for each family, on the four pieces of armour", () => {
    const blocks = classesOf("leveling->rare->armours");
    expect(blocks).toHaveLength(6);
    for (const names of blocks) expect(names).toEqual(ARMOUR_CLASSES);
  });

  it("names the gear of the tables in its last tier of rares, and nothing else", () => {
    // The tier of the rares on any other base (`t5`) lists every class of gear a tier of base
    // types may hold: the weapons and the pieces of armour, with no jewellery.
    const blocks = classesOf("rr").filter((names) => names.length > 1);
    expect(blocks).toHaveLength(3);
    const gear = [
      ...Object.values(WEAPON_CLASSES).flat(),
      ...ARMOUR_CLASSES,
    ].sort();
    for (const names of blocks) expect([...names].sort()).toEqual(gear);
  });

  it("writes its conditions on the defences of a base in the two shapes the rules read", () => {
    const written = lines
      .filter((line) => /^#?\tBase(Armour|Evasion|EnergyShield)\b/.test(line))
      .map((line) =>
        line.replace(/^#?\tBase(Armour|Evasion|EnergyShield)/, ""),
      );
    expect(written.length).toBeGreaterThan(0);
    expect([...new Set(written)].sort()).toEqual([" 0", " > 0"]);
  });
});
