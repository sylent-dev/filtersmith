// Pinnacle Strict, the loot level of Filtersmith's own: on short texts, the blocks that hide
// and the copies that show the tier 5 of the build; then on NeverSink's strictest file, where the
// blocks stand, and what sample items see at this level that they don't see in Uber Plus Strict
// (testing/evaluator.ts).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { listNamesRead, readNames } from "../parser/names";
import { readMarkers } from "../parser/markers";
import { parseFilter } from "../parser/parse";
import type { Block } from "../parser/syntax";
import { writeFilter } from "../parser/write";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  WEAPONS,
  type Profile,
} from "../profile/profile";
import { baseFileOf } from "../severity";
import { seeIn, type Item } from "../testing/evaluator";
import {
  blocksOf,
  placementOf,
  soughtModifiersOf,
  typeOf,
  VALUE_CATEGORIES,
} from "../testing/neversink";
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { ARMOUR_CLASSES, WEAPON_CLASSES, type Gear } from "./gear";
import { isOwnBlock } from "./own";
import { hideLowerTiers, showBestOfBuild } from "./pinnacle";
import { applyRules } from "./rules";

const linesOf = (text: string): string[] => text.split("\n");

/** Names the classes of the short texts, in a block turned on, as the check of the names asks. */
const NAMED = [
  "Show # $type->exotic->state $tier->any",
  '\tClass == "Bows" "Helmets" "Rings"',
  "",
];
const TIER_4 = [
  "Show # $type->ut->rare $tier->j4a !exotics_btier",
  "\tUnidentifiedItemTier >= 4",
  "\tRarity Rare",
  '\tBaseType == "Gold Amulet"',
  "\tAreaLevel >= 65",
  "",
];
const HIDDEN = [
  "\tAreaLevel >= 65",
  "\tSetFontSize 18",
  "\tSetBorderColor 0 0 0 0",
  "\tSetBackgroundColor 20 20 0 0",
  "\tDisableDropSound True",
  "",
];

describe("hideLowerTiers, on a short text", () => {
  const hide = (lines: readonly string[]) => {
    const file = parseFilter(lines.join("\n"));
    const { file: ruled, leftOut } = hideLowerTiers(file, listNamesRead(file));
    return { file, ruled, leftOut, lines: linesOf(writeFilter(ruled)) };
  };
  /** The two blocks of a kind of gear, line by line: the magic ones, then the rare ones. */
  const blocksHiding = (label: string, last: number, classes: string) =>
    ["Magic", "Rare"].flatMap((rarity) => [
      `Hide # Filtersmith: Pinnacle Strict (${rarity.toLowerCase()} ${label})`,
      "\tAlwaysShow False",
      `\tUnidentifiedItemTier <= ${last}`,
      `\tRarity ${rarity}`,
      `\tClass == ${classes}`,
      ...HIDDEN,
    ]);
  const GEAR_BLOCKS = blocksHiding(
    "weapons and armour under tier 5",
    4,
    '"Bows" "Helmets"',
  );
  const JEWELLERY_BLOCKS = blocksHiding("jewellery under tier 3", 2, '"Rings"');

  it("adds its blocks once, in front of the first block that sorts by the tier", () => {
    const { lines, leftOut } = hide([...NAMED, ...TIER_4, ...TIER_4]);
    expect(lines).toEqual([
      ...NAMED,
      ...GEAR_BLOCKS,
      ...JEWELLERY_BLOCKS,
      ...TIER_4,
      ...TIER_4,
    ]);
    // The classes the text doesn't name are reported, not written.
    const missing = leftOut.map(({ name }) => name);
    expect(missing).toContain("Quarterstaves");
    expect(missing).toContain("Belts");
    expect(missing).not.toContain("Bows");
  });

  it("finds the place by a block turned off, or by the magic items", () => {
    const off = TIER_4.map((line) => (line === "" ? "" : `#${line}`));
    const magic = TIER_4.map((line) => line.replace("ut->rare", "ut->magic"));
    for (const first of [off, magic])
      expect(hide([...NAMED, ...first]).lines).toEqual([
        ...NAMED,
        ...GEAR_BLOCKS,
        ...JEWELLERY_BLOCKS,
        ...first,
      ]);
  });

  it("writes no block without a class: it would hide the gear of every class", () => {
    const rings = NAMED.map((line) => line.replace(' "Bows" "Helmets"', ""));
    expect(hide([...rings, ...TIER_4]).lines).toEqual([
      ...rings,
      ...JEWELLERY_BLOCKS,
      ...TIER_4,
    ]);
  });

  it("takes no decorator for the place: an item goes on after it", () => {
    const decorator = [...TIER_4.slice(0, -1), "\tContinue", ""];
    expect(hide([...NAMED, ...decorator, ...TIER_4]).lines).toEqual([
      ...NAMED,
      ...decorator,
      ...GEAR_BLOCKS,
      ...JEWELLERY_BLOCKS,
      ...TIER_4,
    ]);
  });

  it("returns a file that doesn't sort by the tier as it is", () => {
    const { file, ruled, leftOut } = hide(NAMED);
    expect(ruled).toBe(file);
    expect(leftOut).toEqual([]);
  });
});

describe("showBestOfBuild, on a short text", () => {
  const BUILD: Gear = {
    weaponClasses: ["Bows"],
    armourClasses: ["Helmets"],
    defences: ["evasion"],
  };
  const tier = (operator: string, sign = "#") =>
    [
      "Show # $type->ut->rare $tier->anyremaining5gear !exotics_btier",
      `\tUnidentifiedItemTier ${operator}`,
      "\tRarity Rare",
      '\tClass == "Bows" "Helmets" "Rings"',
      "\tAreaLevel >= 65",
      "\tSetFontSize 40",
      "\tPlayAlertSound 3 300",
    ]
      .map((line) => sign + line)
      .concat("");
  const show = (lines: readonly string[], gear: Gear) =>
    linesOf(writeFilter(showBestOfBuild(parseFilter(lines.join("\n")), gear)));

  it("shows the build in front of a block of tier 5 turned off, with its look", () => {
    expect(show(tier(">= 5"), BUILD)).toEqual([
      "Show # Filtersmith: tier 5 of the build (weapons)",
      "\tUnidentifiedItemTier >= 5",
      "\tRarity Rare",
      '\tClass == "Bows"',
      "\tAreaLevel >= 65",
      "\tSetFontSize 40",
      "\tPlayAlertSound 3 300",
      "",
      "Show # Filtersmith: tier 5 of the build (evasion)",
      "\tBaseEnergyShield 0",
      "\tBaseEvasion > 0",
      "\tBaseArmour 0",
      "\tUnidentifiedItemTier >= 5",
      "\tRarity Rare",
      '\tClass == "Helmets"',
      "\tAreaLevel >= 65",
      "\tSetFontSize 40",
      "\tPlayAlertSound 3 300",
      "",
      ...tier(">= 5"),
    ]);
  });

  it("leaves a decorator turned off", () => {
    const decorator = [...tier(">= 5").slice(0, -1), "#\tContinue", ""];
    expect(show(decorator, BUILD)).toEqual(decorator);
  });

  it("leaves a block turned on, a lower tier, and a file without a build", () => {
    for (const lines of [tier(">= 5", ""), tier(">= 4"), tier("<= 5")])
      expect(show(lines, BUILD)).toEqual(lines);
    const none = { weaponClasses: [], armourClasses: [], defences: [] };
    expect(show(tier(">= 5"), none)).toEqual(tier(">= 5"));
  });
});

const themed = applyTheme(
  parseFilter(
    readFileSync(
      new URL(`../base/${baseFileOf("uber-plus-strict")}`, import.meta.url),
      "utf8",
    ),
  ),
  darkFantasy,
);
const fileAt = (
  level: "uber-plus-strict" | "pinnacle-strict",
  answers: Partial<Profile> = {},
) => applyRules(themed, { ...DEFAULT_PROFILE, ...answers }, darkFantasy, level);

const JEWELLERY = ["Amulets", "Belts", "Rings"];
const WEAPONS_AND_ARMOUR = [
  ...Object.values(WEAPON_CLASSES).flat(),
  ...ARMOUR_CLASSES,
];

const GEAR = [...WEAPONS_AND_ARMOUR, ...JEWELLERY];

/** A base of each group NeverSink sorts the gear in, and one he names nowhere. */
const BASES: readonly string[] = [
  ...new Set(
    blocksOf(themed)
      .filter((block) =>
        /^(ut|rr|exotic|endgame->jewellery)/.test(typeOf(block)),
      )
      .flatMap((block) =>
        block.lines
          .filter((line) => line.keyword === "BaseType")
          .flatMap((line) => readNames(line.tail)?.names.slice(0, 1) ?? []),
      ),
  ),
  "A base NeverSink doesn't name",
];

const ITEM: Item = {
  class: "",
  baseType: "",
  rarity: "Rare",
  areaLevel: 80,
  itemLevel: 82,
  dropLevel: 60,
  quality: 0,
  sockets: 0,
  unidentifiedTier: 1,
  width: 2,
  height: 2,
  armour: 0,
  evasion: 100,
  energyShield: 0,
  corrupted: false,
  twiceCorrupted: false,
  mirrored: false,
  identified: false,
  enchanted: false,
  alwaysShow: false,
  explicitMods: [],
};
const VARIANTS: readonly Partial<Item>[] = [
  {},
  { itemLevel: 70, areaLevel: 65 },
  // The campaign, and a rare of an item level over it in its last areas.
  { areaLevel: 40, itemLevel: 40 },
  { areaLevel: 64, itemLevel: 66 },
  { quality: 10, sockets: 1 },
  { quality: 25 },
  { corrupted: true },
  { corrupted: true, twiceCorrupted: true },
  { alwaysShow: true },
  { mirrored: true },
  { corrupted: true, enchanted: true },
  // An identified item, at each tier the game may read on it, 0 included (NO_TIER below); that it
  // reads none isn't modelled (testing/evaluator.ts).
  { identified: true },
];
/**
 * The identified gear he shows for a modifier: a piece for each class and each modifier of a block. He
 * shows waystones the same way, which are none of the classes of the level.
 */
const SOUGHT: readonly Item[] = soughtModifiersOf(themed).flatMap(
  ({ classes, modifiers }) =>
    classes
      .filter((one) => GEAR.includes(one))
      .flatMap((itemClass) =>
        modifiers.flatMap((modifier) =>
          (["Magic", "Rare"] as const).map((rarity) => ({
            ...ITEM,
            class: itemClass,
            baseType: "A base NeverSink doesn't name",
            rarity,
            identified: true,
            explicitMods: [modifier],
          })),
        ),
      ),
);
const SWEPT: readonly Item[] = GEAR.flatMap((itemClass) =>
  BASES.flatMap((baseType) =>
    (["Normal", "Magic", "Rare", "Unique"] as const).flatMap((rarity) =>
      [1, 2, 3, 4, 5].flatMap((unidentifiedTier) =>
        VARIANTS.map((variant) => ({
          ...ITEM,
          class: itemClass,
          baseType,
          rarity,
          unidentifiedTier,
          ...variant,
        })),
      ),
    ),
  ),
);

/** A piece of each class, base and rarity, identified and read at the tier 0. */
const NO_TIER: readonly Item[] = GEAR.flatMap((itemClass) =>
  BASES.flatMap((baseType) =>
    (["Normal", "Magic", "Rare", "Unique"] as const).map((rarity) => ({
      ...ITEM,
      class: itemClass,
      baseType,
      rarity,
      identified: true,
      unidentifiedTier: 0,
    })),
  ),
);

const SAMPLES: readonly Item[] = [...SWEPT, ...NO_TIER, ...SOUGHT];

/** Whether the level hides an item no value of its own keeps, written from specs.md. */
const isUnderItsTier = (item: Item): boolean =>
  (item.rarity === "Magic" || item.rarity === "Rare") &&
  item.areaLevel >= 65 &&
  !item.alwaysShow &&
  item.unidentifiedTier < (JEWELLERY.includes(item.class) ? 3 : 5);

const nameOf = (item: Item, block: Block | undefined): string =>
  `${item.rarity} ${item.class} "${item.baseType}", tier ${item.unidentifiedTier}, area ${item.areaLevel}: ${block && typeOf(block)}`;

describe("Pinnacle Strict, on NeverSink's strictest file", () => {
  const before = seeIn(fileAt("uber-plus-strict").file);
  const pinnacle = fileAt("pinnacle-strict");
  const after = seeIn(pinnacle.file);

  it("hides after all he shows for its value, and leaves no name out", () => {
    const isTiered = (block: Block) => typeOf(block).startsWith("ut->");
    const at = VALUE_CATEGORIES.indexOf("ut->rare");
    expect(placementOf(themed, isTiered).before).toEqual(
      VALUE_CATEGORIES.slice(0, at),
    );
    // After the place, of what he shows for its value: his tiers, the flasks and the charms alone.
    // Any other block moved there would be hidden by the level.
    expect(
      placementOf(themed, isTiered).late.filter(
        (one) => !one.startsWith("ut->"),
      ),
    ).toEqual([
      "endgame->flasks toplevelqualityflasks",
      "endgame->flasks toplevelflasks",
      "endgame->flasks earlymappinglifemana",
      "endgame->charms topqualitycharms",
      "endgame->charms hight1charms",
      "endgame->charms highothercharms",
      "endgame->charms qualitycharms",
      "endgame->charms earlymappingcharms",
      "endgame->charms anycharm",
    ]);
    const blocks = blocksOf(pinnacle.file);
    const own = blocks.filter(({ tail }) => tail.includes("Pinnacle Strict"));
    expect(own.map(({ keyword }) => keyword)).toEqual(Array(4).fill("Hide"));
    const first = blocks.findIndex(isTiered);
    expect(blocks.slice(first - 4, first)).toEqual(own);
    expect(pinnacle.leftOut).toEqual([]);
  });

  it("changes nothing for an item out of its reach", () => {
    const changed = SAMPLES.filter((item) => !isUnderItsTier(item)).filter(
      (item) => {
        const [was, is] = [before(item), after(item)];
        return was.block !== is.block || was.shown !== is.shown;
      },
    );
    expect(changed.map((item) => nameOf(item, after(item).block))).toEqual([]);
  });

  it("hides what is under its tier, but what he shows for another value", () => {
    const keeping = new Set<string>();
    let hidden = 0;
    for (const item of SAMPLES.filter(isUnderItsTier)) {
      const { shown, block } = after(item);
      if (shown) keeping.add(typeOf(block!));
      else if (before(item).shown) hidden++;
    }
    expect(hidden).toBeGreaterThan(1000);
    expect([...keeping].sort()).toEqual([
      "exotic->exceptional",
      "exotic->state",
      "exoticbases",
      "exoticmods",
    ]);
  });

  it("takes from him only the tiers and the jewellery the specifications name", () => {
    // A closed list, so that a block an update turns on after the place fails the test until it is
    // read. The class and the base are swept apart: a weapon on a base of a ring reaches `ut->rare j`.
    const taken = new Set<string>();
    for (const item of SAMPLES.filter(isUnderItsTier)) {
      const { shown, block } = before(item);
      if (shown && block && !after(item).shown)
        taken.add(`${typeOf(block)} ${readMarkers(block.tail).tier}`);
    }
    expect([...taken].sort()).toEqual([
      "endgame->jewellery jt1ideallevel",
      "rr->jewellery t1",
      "rr->jewelleryeg t1",
      "rr->jewelleryeg t2",
      "ut->magic gear3a",
      "ut->magic gear4a",
      "ut->magic gear4b",
      "ut->magic j2a",
      "ut->magic j3a",
      "ut->magic j3b",
      "ut->magic j4a",
      "ut->magic j4b",
      "ut->magic j4c",
      "ut->rare j2a",
      "ut->rare j3a",
      "ut->rare j4a",
      "ut->rare j4b",
      "ut->rare j4c",
    ]);
  });

  it("shows every identified item he shows for a modifier", () => {
    const shown = SOUGHT.filter((item) => before(item).shown);
    // Every one today: a block of his turned off here by an update is read before this changes.
    expect(shown).toHaveLength(SOUGHT.length);
    for (const item of shown)
      expect(after(item).block, nameOf(item, undefined)).toBe(
        before(item).block,
      );
  });

  it("hides an identified ring read at a tier under 3, which the game may not read", () => {
    // Accepted by the owner on 2026-12-31 (specs.md, Pinnacle Strict).
    const ring: Item = {
      ...ITEM,
      class: "Rings",
      baseType: "Amethyst Ring",
      identified: true,
      evasion: 0,
    };
    for (const unidentifiedTier of [0, 1]) {
      expect(before({ ...ring, unidentifiedTier }).shown).toBe(true);
      expect(after({ ...ring, unidentifiedTier }).shown).toBe(false);
    }
  });

  it("shows the jewellery of tier 3 and more as he does, in part", () => {
    // The groups of bases, from his best: what each tier shows, `S` shown or `h` hidden.
    const tiers = (rarity: Item["rarity"], baseType: string) =>
      [1, 2, 3, 4, 5]
        .map((unidentifiedTier) =>
          after({
            ...ITEM,
            class: "Rings",
            baseType,
            rarity,
            unidentifiedTier,
            itemLevel: 80,
            evasion: 0,
          }).shown
            ? "S"
            : "h",
        )
        .join("");
    expect(tiers("Rare", "Amethyst Ring")).toBe("hhSSS");
    expect(tiers("Magic", "Amethyst Ring")).toBe("hhSSS");
    expect(tiers("Rare", "Ruby Ring")).toBe("hhhSS");
    expect(tiers("Magic", "Ruby Ring")).toBe("hhSSS");
    expect(tiers("Rare", "Iron Ring")).toBe("hhhSS");
    expect(tiers("Magic", "Iron Ring")).toBe("hhhSS");
  });

  describe("with a build", () => {
    const build = { weapons: ["bow"], defences: ["evasion"] } as const;
    const OF_BUILD = ["Bows", ...ARMOUR_CLASSES];
    const best = SAMPLES.filter(
      (item) =>
        item.unidentifiedTier === 5 &&
        item.areaLevel >= 65 &&
        (item.rarity === "Magic" || item.rarity === "Rare"),
    );

    it.each(["trade", "ssf"] as const)(
      "shows its tier 5 on every base, and no lower one, in %s",
      (economy) => {
        const { file, leftOut } = fileAt("pinnacle-strict", {
          ...build,
          economy,
        });
        const see = seeIn(file);
        expect(leftOut).toEqual([]);
        const missing = best.filter(
          (item) => OF_BUILD.includes(item.class) && !see(item).shown,
        );
        expect(missing.map((item) => nameOf(item, undefined))).toEqual([]);
        // Nothing more for the gear of another build, nor under the tier.
        const others = SAMPLES.filter(
          (item) =>
            isUnderItsTier(item) ||
            (best.includes(item) && !OF_BUILD.includes(item.class)),
        );
        const more = others.filter(
          (item) => see(item).shown && !after(item).shown,
        );
        expect(more.map((item) => nameOf(item, see(item).block))).toEqual([]);
      },
    );

    it("leaves another family of armour as he shows it", () => {
      const see = seeIn(fileAt("pinnacle-strict", build).file);
      const plate = best
        .filter((item) => ARMOUR_CLASSES.includes(item.class))
        .map((item) => ({ ...item, armour: 100, evasion: 0 }));
      expect(plate.some((item) => !after(item).shown)).toBe(true);
      for (const item of plate)
        expect(see(item).shown, nameOf(item, undefined)).toBe(
          after(item).shown,
        );
    });

    it("writes only names that a block of his turned on names", () => {
      // A block turned off is a comment to the game: a name an update leaves there alone would make
      // it refuse the whole file (specs.md, Generation pipeline, step 6).
      const read = listNamesRead(themed);
      const { file } = fileAt("pinnacle-strict", {
        weapons: [...WEAPONS],
        defences: [...DEFENCES],
      });
      const copies = blocksOf(file).filter(({ tail }) =>
        tail.includes("tier 5 of the build"),
      );
      expect(copies.length).toBeGreaterThan(0);
      for (const block of copies)
        for (const line of block.lines) {
          if (line.keyword !== "Class" && line.keyword !== "BaseType") continue;
          const held = line.keyword === "Class" ? read.classes : read.baseTypes;
          const written = readNames(line.tail)?.names;
          expect(written, line.keyword).toBeDefined();
          for (const named of written!)
            expect(held.has(named), `${line.keyword} "${named}"`).toBe(true);
        }
    });

    it("draws each piece as the theme draws the block of his that is turned off", () => {
      const { file } = fileAt("pinnacle-strict", build);
      const copies = blocksOf(file).filter(({ tail }) =>
        tail.includes("tier 5 of the build"),
      );
      const off = blocksOf(themed).filter(
        (block) =>
          block.disabled &&
          typeOf(block).startsWith("ut->") &&
          block.lines.some(
            ({ keyword, tail }) =>
              keyword === "UnidentifiedItemTier" && tail === " >= 5",
          ),
      );
      // The weapons, then the family, for each of his blocks of tier 5 turned off.
      expect(off.map((block) => readMarkers(block.tail).tier)).toEqual([
        "gear5c",
        "anyremaining5gear",
        "anyremaining5gear",
      ]);
      // The bases whose rares of tier 5 he hides and whose magic ones he shows (specs.md).
      const bases = off[0]!.lines.filter(
        ({ keyword }) => keyword === "BaseType",
      );
      expect(bases.flatMap(({ tail }) => readNames(tail)!.names)).toHaveLength(
        112,
      );
      const look = (block: Block) =>
        block.lines.filter(({ kind }) => kind !== "condition");
      expect(copies.map(look)).toEqual(
        off.flatMap((one) => [look(one), look(one)]),
      );
    });
  });

  it("keeps the currency shards of SSF, and none of its copies of the rares", () => {
    const answers = { economy: "ssf", weapons: ["bow"] } as const;
    const own = (level: "uber-plus-strict" | "pinnacle-strict") =>
      blocksOf(fileAt(level, answers).file)
        .filter(isOwnBlock)
        .filter(({ tail }) => tail.includes("SSF"))
        .map(({ tail }) => tail);
    expect(own("uber-plus-strict").length).toBeGreaterThan(1);
    expect(own("pinnacle-strict")).toEqual([
      " # Filtersmith: SSF (currency shards)",
    ]);
  });
});
