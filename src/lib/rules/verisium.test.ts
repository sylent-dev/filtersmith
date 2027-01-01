// Verisium shown at every loot level (specs.md, Verisium): the block the rule writes, where it goes,
// and, at each of the 8 levels, what a stack of Verisium sees in the file.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { listNamesRead, readNames } from "../parser/names";
import { parseFilter } from "../parser/parse";
import type { FilterFile } from "../parser/syntax";
import { writeFilter } from "../parser/write";
import { DEFAULT_PROFILE, type Profile } from "../profile/profile";
import { baseFileOf, LOOT_LEVELS, SEVERITIES, severityFor } from "../severity";
import { seeIn, type Item } from "../testing/evaluator";
import { blocksOf, typeOf } from "../testing/neversink";
import { applyTheme } from "../themes/apply";
import { THEMES } from "../themes/themes";
import { applyRules } from "./rules";
import { showVerisium } from "./verisium";

/** Two of NeverSink's blocks of Verisium, the small stacks as `keyword` gives them, then another. */
const verisium = (keyword: string, offRule = ""): string[] => [
  "Show # %H6 $type->verisium $tier->large !xeno_d",
  "\tStackSize >= 30",
  '\tBaseType == "Verisium"',
  "\tSetFontSize 36",
  "\tSetTextColor 1 2 3 255",
  "\tPlayAlertSound 2 300",
  "\tMinimapIcon 2 White UpsideDownHouse",
  "",
  `${keyword} # %H5 $type->verisium $tier->any !xeno_d`,
  `${offRule}\tBaseType == "Verisium"`,
  `${offRule}\tSetFontSize 40`,
  `${offRule}\tSetTextColor 180 215 248 255`,
  "",
];

function shown(lines: readonly string[]) {
  const file = parseFilter(lines.join("\n"));
  const ruled = showVerisium(file);
  return { lines: writeFilter(ruled).split("\n"), same: ruled === file };
}

describe("showVerisium, on a short text", () => {
  it("writes one block in front of his that hides, with its conditions and the look of the stacks he shows", () => {
    const his = verisium("Hide");
    expect(shown(his)).toEqual({
      lines: [
        ...his.slice(0, 8),
        "Show # Filtersmith: Verisium (small stacks)",
        '\tBaseType == "Verisium"',
        "\tSetFontSize 36",
        "\tSetTextColor 1 2 3 255",
        "\tPlayAlertSound 2 300",
        "\tMinimapIcon 2 White UpsideDownHouse",
        "",
        ...his.slice(8),
      ],
      same: false,
    });
  });

  it("writes nothing where he shows every stack, nor in front of a block turned off", () => {
    expect(shown(verisium("Show")).same).toBe(true);
    expect(shown(verisium("#Hide", "#")).same).toBe(true);
  });

  it("writes nothing without a block that shows before: there is no look to take", () => {
    expect(shown(verisium("Hide").slice(8)).same).toBe(true);
  });

  it.each([
    ["a part of a name", '\tBaseType "Verisium"'],
    ["another item beside it", '\tBaseType == "Verisium" "Liquid Verisium"'],
    ["another item", '\tBaseType == "Exceptional Verisium"'],
  ])("leaves a block that hides by %s", (_, names) => {
    const his = verisium("Hide");
    his[9] = names;
    expect(shown(his).same).toBe(true);
  });

  it("leaves a decorator: a stack goes on after it", () => {
    const his = verisium("Hide");
    his.splice(12, 0, "\tContinue");
    expect(shown(his).same).toBe(true);
  });

  it("leaves the file it was given as it was", () => {
    const file = parseFilter(verisium("Hide").join("\n"));
    const text = writeFilter(file);
    showVerisium(file);
    expect(writeFilter(file)).toBe(text);
  });
});

// The 8 levels, on NeverSink's files.

const baseOf = (level: (typeof LOOT_LEVELS)[number]): FilterFile =>
  parseFilter(
    readFileSync(
      new URL(`../base/${baseFileOf(severityFor(level))}`, import.meta.url),
      "utf8",
    ),
  );
const BASES = new Map(LOOT_LEVELS.map((level) => [level, baseOf(level)]));

const AREAS = [1, 30, 64, 65, 75, 82];
/** On both sides of each of his sizes of stack: 30, 150 and 1,000. */
const STACKS = [1, 2, 29, 30, 149, 150, 999, 1000];

const stack = (baseType: string, areaLevel: number, size: number): Item => ({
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
  stackSize: size,
});
const stacksOf = (name: string) =>
  AREAS.flatMap((area) => STACKS.map((size) => stack(name, area, size)));

const BUILD: Profile = {
  ...DEFAULT_PROFILE,
  weapons: ["dagger"],
  defences: ["evasion"],
  craft: false,
};
const PROFILES: readonly Profile[] = [
  DEFAULT_PROFILE,
  BUILD,
  { ...BUILD, economy: "ssf" },
];

/** What a file does of an item, to compare two files: shown or not, and every action. */
const seenBy = (file: FilterFile) => {
  const see = seeIn(file);
  return (item: Item) => {
    const { shown, actions } = see(item);
    return { shown, actions: [...actions].sort() };
  };
};

describe("NeverSink's files, which the rule rests on", () => {
  it("name Verisium in four blocks side by side, and hide it in the strictest alone", () => {
    for (const level of SEVERITIES) {
      const blocks = blocksOf(BASES.get(level)!);
      const named = blocks.filter((block) =>
        block.lines.some(
          (line) =>
            line.keyword === "BaseType" &&
            readNames(line.tail)?.names.includes("Verisium"),
        ),
      );
      expect(named.map(typeOf), level).toEqual(Array(4).fill("verisium"));
      expect(
        named.map(({ keyword, disabled }) => `${keyword} ${disabled}`),
        level,
      ).toEqual([
        ...Array<string>(3).fill("Show false"),
        level === "uber-plus-strict" ? "Hide false" : "Show false",
      ]);
      // The sizes of stack the specifications name, and the samples stand on both sides of.
      expect(
        named.map(({ lines }) =>
          lines
            .filter((line) => line.keyword === "StackSize")
            .map((line) => line.tail.trim()),
        ),
        level,
      ).toEqual([[">= 1000"], [">= 150"], [">= 30"], []]);
      const first = blocks.indexOf(named[0]!);
      expect(blocks.slice(first, first + 4), level).toEqual(named);
    }
  });
});

describe.each(THEMES)("Verisium in the files of the theme $id", (theme) => {
  const themedOf = (level: (typeof LOOT_LEVELS)[number]) =>
    applyTheme(BASES.get(level)!, theme);
  const ruledAt = (level: (typeof LOOT_LEVELS)[number], profile: Profile) =>
    applyRules(themedOf(level), { ...profile, theme: theme.id }, theme, level)
      .file;
  const inUberStrict = seenBy(themedOf("uber-strict"));

  it.each(LOOT_LEVELS)(
    "is shown in every stack as in Uber Strict, at %s, whatever the answers",
    (level) => {
      for (const profile of PROFILES) {
        const see = seenBy(ruledAt(level, profile));
        for (const item of stacksOf("Verisium")) {
          const seen = see(item);
          expect(seen.shown, `${item.areaLevel} ${item.stackSize}`).toBe(true);
          expect(seen).toEqual(inUberStrict(item));
        }
      }
    },
  );

  it("takes nothing else from the strictest file", () => {
    const themed = themedOf("uber-plus-strict");
    const names = new Set(listNamesRead(themed).baseTypes);
    expect(names.size).toBeGreaterThan(1000);
    const [before, after] = [seenBy(themed), seenBy(showVerisium(themed))];
    const changed = [...names].filter((name) =>
      [1, 30].some((size) => {
        const item = stack(name, 75, size);
        return JSON.stringify(before(item)) !== JSON.stringify(after(item));
      }),
    );
    expect(changed).toEqual(["Verisium"]);
  });
});
