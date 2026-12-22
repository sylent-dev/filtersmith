// The facts of NeverSink's base that the cards of the loot levels state (specs.md, The loot
// levels), read on his 7 files, so that an update of the base that makes a card wrong fails here
// rather than leaving the card wrong (accepted by the owner on 2026-12-20: a test to read again
// at each update of the base). Measured on 1.0.1a.
//
// Each fact is written as what the 7 files do, from Soft to Uber Plus Strict, one letter a file:
// - for sample items, which go through each file with the evaluator of the tests: `S` shown, `h`
//   hidden, `?` either (a fact about some files only);
// - for his blocks of what the evaluator doesn't read (gems, waystones: testing/evaluator.ts) and
//   for the tiers a card counts: `S` turned on with `Show`, `H` turned on with `Hide`, `-` turned
//   off.
// A failure names the card to read again with the base.
//
// The facts the rules rely on are held by the tests of each rule (rules/scrolls.test.ts,
// rules/ssf.test.ts, rules/craft.test.ts): which of his blocks decides, and where it stands. The
// shards are in both: the card says when they are hidden, the rule which block hides them. The
// Scrolls of Wisdom are in no card: the player decides of them (question 7).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { readMarkers } from "../parser/markers";
import { readNames } from "../parser/names";
import { parseFilter } from "../parser/parse";
import type { Block, FilterFile } from "../parser/syntax";
import { SHARDS } from "../rules/ssf";
import { seeIn, type Item } from "../testing/evaluator";

const FILES = Object.keys(version.files);

const BASES: readonly FilterFile[] = FILES.map((name) =>
  parseFilter(
    readFileSync(new URL(`../base/${name}`, import.meta.url), "utf8"),
  ),
);
const SEES = BASES.map(seeIn);

const blocksOf = (file: FilterFile): Block[] =>
  file.entries.filter((entry): entry is Block => entry.kind === "block");

/** A block by its markers: `uniques hideable`, `leveling->flasks->life t1`. */
const categoryOf = (block: Block): string => {
  const { type, tier } = readMarkers(block.tail);
  return `${type?.join("->")} ${tier}`;
};

/** What the 7 files do of an item: `SSSShhh`. */
const seen = (item: Item): string =>
  SEES.map((see) => (see(item).shown ? "S" : "h")).join("");

/** How a block stands in each of the 7 files: `SSSSS--`. It must be there once in each. */
function stateOf(category: string): string {
  return BASES.map((file, index) => {
    const found = blocksOf(file).filter(
      (block) => categoryOf(block) === category,
    );
    if (found.length !== 1)
      throw new Error(`${FILES[index]}: ${found.length} blocks ${category}`);
    const [block] = found;
    return block.disabled ? "-" : block.keyword === "Show" ? "S" : "H";
  }).join("");
}

/** The base types of a block, as Soft writes them. */
function namesOf(category: string): readonly string[] {
  const block = blocksOf(BASES[0]).find((one) => categoryOf(one) === category);
  const line = block?.lines.find(({ keyword }) => keyword === "BaseType");
  const names = readNames(line?.tail ?? "")?.names;
  if (!names?.length) throw new Error(`No base types in ${category}`);
  return names;
}

/** Whether `actual`, one letter a file, matches `expected`, where `?` is any letter. */
const matches = (actual: string, expected: string): boolean =>
  actual.length === expected.length &&
  [...expected].every(
    (letter, index) => letter === "?" || letter === actual[index],
  );

/** The sample items that don't do what the fact says, with what they do. */
function astray(items: readonly Item[], expected: string): string[] {
  return items.flatMap((item) => {
    const actual = seen(item);
    return matches(actual, expected)
      ? []
      : [
          `${actual} ${item.rarity} ${item.class} "${item.baseType}", area ${item.areaLevel}` +
            (item.stackSize === undefined
              ? ""
              : `, stack of ${item.stackSize}`),
        ];
  });
}

const GEAR: Item = {
  class: "Body Armours",
  baseType: "A base NeverSink doesn't name",
  rarity: "Normal",
  areaLevel: 65,
  itemLevel: 65,
  dropLevel: 1,
  quality: 0,
  sockets: 0,
  unidentifiedTier: 0,
  width: 2,
  height: 3,
  armour: 100,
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

const at = (item: Item, areaLevel: number): Item => ({
  ...item,
  areaLevel,
  itemLevel: areaLevel,
});

/** A stack of currency of a class, in an area. */
const stack = (
  itemClass: string,
  baseType: string,
  areaLevel: number,
  stackSize = 1,
): Item => ({
  ...at(GEAR, areaLevel),
  class: itemClass,
  baseType,
  width: 1,
  height: 1,
  armour: 0,
  stackSize,
});

const CAMPAIGN = [1, 10, 20, 40, 64];
const MAPS = [65, 70, 75, 80, 82];
const AREAS = [...CAMPAIGN, ...MAPS];

/** Gear of every kind the cards speak of, on a base no tier of his names. */
const GEAR_CLASSES = [
  "Body Armours",
  "Gloves",
  "Bows",
  "Wands",
  "Quivers",
  "Foci",
  "Rings",
  "Amulets",
  "Belts",
];
/** The weapons and armour of GEAR_CLASSES: the jewellery is left to its own tiers. */
const weaponsAndArmour = (
  rarities: readonly Item["rarity"][],
  areas: readonly number[],
): Item[] =>
  plainGear(rarities, areas).filter(
    (item) => !["Rings", "Amulets", "Belts"].includes(item.class),
  );
const plainGear = (
  rarities: readonly Item["rarity"][],
  areas: readonly number[],
): Item[] =>
  GEAR_CLASSES.flatMap((itemClass) =>
    rarities.flatMap((rarity) =>
      areas.map((area) => ({ ...at(GEAR, area), class: itemClass, rarity })),
    ),
  );

/**
 * His tiers of the levelling flasks, read from Soft: the prefix of the base each one shows
 * (`BaseType "Medium"`), and the last area where it shows it (`AreaLevel <= 9`). Past it, a
 * flask is outgrown. Lesser has no tier: no level but Soft shows it past the first area.
 */
const FLASKS: readonly (readonly [string, string, number])[] = blocksOf(
  BASES[0],
).flatMap((block) => {
  const kind = /^leveling->flasks->(life|mana) /.exec(categoryOf(block))?.[1];
  if (!kind) return [];
  const prefix = readNames(
    block.lines.find(({ keyword }) => keyword === "BaseType")?.tail ?? "",
  )?.names;
  const last = /^ <= (\d+)$/.exec(
    block.lines.find(({ keyword }) => keyword === "AreaLevel")?.tail ?? "",
  )?.[1];
  if (prefix?.length !== 1 || last === undefined)
    throw new Error(`Not read: ${categoryOf(block)}`);
  return [
    [kind === "life" ? "Life" : "Mana", prefix[0], Number(last)] as const,
  ];
});
const flask = (
  prefix: string,
  kind: string,
  rarity: Item["rarity"],
  area: number,
): Item => ({
  ...at(GEAR, area),
  class: `${kind} Flasks`,
  baseType: `${prefix} ${kind} Flask`,
  rarity,
  width: 1,
  height: 2,
  armour: 0,
});
const flasks = (
  prefix: string,
  areas: readonly number[],
  kinds: readonly string[] = ["Life", "Mana"],
): Item[] =>
  kinds.flatMap((kind) =>
    (["Normal", "Magic"] as const).flatMap((rarity) =>
      areas.map((area) => flask(prefix, kind, rarity, area)),
    ),
  );

const uniques = (category: string): Item[] =>
  namesOf(category).flatMap((baseType) =>
    AREAS.map((area) => ({ ...at(GEAR, area), rarity: "Unique", baseType })),
  );

const currency = (names: readonly string[], areas: readonly number[]): Item[] =>
  names.flatMap((name) =>
    areas.map((area) => stack("Stackable Currency", name, area)),
  );

const gold = (stacks: readonly number[], areas: readonly number[]): Item[] =>
  stacks.flatMap((size) =>
    areas.map((area) => stack("Gold", "Gold", area, size)),
  );

/** His tiers of a category turned on, in each of the 7 files. */
const turnedOn = (type: string): number[] =>
  BASES.map(
    (file) =>
      blocksOf(file).filter(
        (block) =>
          !block.disabled &&
          block.keyword === "Show" &&
          readMarkers(block.tail).type?.join("->") === type,
      ).length,
  );

describe("the facts the cards of the loot levels state, on NeverSink's 7 files", () => {
  it("are read on the 7 files, from Soft to Uber Plus Strict", () => {
    expect(FILES).toEqual([
      "0-soft.filter",
      "1-regular.filter",
      "2-semi-strict.filter",
      "3-strict.filter",
      "4-very-strict.filter",
      "5-uber-strict.filter",
      "6-uber-plus-strict.filter",
    ]);
  });

  it("report an item that does what the fact doesn't say, and read a turned-off block", () => {
    // A reading that accepts everything would hold no fact: one pile of gold, read wrong on
    // purpose, must be reported, and `?` must stand for one file alone.
    expect(astray(gold([1], [70]), "SSSSSSS")).toEqual([
      'SSSShhh Normal Gold "Gold", area 70, stack of 1',
    ]);
    expect(astray(gold([1], [70]), "SSSS??h")).toEqual([]);
    expect(astray(gold([1], [70]), "SSSS??")).toHaveLength(1);
    expect(stateOf("gold any")).toBe("SSSSHHH");
    expect(stateOf("gold stack1")).toBe("SSSSSS-");
    expect(() => stateOf("gold none")).toThrow();
  });

  describe("Soft: almost nothing; every flask still shows", () => {
    it("shows every life and mana flask, in every area", () => {
      const all = ["Lesser", ...FLASKS.map(([, prefix]) => prefix)].flatMap(
        (prefix) => flasks(prefix, AREAS),
      );
      expect(astray(all, "S??????")).toEqual([]);
    });

    it("shows the gear no tier names, normal, magic or rare, in every area", () => {
      expect(
        astray(plainGear(["Normal", "Magic", "Rare"], AREAS), "S??????"),
      ).toEqual([]);
    });
  });

  describe("Regular: the flasks you have outgrown; in maps, the gear no rule singles out", () => {
    it("reads his eight tiers of the life flasks and of the mana flasks", () => {
      expect(FLASKS).toHaveLength(16);
      expect(FLASKS.map(([, prefix]) => prefix)).toContain("Ultimate");
    });

    it("hides a flask outgrown, from Regular, and shows it in Regular until then", () => {
      // Past the last area of its tier, in the campaign (the maps have a fact of their own); Lesser,
      // which no tier shows, past the first areas, where his blocks of the first levels show it.
      const outgrown = [
        ...flasks("Lesser", [9, 15, 40, 64]),
        ...FLASKS.filter(([, , last]) => last + 1 <= 64).flatMap(
          ([kind, prefix, last]) => flasks(prefix, [last + 1], [kind]),
        ),
      ];
      expect(astray(outgrown, "Shhhhhh")).toEqual([]);
      const current = FLASKS.flatMap(([kind, prefix, last]) =>
        flasks(prefix, [1, last], [kind]),
      );
      expect(astray(current, "SS?????")).toEqual([]);
    });

    it("hides the normal and magic gear and the flasks of the maps no rule singles out, from Regular", () => {
      const maps = [70, 75, 80, 82];
      expect(
        astray(
          [
            ...plainGear(["Normal", "Magic"], MAPS),
            ...FLASKS.flatMap(([kind, prefix]) => flasks(prefix, maps, [kind])),
          ],
          "Shhhhhh",
        ),
      ).toEqual([]);
    });

    it("shows the gear of the campaign as Soft does", () => {
      expect(
        astray(plainGear(["Normal", "Magic", "Rare"], CAMPAIGN), "SS?????"),
      ).toEqual([]);
    });
  });

  describe("Semi-Strict: the smallest currency shards; in maps, the lowest tiers of rare gear", () => {
    it("hides the four shards, in every area and at every size of stack, from Semi-Strict", () => {
      const shards = SHARDS.flatMap((name) =>
        AREAS.flatMap((area) =>
          [1, 2, 10, 40].map((size) =>
            stack("Stackable Currency", name, area, size),
          ),
        ),
      );
      expect(astray(shards, "SShhhhh")).toEqual([]);
    });

    it("turns off his tiers of the rares of the maps, from the lowest: 15, 15, 13, 10, 5, 1, 0 of 15", () => {
      // His tiers by the value of the base (t1 the best) and by the item level (top, a1, a2,
      // other): the lowest go first.
      const tiers = blocksOf(BASES[0])
        .filter((block) => readMarkers(block.tail).type?.join("->") === "rr")
        .map(categoryOf);
      expect(
        Object.fromEntries(tiers.map((tier) => [tier, stateOf(tier)])),
      ).toEqual({
        "rr t1_top": "SSSSSS-",
        "rr t1_other": "SSSSS--",
        "rr t2_top": "SSSSS--",
        "rr t2_a1": "SSSS---",
        "rr t2_other": "SSSSS--",
        "rr t3_top": "SSSS---",
        "rr t3_a1": "SSS----",
        "rr t3_a2": "SSSS---",
        "rr t3_other": "SSSSS--",
        "rr t4_a1": "SS-----",
        "rr t4_a2": "SSS----",
        "rr t4_other": "SSSS---",
        "rr t5_a1": "SS-----",
        "rr t5_a2": "SSS----",
        "rr t5_other": "SSSS---",
      });
      expect(turnedOn("rr")).toEqual([15, 15, 13, 10, 5, 1, 0]);
      // A tier turned off hides nothing by itself: the rare goes on to his layer that hides the
      // rares of the maps, which only Soft passes over by a layer that shows them.
      expect(stateOf("lowstrictnessshowlayer raresendgameany")).toBe("S------");
      expect(stateOf("hidelayer raresendgame")).toBe("HHHHHHH");
    });
  });

  describe("Strict: more normal and magic gear, plain charms, more low-tier rares", () => {
    it("turns off his tiers of the normal and magic bases of the maps, from the lowest", () => {
      expect(stateOf("endgame->normalcraft->any t1")).toBe("SSSSS--");
      expect(stateOf("endgame->normalcraft->any t2onlevel")).toBe("SSSS---");
      expect(stateOf("endgame->normalcraft->any t3onlevel")).toBe("SSS----");
      // What a tier turned off leaves goes on to his layer that hides the normal and magic gear
      // of the maps, which only Soft passes over.
      expect(stateOf("lowstrictnessshowlayer normalmagicendgameany")).toBe(
        "S------",
      );
      expect(stateOf("hidelayer normalmagicendgame")).toBe("HHHHHHH");
    });

    it("hides the plain charms of the maps past the first ones, from Strict", () => {
      // Every base his blocks of charms name; in the first maps (areas up to 70), some stay
      // shown up to Very Strict.
      const bases = new Set(
        blocksOf(BASES[0])
          .map(categoryOf)
          .filter((category) => category.includes("charms "))
          .flatMap((category) => {
            const block = blocksOf(BASES[0]).find(
              (one) => categoryOf(one) === category,
            );
            const line = block?.lines.find(
              ({ keyword }) => keyword === "BaseType",
            );
            return readNames(line?.tail ?? "")?.names ?? [];
          }),
      );
      expect(bases.size).toBeGreaterThanOrEqual(12);
      const charms = [...bases].flatMap((baseType) =>
        (["Normal", "Magic"] as const).flatMap((rarity) =>
          [72, 75, 80, 82].map((area) => ({
            ...at(GEAR, area),
            class: "Charms",
            baseType,
            rarity,
            width: 1,
            height: 1,
            armour: 0,
          })),
        ),
      );
      expect(astray(charms, "SSShhhh")).toEqual([]);
    });
  });

  describe("Very Strict: small piles of gold and most gear under the top tiers; in maps, common runes and Orbs of Transmutation and of Augmentation; not for the campaign", () => {
    it("hides the small piles of gold, in every area, from Very Strict", () => {
      expect(astray(gold([1, 10, 50, 99], AREAS), "SSSShhh")).toEqual([]);
    });

    it("hides the common runes in maps from Very Strict, and in the campaign from Uber Strict", () => {
      const runes = namesOf("sockets->general supplylow");
      const augments = (areas: readonly number[]) =>
        runes.flatMap((name) =>
          areas.map((area) => stack("Augment", name, area)),
        );
      expect(astray(augments(MAPS), "SSSShhh")).toEqual([]);
      expect(astray(augments(CAMPAIGN), "SSSSShh")).toEqual([]);
    });

    it("hides the Orbs of Transmutation and of Augmentation in maps from Very Strict, and in the campaign from Uber Strict", () => {
      const orbs = ["Orb of Transmutation", "Orb of Augmentation"];
      expect(astray(currency(orbs, MAPS), "SSSShhh")).toEqual([]);
      expect(astray(currency(orbs, CAMPAIGN), "SSSSShh")).toEqual([]);
    });

    it("turns off his normal and magic gear of the campaign", () => {
      const levelling = blocksOf(BASES[0])
        .map(categoryOf)
        .filter((category) => category.startsWith("leveling->normalmagic->"));
      expect(levelling).toHaveLength(26);
      for (const category of levelling)
        expect(stateOf(category), category).toBe("SSSS---");
      // What the player sees: the normal weapons and armour from the second area, the magic ones
      // from the area 30 (his blocks of the first acts show them up to Very Strict).
      expect(
        astray(
          [
            ...weaponsAndArmour(["Normal"], [5, 20, 40, 64]),
            ...weaponsAndArmour(["Magic"], [30, 40, 64]),
          ],
          "SSSShhh",
        ),
      ).toEqual([]);
    });
  });

  describe("Uber Strict: most rare gear, the levelling gear, waystones under tier 14 and the least valuable uniques", () => {
    it("turns off his rare gear of the campaign", () => {
      const levelling = blocksOf(BASES[0])
        .map(categoryOf)
        .filter(
          (category) =>
            category.startsWith("leveling->rare->armours ") ||
            category.startsWith("leveling->rare->weapons "),
        );
      expect(levelling).toHaveLength(26);
      for (const category of levelling)
        expect(stateOf(category), category).toBe("SSSSS--");
      // What the player sees: the rare weapons and armour from act 2 (an area of level 17), the
      // magic ones of the first acts; the rare jewellery stays shown.
      expect(
        astray(
          [
            ...weaponsAndArmour(["Rare"], [17, 20, 40, 64]),
            ...weaponsAndArmour(["Magic"], [5, 10, 20]),
          ],
          "SSSSShh",
        ),
      ).toEqual([]);
    });

    it("turns off the waystones under tier 14", () => {
      for (let tier = 1; tier <= 13; tier++)
        expect(stateOf(`waystones waystone_t${tier}`), `tier ${tier}`).toBe(
          "SSSSS--",
        );
      expect(stateOf("waystones waystone_t14")).toBe("SSSSSS-");
      expect(stateOf("waystones waystone_t15")).toBe("SSSSSSS");
      expect(stateOf("waystones waystone_t16")).toBe("SSSSSSS");
      // A tier turned off hides nothing by itself: the waystone goes on to his layer that hides
      // the waystones left, in every file, in front of his layer of the unknown items.
      const order = blocksOf(BASES[5]).map(categoryOf);
      expect(stateOf("waystones exhide")).toBe("HHHHHHH");
      expect(order.indexOf("waystones exhide")).toBeGreaterThan(
        order.indexOf("waystones waystone_rares_other"),
      );
      expect(order.indexOf("waystones exhide")).toBeLessThan(
        order.indexOf("waystones restex"),
      );
    });

    it("hides the least valuable uniques, in every area, from Uber Strict", () => {
      expect(astray(uniques("uniques hideable"), "SSSSShh")).toEqual([]);
    });
  });

  describe("Uber Plus Strict: nearly all gear, most gems, low currency, most piles of gold and more uniques", () => {
    it("turns on no tier of the rares of the maps, nor of the normal and magic bases", () => {
      expect(turnedOn("rr").at(-1)).toBe(0);
      expect(stateOf("endgame->normalcraft->any t1").at(-1)).toBe("-");
    });

    it("hides most uncut gems, and no gem before", () => {
      const gems = blocksOf(BASES[0])
        .map(categoryOf)
        .filter((category) => category.startsWith("gems"));
      const states = gems.map((category) => [category, stateOf(category)]);
      // Every tier of gems turned on in Soft shows up to Uber Strict: none is turned off nor
      // hidden before Uber Plus Strict. His layer that hides the uncut gems left hides them all.
      expect(stateOf("gems->uncut exhide")).toBe("HHHHHHH");
      for (const [category, state] of states)
        if (category !== "gems->uncut exhide" && state[0] !== "-")
          expect(state.slice(0, 6), category).toBe("SSSSSS");
      expect(
        states
          .filter(([, state]) => state === "SSSSSSH")
          .map(([category]) => category),
      ).toEqual([
        "gems->special c",
        "gems->uncut skillgemprogression18",
        "gems->uncut skillgemprogression17",
        "gems->uncut skillgemprogression16",
        "gems->uncut skillgemprogression15",
        "gems->uncut skillgemprogression14",
        "gems->uncut spiritcampaign",
        "gems->uncut skillcampaign",
        "gems->uncut supportcampaign",
        "gems->uncut otherspiriteg",
        "gems->uncut othersupporteg",
        "gems->uncut otherskilleg",
      ]);
    });

    it("hides the low currency and most piles of gold, from Uber Plus Strict", () => {
      expect(astray(currency(namesOf("currency d"), AREAS), "SSSSSSh")).toEqual(
        [],
      );
      expect(astray(gold([650, 999], [30, 64, ...MAPS]), "SSSSSSh")).toEqual(
        [],
      );
      // The large piles stay shown at every level.
      expect(astray(gold([2000, 5000], AREAS), "SSSSSSS")).toEqual([]);
    });

    it("hides more uniques, and never the best ones", () => {
      expect(
        astray(
          [...uniques("uniques t3"), ...uniques("uniques t3boss")],
          "SSSSSSh",
        ),
      ).toEqual([]);
      expect(
        astray([...uniques("uniques t1"), ...uniques("uniques t2")], "SSSSSSS"),
      ).toEqual([]);
    });
  });
});
