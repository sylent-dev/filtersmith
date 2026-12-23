// The gear the build doesn't use, hidden: on short texts, the three places and what each block
// holds; then on each of the 7 files, the places read on the text, and what sample items see
// with and without the rules of a build (testing/evaluator.ts).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { readMarkers } from "../parser/markers";
import { parseFilter } from "../parser/parse";
import type { Block, FilterFile } from "../parser/syntax";
import { writeFilter } from "../parser/write";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  WEAPONS,
  type Defence,
  type Profile,
  type Weapon,
} from "../profile/profile";
import { seeIn, type Item, type Seen } from "../testing/evaluator";
import {
  blocksOf,
  isDecorator,
  placementOf,
  soughtModifiersOf,
  typeOf,
  VALUE_CATEGORIES,
} from "../testing/neversink";
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { THEMES } from "../themes/themes";
import {
  ARMOUR_CLASSES,
  WEAPON_CLASSES,
  weaponClassesOf,
  type Gear,
} from "./gear";
import {
  countPlaces,
  FIRST_AREA_HIDDEN,
  FIRST_AREA_OF_MAPS,
  hideUnused,
  PLACE_COUNT,
} from "./hide";
import { isOwnBlock } from "./own";
import { applyRules } from "./rules";

const NO_GEAR: Gear = {
  weaponClasses: [],
  armourClasses: [],
  defences: [],
};
const WANDS: Gear = { ...NO_GEAR, weaponClasses: ["Wands", "Staves"] };

/** The lines of the filter a text gives with the gear a build leaves hidden. */
function hide(lines: readonly string[], gear: Gear): string[] {
  return writeFilter(hideUnused(parseFilter(lines.join("\n")), gear)).split(
    "\n",
  );
}

/** What a hidden item looks like: the lines of NeverSink's own layers that hide. */
const LOOK = [
  "\tSetFontSize 18",
  "\tSetBorderColor 0 0 0 0",
  "\tSetBackgroundColor 20 20 0 0",
  "\tDisableDropSound True",
];

describe("hideUnused, the three places", () => {
  it("hides the normal and magic gear of the maps in front of its tiers", () => {
    const tiers = [
      "Show # $type->endgame->normalcraft->any $tier->t1ideallevel !gear_unstyled",
      "\tItemLevel >= 82",
      "\tRarity Normal Magic",
      "",
      "Show # $type->endgame->normalcraft->any $tier->t1 !gear_unstyled",
      "\tRarity Normal Magic",
      "\tAreaLevel >= 65",
      "",
      "Show # $type->endgame->normalcraft->any $tier->t2onlevel !gear_unstyled",
      "\tRarity Normal Magic",
      "\tAreaLevel >= 65",
      "",
    ];
    expect(hide(tiers, WANDS)).toEqual([
      // The craft bases of a high level, which ask for an item level, stay out of reach.
      ...tiers.slice(0, 4),
      "Hide # Filtersmith: gear the build doesn't use (weapons)",
      "\tSockets 0",
      "\tQuality 0",
      "\tAlwaysShow False",
      "\tRarity Normal Magic",
      '\tClass == "Wands" "Staves"',
      "\tAreaLevel >= 65",
      ...LOOK,
      "",
      ...tiers.slice(4),
    ]);
  });

  it("hides the rares of the maps in front of their tiers, but those of an unidentified tier of 2 or more", () => {
    const tiers = [
      "Show # $type->rr->jewellery $tier->t1 !gear_jewellery1",
      "\tRarity Rare",
      "",
      "Show # $type->rr $tier->t1_top !gear_highlightedsize",
      "\tRarity Rare",
      "",
      "Show # $type->rr $tier->t1_other !gear_highlightedsize",
      "\tRarity Rare",
      "",
    ];
    expect(hide(tiers, WANDS)).toEqual([
      ...tiers.slice(0, 3),
      "Hide # Filtersmith: gear the build doesn't use (weapons)",
      "\tSockets 0",
      "\tQuality 0",
      "\tAlwaysShow False",
      "\tUnidentifiedItemTier <= 1",
      "\tRarity Rare",
      '\tClass == "Wands" "Staves"',
      "\tAreaLevel >= 65",
      ...LOOK,
      "",
      ...tiers.slice(3),
    ]);
  });

  it("hides the normal and magic gear of the campaign in front of it, from act 2", () => {
    const campaign = [
      "Show # $type->leveling->normalmagicremarkable $tier->earlyboots !gear_highlightdrop2",
      "\tRarity Magic",
      "",
      "Show # $type->leveling->normalmagic->armours $tier->ar !gear_unstyled",
      "\tRarity Normal Magic",
      "",
      "Show # $type->leveling->normalmagic->weapons $tier->wands !gear_unstyled",
      "\tRarity Normal Magic",
      "",
    ];
    expect(hide(campaign, WANDS)).toEqual([
      ...campaign.slice(0, 3),
      "Hide # Filtersmith: gear the build doesn't use (weapons)",
      "\tSockets 0",
      "\tQuality 0",
      "\tAlwaysShow False",
      "\tRarity Normal Magic",
      '\tClass == "Wands" "Staves"',
      "\tAreaLevel >= 17",
      "\tAreaLevel <= 64",
      ...LOOK,
      "",
      ...campaign.slice(3),
    ]);
    // The weapons come first in a file that has no block by family.
    expect(hide(campaign.slice(6), WANDS)[0]).toBe(
      "Hide # Filtersmith: gear the build doesn't use (weapons)",
    );
  });

  it("starts at act 2 and tells the maps at the level 65, as NeverSink does", () => {
    expect(FIRST_AREA_HIDDEN).toBe(17);
    expect(FIRST_AREA_OF_MAPS).toBe(65);
  });

  it("finds a place by a block turned off", () => {
    const off = ["#Show # $type->rr $tier->t1_top !gear_highlightedsize", ""];
    const lines = hide(off, WANDS);
    expect(lines[0]).toBe(
      "Hide # Filtersmith: gear the build doesn't use (weapons)",
    );
    expect(lines.slice(-2)).toEqual(off);
  });

  it("adds nothing to a file that has none of the three places", () => {
    const other = [
      "Show # $type->rr->jewellery $tier->t1 !gear_jewellery1",
      "\tRarity Rare",
      "",
      "Show # $type->leveling->rare->weapons $tier->wands !gear_highlightedsize",
      "\tRarity Rare",
      "",
      "Show # $type->endgame->normalcraft->any->more $tier->t1 !gear_unstyled",
      "",
      "Hide # $type->hidelayer $tier->final",
      "",
    ];
    const file = parseFilter(other.join("\n"));
    expect(hideUnused(file, WANDS)).toBe(file);
  });
});

describe("hideUnused, the weapons and the families", () => {
  const TIER = ["Show # $type->rr $tier->t1_top !gear_highlightedsize", ""];

  it("writes a block for the weapons, then one for each family, in the order it is given", () => {
    const lines = hide(TIER, {
      weaponClasses: ["Bows"],
      armourClasses: ["Body Armours", "Boots"],
      defences: ["armour", "evasion-energy-shield"],
    });
    expect(lines.filter((line) => /^(Hide|\tClass|\tBase)/.test(line))).toEqual(
      [
        "Hide # Filtersmith: gear the build doesn't use (weapons)",
        '\tClass == "Bows"',
        "Hide # Filtersmith: gear the build doesn't use (armour)",
        "\tBaseEnergyShield 0",
        "\tBaseEvasion 0",
        "\tBaseArmour > 0",
        '\tClass == "Body Armours" "Boots"',
        "Hide # Filtersmith: gear the build doesn't use (evasion-energy-shield)",
        "\tBaseEnergyShield > 0",
        "\tBaseEvasion > 0",
        "\tBaseArmour 0",
        '\tClass == "Body Armours" "Boots"',
      ],
    );
  });

  it("writes the conditions of a family where NeverSink writes them in his own blocks that hide", () => {
    const lines = hide(TIER, {
      ...NO_GEAR,
      armourClasses: ["Gloves"],
      defences: ["evasion"],
    });
    expect(lines.slice(0, lines.indexOf(""))).toEqual([
      "Hide # Filtersmith: gear the build doesn't use (evasion)",
      "\tSockets 0",
      "\tQuality 0",
      "\tAlwaysShow False",
      "\tUnidentifiedItemTier <= 1",
      "\tBaseEnergyShield 0",
      "\tBaseEvasion > 0",
      "\tBaseArmour 0",
      "\tRarity Rare",
      '\tClass == "Gloves"',
      "\tAreaLevel >= 65",
      ...LOOK,
    ]);
  });

  it("writes no block for the armour without a family, nor without a piece of armour", () => {
    const file = parseFilter(TIER.join("\n"));
    expect(hideUnused(file, NO_GEAR)).toBe(file);
    expect(hideUnused(file, { ...NO_GEAR, defences: ["armour"] })).toBe(file);
    expect(hideUnused(file, { ...NO_GEAR, armourClasses: ["Boots"] })).toBe(
      file,
    );
  });

  it("leaves the file it was given as it was, and its blocks in the result", () => {
    const file = parseFilter(TIER.join("\n"));
    const hidden = hideUnused(file, WANDS);
    expect(hidden).not.toBe(file);
    expect(writeFilter(file)).toBe(TIER.join("\n"));
    // The entries of the file are in the result, the very same objects, in their order.
    expect(
      hidden.entries.filter((entry) => file.entries.includes(entry)),
    ).toEqual(file.entries);
    expect(hidden.entries.filter(isOwnBlock)).toHaveLength(1);
  });

  it("adds its blocks once, in front of the first block of a place", () => {
    const twice = [...TIER, ...TIER];
    expect(
      hide(twice, WANDS).filter((line) => line.startsWith("Hide")),
    ).toHaveLength(1);
  });
});

describe("countPlaces", () => {
  const TIERS = "Show # $type->endgame->normalcraft->any $tier->t1";
  const RARES = "#Show # $type->rr $tier->t1_top";
  const CAMPAIGN = "Show # $type->leveling->normalmagic->weapons $tier->bows";
  const count = (...headers: string[]) =>
    countPlaces(parseFilter(headers.join("\n\n")));

  it("counts the places a file holds, turned on or off, each once", () => {
    expect(PLACE_COUNT).toBe(3);
    expect(count(TIERS, RARES, CAMPAIGN)).toBe(3);
    expect(count(TIERS, TIERS, RARES, RARES)).toBe(2);
    expect(count(CAMPAIGN)).toBe(1);
    // A category NeverSink renamed, a part of one, a comment: no place.
    expect(
      count(
        "Show # $type->endgame->normalcraft->all $tier->t1",
        "Show # $type->rr->jewellery $tier->t1",
        "# $type->rr $tier->t1_top",
      ),
    ).toBe(0);
  });

  it("holds for the file the blocks are written on: a place missing gets no block", () => {
    const hidden = hideUnused(
      parseFilter([TIERS, CAMPAIGN].join("\n\n")),
      WANDS,
    );
    expect(hidden.entries.filter(isOwnBlock)).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------------------------
// The 7 files: what sample items see.

/** The defences of a base of each family: armour, evasion, energy shield. */
const BASE_OF: Readonly<Record<Defence, readonly [number, number, number]>> = {
  armour: [100, 0, 0],
  evasion: [0, 100, 0],
  "energy-shield": [0, 0, 100],
  "armour-evasion": [100, 100, 0],
  "armour-energy-shield": [100, 0, 100],
  "evasion-energy-shield": [0, 100, 100],
};

/** A normal item with nothing special, in the first area of the maps. */
const PLAIN: Item = {
  class: "Bows",
  baseType: "A base NeverSink doesn't name",
  rarity: "Normal",
  areaLevel: 65,
  itemLevel: 65,
  dropLevel: 45,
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

/** A sample item, with what the questionnaire would call it. */
interface Sample {
  readonly item: Item;
  /** The weapon of question 3 the item is, if it is one. */
  readonly weapon: Weapon | undefined;
  /** The family of question 4 of a piece of armour. */
  readonly defence: Defence | undefined;
}

/** What makes an item more than its class, its base, its rarity and where it drops. */
const VARIANTS: readonly Partial<Item>[] = [
  {},
  { quality: 1 },
  { quality: 21 },
  { sockets: 1 },
  { sockets: 2 },
  { unidentifiedTier: 0 },
  { unidentifiedTier: 2 },
  { unidentifiedTier: 4 },
  { corrupted: true },
  { mirrored: true },
  { alwaysShow: true },
  // With every modifier he shows an item for (`samplesOf`).
  { identified: true },
  { dropLevel: 5, width: 1, height: 1 },
  // Two things at once: NeverSink's blocks of the items with sockets or quality ask for an
  // item that isn't corrupted, and those of the corrupted items for more than the mark.
  { corrupted: true, twiceCorrupted: true },
  { corrupted: true, enchanted: true },
  { corrupted: true, quality: 25 },
  { sockets: 1, unidentifiedTier: 2 },
];

/**
 * How many items a file is shown: 46 item classes (20 of weapons, the 4 pieces of armour of 6
 * families, a shield with armour, the rings) × 63 places and bases (7 areas of the campaign on 2
 * bases, 7 drops of the maps on 7) × 52 rarities and states (17 for each of 3 rarities, and the
 * unique): 150,696.
 */
const SAMPLES = 46 * 63 * 52;

/** The first name of a tier of the base that none of the tiers before it holds. */
function firstOf(file: FilterFile, type: string, tier: string): string[] {
  for (const entry of file.entries) {
    if (entry.kind !== "block") continue;
    const markers = readMarkers(entry.tail);
    if (markers.type?.join("->") !== type || markers.tier !== tier) continue;
    const line = entry.lines.find(({ keyword }) => keyword === "BaseType");
    return [...(line?.tail ?? "").matchAll(/"([^"]*)"/g)].map(
      ([, name]) => name,
    );
  }
  throw new Error(`No block ${type} ${tier}`);
}

/**
 * The items shown to a file: every weapon class and the pieces of armour of every family, on a
 * base of each tier of NeverSink (the item class and the base type are swept freely: more than
 * the real items), of each rarity, through the campaign and the maps, plain or with one thing
 * more: `SAMPLES` items a file.
 */
function samplesOf(file: FilterFile): Sample[] {
  const explicitMods = soughtModifiersOf(file).flatMap(
    ({ modifiers }) => modifiers,
  );
  const exotic = firstOf(file, "exoticbases", "superexoticbases");
  const economy = firstOf(file, "endgame->normalcraft->economy", "group1t1");
  const tiers = ["t1_top", "t2_top", "t3_top", "t4_a1"].map((tier) =>
    firstOf(file, "rr", tier),
  );
  // One base of each tier of the gear that no list before it names.
  const taken = new Set([...exotic, ...economy]);
  const ordinary = tiers.map((names) => {
    const name = names.find((candidate) => !taken.has(candidate));
    if (name === undefined) throw new Error("A tier with no base of its own");
    for (const other of names) taken.add(other);
    return name;
  });
  const mapBases = [...ordinary, PLAIN.baseType, economy[0], exotic[0]];
  const campaignBases = [PLAIN.baseType, exotic[0]];
  // The area and the item level: the campaign around the limits of NeverSink's own rules (act
  // 1 ends at 16, the magic boots stay until 32), then the maps.
  const drops: (readonly [number, number, readonly string[]])[] = [
    ...[2, 16, 17, 24, 32, 33, 64].map(
      (area) => [area, area, campaignBases] as const,
    ),
    [64, 66, mapBases],
    [65, 65, mapBases],
    [70, 72, mapBases],
    [70, 75, mapBases],
    [78, 79, mapBases],
    [78, 81, mapBases],
    [78, 82, mapBases],
  ];
  const classes: [string, Pick<Sample, "weapon" | "defence">, Partial<Item>][] =
    [];
  for (const weapon of WEAPONS)
    for (const name of WEAPON_CLASSES[weapon])
      classes.push([name, { weapon, defence: undefined }, {}]);
  for (const defence of DEFENCES) {
    const [armour, evasion, energyShield] = BASE_OF[defence];
    for (const name of ARMOUR_CLASSES)
      classes.push([
        name,
        { weapon: undefined, defence },
        { armour, evasion, energyShield },
      ]);
  }
  // A shield has defences too, and a ring is no question of the build.
  classes.push([
    "Tower Shields",
    { weapon: "shield", defence: undefined },
    { armour: 100 },
  ]);
  classes.push(["Rings", { weapon: undefined, defence: undefined }, {}]);

  const samples: Sample[] = [];
  for (const [name, asked, defences] of classes)
    for (const [areaLevel, itemLevel, bases] of drops)
      for (const baseType of bases)
        for (const rarity of ["Normal", "Magic", "Rare", "Unique"] as const)
          for (const variant of rarity === "Unique" ? [{}] : VARIANTS)
            samples.push({
              ...asked,
              item: {
                ...PLAIN,
                ...defences,
                class: name,
                baseType,
                rarity,
                areaLevel,
                itemLevel,
                ...variant,
                ...(variant.identified ? { explicitMods } : {}),
              },
            });
  expect(samples).toHaveLength(SAMPLES);
  return samples;
}

/**
 * The blocks of NeverSink that decide of the ordinary gear, the ones Filtersmith's blocks that
 * hide take over from, by category (`$type`) and by tier, in the order of his file: an item of
 * the gear the build doesn't use that one of them decides of is hidden, and any other item is
 * left to NeverSink. Measured on 1.0.1a. A tier an update of the base adds to one of these
 * categories fails the test until it is read and sorted here: he decides tier by tier, and one
 * he adds after the first of a place would be hidden with no other test failing.
 */
const ORDINARY: Readonly<Record<string, readonly string[]>> = {
  // The tiers of normal and magic gear of the maps.
  "endgame->normalcraft->any": ["t1", "t2onlevel", "t3onlevel"],
  // What Soft alone shows of the gear left, and what the six others hide of it.
  lowstrictnessshowlayer: [
    "normalmagicendgameany",
    "raresendgameany",
    "anyfinal",
  ],
  hidelayer: ["normalmagicendgame", "raresendgame", "final"],
  // The tiers of rares of the maps.
  rr: [
    ...["t1_top", "t1_other"],
    ...["t2_top", "t2_a1", "t2_other"],
    ...["t3_top", "t3_a1", "t3_a2", "t3_other"],
    ...["t4_a1", "t4_a2", "t4_other"],
    ...["t5_a1", "t5_a2", "t5_other"],
  ],
  // The normal and magic gear of the campaign, by family and by weapon class, then the rest.
  "leveling->normalmagic->armours": ["ar", "ev", "es", "arev", "ares", "eves"],
  "leveling->normalmagic->weapons": [
    ...["wands", "foci", "shieldsar", "shieldsarev", "shieldsares"],
    ...["sceptres", "staves", "bows", "quivers", "crossbows", "spears"],
    ...["bucklers", "onehandmaces", "twohandmaces", "talismans"],
    ...["quarterstaves", "onehandswords", "twohandswords", "daggers", "traps"],
  ],
  "leveling->magic->remaining": ["rest", "act2", "act1"],
};

/**
 * The tiers of the same categories that aren't ordinary gear, in the order of his file: the
 * craft bases of a high level, which ask for an item level and come before the first place, and
 * the flasks his layers hide.
 */
const NOT_ORDINARY: Readonly<Record<string, readonly string[]>> = {
  "endgame->normalcraft->any": [
    "t1ideallevel",
    "t2ideallevel",
    "t3ideallevel",
    "minionsceptresoptional",
  ],
  hidelayer: ["a", "b", "c", "d", "e"].map(
    (letter) => `outdatedlevelflask${letter}`,
  ),
};

/** The block of NeverSink each of the three places stands in front of, in the order of the file. */
const FIRST_OF_PLACES = [
  "endgame->normalcraft->any t1",
  "rr t1_top",
  "leveling->normalmagic->armours ar",
];

/** The last block of his file, which shows whatever no other took: ordinary gear included. */
const SHOWS_THE_REST = "anyremaining restex";

/** The tiers the sweeps took an item from, through the 7 files and the builds. */
const takenTiers = new Set<string>();

/** `rr t1_top`: the category and the tier of a block of NeverSink. */
const tierOf = (block: Block | undefined): string =>
  block ? `${typeOf(block)} ${readMarkers(block.tail).tier}` : "none";

/** Whether a block is one of the ordinary gear, read once a block: a sweep asks for each item. */
const ordinary = new WeakMap<Block, boolean>();
function isOrdinary(block: Block | undefined): boolean {
  if (block === undefined) return false;
  let known = ordinary.get(block);
  if (known === undefined) {
    const tier = readMarkers(block.tail).tier ?? "";
    known = (ORDINARY[typeOf(block)] ?? []).includes(tier);
    ordinary.set(block, known);
  }
  return known;
}

const COLOURS = ["SetTextColor", "SetBorderColor", "SetBackgroundColor"];

/** Whether two items have the same actions: all of them, or all but the three colours. */
function sameActions(one: Seen, other: Seen, but: readonly string[]): boolean {
  const keywords = new Set([...one.actions.keys(), ...other.actions.keys()]);
  for (const keyword of keywords)
    if (
      !but.includes(keyword) &&
      one.actions.get(keyword) !== other.actions.get(keyword)
    )
      return false;
  return true;
}

/** The builds the rules are run for. */
const BUILDS: readonly { name: string; answers: Partial<Profile> }[] = [
  {
    name: "a warrior with two maces, a shield and the armour bases",
    answers: {
      weapons: ["one-hand-mace", "two-hand-mace", "shield"],
      defences: ["armour"],
    },
  },
  {
    name: "a wand and a focus, with no family",
    answers: { weapons: ["wand", "focus"] },
  },
  {
    name: "two families, with no weapon",
    answers: { defences: ["evasion", "evasion-energy-shield"] },
  },
];

describe.each(Object.keys(version.files))("%s", (name) => {
  const text = readFileSync(
    new URL(`../base/${name}`, import.meta.url),
    "utf8",
  );
  const baseLines = text.split("\n");
  const themed = applyTheme(parseFilter(text), darkFantasy);
  const samples = samplesOf(themed);
  const seeBase = seeIn(themed);
  const before = samples.map(({ item }) => seeBase(item));

  it("has the three places, each after what NeverSink shows for its value", () => {
    // Read on the text: the first block of each place, turned on or off.
    const first = (pattern: RegExp) =>
      baseLines.findIndex((line) => pattern.test(line));
    const last = (pattern: RegExp) =>
      baseLines.findLastIndex((line) => pattern.test(line));
    const tiers = first(
      /^#?Show .*\$type->endgame->normalcraft->any \$tier->t1 /,
    );
    const rares = first(/^#?Show .*\$type->rr \$tier->/);
    const campaign = first(/^#?Show .*\$type->leveling->normalmagic->/);
    expect(tiers).toBeGreaterThan(0);
    expect(rares).toBeGreaterThan(tiers);
    expect(campaign).toBeGreaterThan(rares);
    // The maps: every craft base of the wands comes before, whatever it asks for.
    const extra = /\$type->endgame->normalcraft->extra /;
    expect(first(extra)).toBeGreaterThan(0);
    expect(last(extra)).toBeLessThan(tiers);
    // The campaign: the items with a socket or some quality, the uniques, the rares, the
    // jewellery and the magic boots of the first acts come before.
    for (const before of [
      /\$type->leveling->salvagable /,
      /\$type->uniques /,
      /\$type->leveling->rare->/,
      /\$type->leveling->normalmagicremarkable /,
    ]) {
      expect(first(before), String(before)).toBeGreaterThan(0);
      expect(last(before), String(before)).toBeLessThan(campaign);
    }
  });

  it("has nothing he shows for its value after a place, by a closed list of his categories", () => {
    // The craft bases of a high level stand between his categories of value and the first place.
    const gear = [
      ...VALUE_CATEGORIES,
      "endgame->normalcraft->extra",
      "endgame->normalcraft->any",
    ];
    const [normalAndMagic, rares, campaign] = FIRST_OF_PLACES.map((first) =>
      placementOf(themed, (block) => tierOf(block) === first),
    );
    expect(normalAndMagic).toEqual({ before: gear, late: [] });
    expect(rares).toEqual({
      before: [
        ...gear,
        "endgame->jewellery",
        "endgame->salvagable",
        "special->alwaysshow",
        "lowstrictnessshowlayer",
        "hidelayer",
        "conditionalhide",
        "rr->jewelleryeg",
        "rr->jewellery",
      ],
      late: [],
    });
    // Between the rares and the campaign stand his currencies, his gems, his waystones…: no gear
    // the build may leave out, but the uniques and the gear of the campaign of the test above.
    expect(campaign.before.slice(0, gear.length)).toEqual(gear);
    expect(campaign.late).toEqual([]);
  });

  it("hides no item that another block of his would show, wherever it stands", () => {
    // Every weapon and every family left out: the most the rule can hide. Without his blocks of
    // the ordinary gear, no block that shows and stops an item takes one of these: a block of
    // value an update moves after a place, or adds there, does.
    const seeHidden = seeIn(
      hideUnused(themed, {
        weaponClasses: weaponClassesOf(WEAPONS),
        armourClasses: ARMOUR_CLASSES,
        defences: DEFENCES,
      }),
    );
    const others = {
      ...themed,
      entries: blocksOf(themed).filter(
        (block) =>
          block.keyword === "Show" &&
          !isDecorator(block) &&
          !isOrdinary(block) &&
          tierOf(block) !== SHOWS_THE_REST,
      ),
    };
    const seeOthers = seeIn(others);
    let hidden = 0;
    const takers = new Set<string>();
    for (const { item } of samples) {
      const { block } = seeHidden(item);
      if (block === undefined || !isOwnBlock(block)) continue;
      hidden += 1;
      const taker = seeOthers(item).block;
      if (taker) takers.add(tierOf(taker));
    }
    expect([...takers].sort()).toEqual([]);
    expect(hidden).toBeGreaterThan(1000);
  });

  it("holds the three places", () => {
    expect(countPlaces(themed)).toBe(PLACE_COUNT);
  });

  it("names, in the categories of the ordinary gear, the tiers the test lists and no other", () => {
    const blocks = themed.entries.filter(
      (entry): entry is Block => entry.kind === "block",
    );
    for (const [type, ordinary] of Object.entries(ORDINARY)) {
      const others = NOT_ORDINARY[type] ?? [];
      const written = blocks.filter((block) => typeOf(block) === type);
      const tiers = written.map((block) => readMarkers(block.tail).tier ?? "");
      expect(
        tiers.filter((tier) => !others.includes(tier)),
        type,
      ).toEqual(ordinary);
      expect(
        tiers.filter((tier) => others.includes(tier)),
        type,
      ).toEqual(others);
    }
    expect(Object.keys(NOT_ORDINARY).filter((type) => !ORDINARY[type])).toEqual(
      [],
    );
    // The craft bases of a high level are the tiers that ask for an item level, all of them
    // before the first tier that asks for none: the first place.
    const tiers = blocks.filter(
      (block) => typeOf(block) === "endgame->normalcraft->any",
    );
    expect(
      tiers.map((block) =>
        block.lines.some((line) => line.keyword === "ItemLevel"),
      ),
    ).toEqual([true, true, true, true, false, false, false]);
  });

  it("gives what his layers hide the look of Filtersmith's blocks that hide, in every theme", () => {
    // Read on the text of the base, then of the file each theme writes: a theme leaves the
    // look of what is hidden as NeverSink writes it.
    const texts = [
      text,
      ...THEMES.map((theme) =>
        writeFilter(applyTheme(parseFilter(text), theme)),
      ),
    ];
    for (const written of texts) {
      const lines = written.split("\n");
      for (const tier of ORDINARY.hidelayer) {
        const at = lines.indexOf(`Hide # $type->hidelayer $tier->${tier}`);
        expect(at, tier).toBeGreaterThan(0);
        expect(
          lines
            .slice(at + 1, lines.indexOf("", at))
            .filter((line) => /^\t(Set|Disable)/.test(line)),
        ).toEqual(LOOK);
      }
    }
  });

  it("says once that the game always shows an item, after the ordinary gear of the maps", () => {
    const always = baseLines.flatMap((line, index) =>
      /^#?\tAlwaysShow /.test(line) ? [index] : [],
    );
    expect(always.map((index) => baseLines[index])).toEqual([
      "\tAlwaysShow True",
    ]);
    const tiers = baseLines.findLastIndex((line) =>
      /\$type->endgame->normalcraft->any /.test(line),
    );
    const rares = baseLines.findIndex((line) => /\$type->rr /.test(line));
    expect(always[0]).toBeGreaterThan(tiers);
    expect(always[0]).toBeLessThan(rares);
  });

  describe.each(BUILDS)("with $name", ({ answers }) => {
    const profile = { ...DEFAULT_PROFILE, ...answers };
    const { file, leftOut } = applyRules(themed, profile, darkFantasy);
    const see = seeIn(file);
    const after = samples.map(({ item }) => see(item));

    /** Whether the questionnaire left this item out of the build. */
    const unused = ({ weapon, defence }: Sample): boolean =>
      weapon !== undefined
        ? profile.weapons.length > 0 && !profile.weapons.includes(weapon)
        : defence !== undefined &&
          profile.defences.length > 0 &&
          !profile.defences.includes(defence);

    /** What specs.md says a block that hides may take, whatever NeverSink does of the item. */
    const mayHide = (sample: Sample): boolean => {
      const { item } = sample;
      if (!unused(sample)) return false;
      if (item.sockets > 0 || item.quality > 0 || item.alwaysShow) return false;
      if (item.rarity === "Normal" || item.rarity === "Magic")
        return item.areaLevel >= 17;
      return (
        item.rarity === "Rare" &&
        item.areaLevel >= 65 &&
        item.unidentifiedTier <= 1
      );
    };

    it("leaves no name out, and adds its blocks in the three places", () => {
      expect(leftOut).toEqual([]);
      const own = file.entries.filter(isOwnBlock) as Block[];
      const hiding = own.filter((block) => block.keyword === "Hide");
      const families =
        profile.defences.length > 0 ? 6 - profile.defences.length : 0;
      const weapons = profile.weapons.length > 0 ? 1 : 0;
      expect(hiding).toHaveLength(3 * (weapons + families));
      expect(file.entries.filter((entry) => !isOwnBlock(entry))).toHaveLength(
        themed.entries.length + own.length,
      );
    });

    it("hides the gear the build doesn't use where NeverSink decides of ordinary gear, and nothing else", () => {
      const wrong: string[] = [];
      const takenBlocks = new Set<Block>();
      samples.forEach((sample, index) => {
        const was = before[index];
        const now = after[index];
        const hidden =
          now.block !== undefined &&
          isOwnBlock(now.block) &&
          now.block.keyword === "Hide";
        const expected = mayHide(sample) && isOrdinary(was.block);
        if (hidden && was.block) takenBlocks.add(was.block);
        if (hidden !== expected && wrong.length < 5)
          wrong.push(
            `${hidden ? "hidden" : "not hidden"}, decided by ${tierOf(was.block)}: ${JSON.stringify(sample.item)}`,
          );
      });
      expect(wrong).toEqual([]);
      expect(takenBlocks.size).toBeGreaterThan(0);
      for (const block of takenBlocks) takenTiers.add(tierOf(block));
    });

    it("writes its blocks in front of the first block of each place, and nowhere else", () => {
      // The block of NeverSink that follows each group of blocks that hide, turned on or off;
      // between the two, only the copies of the rares of the build.
      const blocks = file.entries.filter(
        (entry): entry is Block => entry.kind === "block",
      );
      const hides = (block: Block | undefined): boolean =>
        block !== undefined && isOwnBlock(block) && block.keyword === "Hide";
      const next: string[] = [];
      blocks.forEach((block, index) => {
        if (!hides(block) || hides(blocks[index - 1])) return;
        const after = blocks.slice(index).find((later) => !isOwnBlock(later));
        next.push(tierOf(after));
      });
      expect(next).toEqual(FIRST_OF_PLACES);
    });

    it("leaves every other item to the block of NeverSink it had, or to a copy of it", () => {
      const wrong: string[] = [];
      let copies = 0;
      samples.forEach((sample, index) => {
        const was = before[index];
        const now = after[index];
        if (now.block === was.block) {
          // The same block: the same look, whatever Filtersmith added before it.
          if (now.shown !== was.shown || !sameActions(now, was, []))
            wrong.push(`another look: ${JSON.stringify(sample.item)}`);
          return;
        }
        if (now.block === undefined || !isOwnBlock(now.block)) {
          wrong.push(`another block: ${JSON.stringify(sample.item)}`);
          return;
        }
        if (now.block.keyword === "Hide") return;
        // A rare of the build: shown as it was, with its size, its sound, its beam and its
        // icon, and new colours.
        copies += 1;
        if (
          !was.shown ||
          !now.shown ||
          unused(sample) ||
          sample.item.rarity !== "Rare" ||
          !sameActions(now, was, COLOURS) ||
          COLOURS.every(
            (keyword) => now.actions.get(keyword) === was.actions.get(keyword),
          )
        )
          wrong.push(
            `a copy that changes more: ${JSON.stringify(sample.item)}`,
          );
      });
      expect(wrong.slice(0, 5)).toEqual([]);
      // NeverSink's strictest file shows no ordinary rare: nothing to highlight.
      expect(copies > 0).toBe(name !== "6-uber-plus-strict.filter");
    });

    it("hides nothing in act 1, no rare in the campaign, and no rare of an unidentified tier of 2 or more", () => {
      const hidden = samples.filter(
        (_, index) =>
          after[index].block !== undefined &&
          isOwnBlock(after[index].block as Block) &&
          !after[index].shown,
      );
      expect(hidden.length).toBeGreaterThan(1000);
      expect(hidden.filter(({ item }) => item.areaLevel <= 16)).toEqual([]);
      expect(
        hidden.filter(
          ({ item }) => item.rarity === "Rare" && item.areaLevel <= 64,
        ),
      ).toEqual([]);
      expect(
        hidden.filter(
          ({ item }) => item.rarity === "Rare" && item.unidentifiedTier >= 2,
        ),
      ).toEqual([]);
      expect(hidden.filter(({ item }) => item.rarity === "Unique")).toEqual([]);
      expect(
        hidden.filter(({ item }) => item.sockets > 0 || item.quality > 0),
      ).toEqual([]);
    });
  });
});

describe("the lines of a block that hides, in NeverSink's 7 files", () => {
  const files = Object.keys(version.files).map((name) =>
    readFileSync(new URL(`../base/${name}`, import.meta.url), "utf8"),
  );
  const lines = files.flatMap((text) => text.split("\n"));
  /** The rules the game reads in his files: those of the blocks turned on. */
  const on = new Set(lines.filter((line) => line.startsWith("\t")));
  /** The rules of his blocks turned off: comments to the game. */
  const off = new Set(
    lines.filter((line) => line.startsWith("#\t")).map((line) => line.slice(1)),
  );
  /** `AreaLevel >= 17` → `AreaLevel >= N`: a level changes nothing to what the game reads. */
  const shapeOf = (line: string): string =>
    line.replace(/^(\t(?:AreaLevel|UnidentifiedItemTier) [<>]=) \d+$/, "$1 N");
  const shapes = new Set([...on].map(shapeOf));

  /** Every rule a block that hides can hold, but the names of its item classes. */
  const written = new Set(
    hideUnused(parseFilter(files[0]), {
      weaponClasses: weaponClassesOf(WEAPONS),
      armourClasses: ARMOUR_CLASSES,
      defences: DEFENCES,
    })
      .entries.filter(
        (entry): entry is Block => entry.kind === "block" && isOwnBlock(entry),
      )
      .flatMap((block) => block.lines)
      .filter((line) => line.keyword !== "Class")
      .map((line) => `${line.indent}${line.keyword}${line.tail}`),
  );

  /**
   * The two lines the game hasn't read in his files (specs.md, The gear the build doesn't use,
   * hidden): only the test in the game validates them.
   */
  const NOT_READ = ["\tSockets 0", "\tAlwaysShow False"];

  it("holds the conditions and the look the test expects", () => {
    expect([...written].sort()).toEqual(
      [
        ...NOT_READ,
        "\tQuality 0",
        "\tUnidentifiedItemTier <= 1",
        ...["BaseEnergyShield", "BaseEvasion", "BaseArmour"].flatMap(
          (keyword) => [`\t${keyword} 0`, `\t${keyword} > 0`],
        ),
        "\tRarity Normal Magic",
        "\tRarity Rare",
        `\tAreaLevel >= ${FIRST_AREA_HIDDEN}`,
        `\tAreaLevel <= ${FIRST_AREA_OF_MAPS - 1}`,
        `\tAreaLevel >= ${FIRST_AREA_OF_MAPS}`,
        ...LOOK,
      ].sort(),
    );
  });

  it("is read by the game in a block of his turned on, but two", () => {
    const read = [...written].filter((line) => !NOT_READ.includes(line));
    expect(read.filter((line) => !shapes.has(shapeOf(line)))).toEqual([]);
    // A list of exact names of item classes, and a range of areas in two lines of one block.
    expect([...on].some((line) => /^\tClass == "[^"]+" "/.test(line))).toBe(
      true,
    );
    const ranges = parseFilter(files[0]).entries.filter(
      (entry) =>
        entry.kind === "block" &&
        !entry.disabled &&
        ["AreaLevel >=", "AreaLevel <="].every((start) =>
          entry.lines.some((line) =>
            `${line.keyword}${line.tail}`.startsWith(start),
          ),
        ),
    );
    expect(ranges.length).toBeGreaterThan(0);
  });

  it("holds two lines the game hasn't read in his files: `Sockets 0` and `AlwaysShow False`", () => {
    // The day NeverSink turns one of them on, this fails: the documentation and the test in
    // the game (roadmap.md, step 6c) then have one line less to validate.
    expect(NOT_READ.filter((line) => on.has(line))).toEqual([]);
    // `Sockets 0` is his own line, in his blocks that hide by weapon and by family, turned off
    // in the 7 files; turned on, he compares the sockets otherwise.
    expect(off.has("\tSockets 0")).toBe(true);
    expect(
      [...on].filter((line) => line.startsWith("\tSockets ")).sort(),
    ).toEqual(["\tSockets > 0", "\tSockets >= 2", "\tSockets >= 3"]);
    // He never writes `AlwaysShow False`: the official reference gives the two values.
    expect(
      [...on, ...off].filter((line) => line.startsWith("\tAlwaysShow ")),
    ).toEqual(["\tAlwaysShow True"]);
  });
});

describe("the sweeps of the 7 files", () => {
  it("took items from every kind of ordinary block the sample items reach", ({
    skip,
  }) => {
    // Run alone, no sweep has filled the list.
    if (takenTiers.size === 0) skip();
    // Measured on 1.0.1a. Not reached by a sample item, in any file: what Soft shows of the
    // rares and of the gear left, after his tiers of rares and his layers, which take every
    // sample first; the rest of the magic gear of the campaign, turned on only in the files where
    // his blocks by family and by weapon class take it first; and act 1, where nothing is hidden.
    const notReached = [
      "lowstrictnessshowlayer raresendgameany",
      "lowstrictnessshowlayer anyfinal",
      "leveling->magic->remaining rest",
      "leveling->magic->remaining act1",
    ];
    const reached = Object.entries(ORDINARY)
      .flatMap(([type, tiers]) => tiers.map((tier) => `${type} ${tier}`))
      .filter((tier) => !notReached.includes(tier));
    expect([...takenTiers].sort()).toEqual(reached.sort());
  });
});
