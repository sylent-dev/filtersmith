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
import { applyTheme } from "../themes/apply";
import { darkFantasy } from "../themes/dark-fantasy";
import { ARMOUR_CLASSES, WEAPON_CLASSES } from "./gear";
import {
  FIRST_AREA_HIDDEN,
  FIRST_AREA_OF_MAPS,
  hideUnused,
  type UnusedGear,
} from "./hide";
import { isOwnBlock } from "./highlight";
import { applyRules } from "./rules";

const NO_GEAR: UnusedGear = {
  weaponClasses: [],
  armourClasses: [],
  defences: [],
};
const WANDS: UnusedGear = { ...NO_GEAR, weaponClasses: ["Wands", "Staves"] };

/** The lines of the filter a text gives with the gear a build leaves hidden. */
function hide(lines: readonly string[], gear: UnusedGear): string[] {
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
  { identified: true, explicitMods: ["Merciless", "Hellion's", "Runic"] },
  { dropLevel: 5, width: 1, height: 1 },
];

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
 * more. About 80,000 items.
 */
function samplesOf(file: FilterFile): Sample[] {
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
    ...[2, 16, 17, 32, 33, 64].map(
      (area) => [area, area, campaignBases] as const,
    ),
    [64, 66, mapBases],
    [65, 65, mapBases],
    [70, 75, mapBases],
    [78, 79, mapBases],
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
              },
            });
  return samples;
}

/**
 * The categories (`$type`) of NeverSink's blocks that decide of the ordinary gear, the ones
 * Filtersmith's blocks that hide take over from: an item of the gear the build doesn't use that
 * one of them decides of is hidden, and any other item is left to NeverSink. A category an
 * update of the base places after the ordinary gear fails the test until it is sorted here.
 */
const ORDINARY = [
  // The tiers of normal and magic gear of the maps (not those that ask for an item level).
  "endgame->normalcraft->any",
  // The normal and magic gear of the campaign, by family and by weapon class, then the rest.
  "leveling->normalmagic->armours",
  "leveling->normalmagic->weapons",
  "leveling->magic->remaining",
  // The tiers of rares of the maps.
  "rr",
  // What Soft alone shows of the gear left, and what the six others hide of it.
  "lowstrictnessshowlayer",
  "hidelayer",
];

const typeOf = (block: Block | undefined): string =>
  block ? (readMarkers(block.tail).type?.join("->") ?? block.tail) : "none";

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
    // The maps: the exotic bases, the items with many sockets or a high quality, the craft
    // bases of a high level and the rares of a high unidentified tier come before.
    for (const before of [
      /\$type->exoticbases /,
      /\$type->exotic->exceptional /,
      /\$type->endgame->normalcraft->economy /,
      /\$type->endgame->normalcraft->extra /,
      /\$type->endgame->normalcraft->any \$tier->\w*ideallevel /,
      /\$type->ut->rare /,
    ]) {
      expect(first(before), String(before)).toBeGreaterThan(0);
      expect(last(before), String(before)).toBeLessThan(tiers);
    }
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

  it("writes in his own blocks the conditions and the look Filtersmith's blocks that hide borrow", () => {
    const block = (header: RegExp): string[] => {
      const at = baseLines.findIndex((line) => header.test(line));
      expect(at, String(header)).toBeGreaterThan(0);
      const end = baseLines.indexOf("", at);
      return baseLines.slice(at + 1, end).map((line) => line.replace(/^#/, ""));
    };
    // His blocks that hide by weapon, turned off in the 7 files.
    expect(
      block(
        /\$type->endgame->conditionalhiders->rare \$tier->hideweaponsbytype /,
      ),
    ).toEqual(
      expect.arrayContaining([
        "\tSockets 0",
        "\tQuality 0",
        "\tUnidentifiedItemTier <= 4",
        "\tAreaLevel >= 65",
      ]),
    );
    // A range of areas, in two lines of the same keyword.
    expect(block(/\$type->leveling->magic->remaining \$tier->rest /)).toEqual(
      expect.arrayContaining(["\tAreaLevel >= 24", "\tAreaLevel <= 64"]),
    );
    // The look of what his layers hide.
    for (const tier of ["normalmagicendgame", "raresendgame", "final"])
      expect(
        block(
          new RegExp(`^Hide # \\$type->hidelayer \\$tier->${tier}$`),
        ).filter((line) => /^\t(Set|Disable)/.test(line)),
      ).toEqual(LOOK);
    // The only item he says the game always shows comes after the ordinary gear of the maps.
    expect(baseLines.filter((line) => /^#?\tAlwaysShow /.test(line))).toEqual([
      "\tAlwaysShow True",
    ]);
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
      const taken = new Set<string>();
      samples.forEach((sample, index) => {
        const was = before[index];
        const now = after[index];
        const hidden =
          now.block !== undefined &&
          isOwnBlock(now.block) &&
          now.block.keyword === "Hide";
        const expected =
          mayHide(sample) &&
          ORDINARY.includes(typeOf(was.block)) &&
          !was.block?.lines.some(
            (line) =>
              line.keyword === "ItemLevel" && typeOf(was.block) === ORDINARY[0],
          );
        if (hidden) taken.add(typeOf(was.block));
        if (hidden !== expected && wrong.length < 5)
          wrong.push(
            `${hidden ? "hidden" : "not hidden"}, decided by ${typeOf(was.block)}: ${JSON.stringify(sample.item)}`,
          );
      });
      expect(wrong).toEqual([]);
      expect([...taken].filter((type) => !ORDINARY.includes(type))).toEqual([]);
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
