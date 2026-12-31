// The preview tells the player what their filter shows and hides, from a small table and a few
// rules written apart from the generator (drops.ts). Here, each of its drops is shown to the real
// filter: NeverSink's file with the theme and the rules of the profile, at every stage and every
// loot level, for builds and answers of every kind. A drop said hidden is hidden there; one shown
// is shown, with the size and the colours the filter writes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generateFilter } from "../generate";
import { basesNamed, readBaseTable, RUNE_WORDS } from "../items/bases";
import data from "../items/exiled-exchange-2/bases.json";
import real from "../items/exiled-exchange-2/preview-bases.json";
import { ITEM_RARITIES, type PastedItem } from "../items/list";
import type { BaseTableData } from "../items/table";
import { parseFilter } from "../parser/parse";
import {
  CURRENCIES,
  CURRENCY_LEVELS,
  type CurrencyLevels,
} from "../profile/currencies";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  ECONOMIES,
  WEAPONS,
  type Economy,
  type Profile,
} from "../profile/profile";
import { lootLevelOf, STAGES, type StageId } from "../profile/stages";
import { WEAPON_CLASSES } from "../rules/gear";
import { ITEM_ICON } from "../rules/items";
import { applyRules } from "../rules/rules";
import {
  baseFileOf,
  LOOT_LEVELS,
  notchesBetween,
  severityFor,
  type LootLevel,
} from "../severity";
import { seeIn, type Item, type Seen } from "../testing/evaluator";
import { applyTheme } from "../themes/apply";
import { colourOf, type Hex, type Theme } from "../themes/theme";
import { DEFAULT_THEME, THEMES } from "../themes/themes";
import {
  BEST_ARMOUR,
  BEST_HELMET,
  BEST_WEAPON,
  ORDINARY_ARMOUR,
  ORDINARY_WEAPONS,
} from "./bases";
import {
  GAME_TEXT,
  GEM_LEVELS,
  currencyDropOf,
  previewOf,
  UNSIZED,
  WAYSTONE_TIERS,
  type Drop,
} from "./drops";
import { GEAR_DRAWN, type RealBase } from "./real-bases";

/** NeverSink's file for each loot level, from Soft to Pinnacle Strict. */
const TEXTS = LOOT_LEVELS.map((level) =>
  readFileSync(
    new URL(`../base/${baseFileOf(severityFor(level))}`, import.meta.url),
    "utf8",
  ),
);

/**
 * A typical area of each stage: act 2 or 3, act 5 or 6, then the area of the waystone drawn (the
 * level 64 and its tier).
 */
const AREAS: Readonly<Record<StageId, number>> = {
  "acts-1-to-3": 30,
  "acts-4-to-6": 55,
  "maps-tier-1-to-5": 68,
  "maps-tier-6-to-10": 72,
  "maps-tier-11-to-14": 76,
  "maps-tier-15-up": 79,
};

const GEAR: Item = {
  class: "",
  baseType: "",
  rarity: "Normal",
  areaLevel: 0,
  itemLevel: 0,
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

/** The item class of each category of Exiled Exchange 2 the preview draws a base of. */
const CLASS_OF_CATEGORY: Readonly<Record<string, string>> = {
  "Body Armour": "Body Armours",
  Bow: "Bows",
  Buckler: "Bucklers",
  Crossbow: "Crossbows",
  Dagger: "Daggers",
  Focus: "Foci",
  Helmet: "Helmets",
  "One Hand Mace": "One Hand Maces",
  "One Hand Sword": "One Hand Swords",
  Quiver: "Quivers",
  Ring: "Rings",
  Sceptre: "Sceptres",
  Shield: "Tower Shields",
  Spear: "Spears",
  Staff: "Staves",
  Talisman: "Talismans",
  TrapTool: "Traps",
  "Two Hand Mace": "Two Hand Maces",
  "Two Hand Sword": "Two Hand Swords",
  Wand: "Wands",
  Warstaff: "Quarterstaves",
};

/** What a base is on the ground, from its line of Exiled Exchange 2, never from bases.ts. */
function pieceOf({ refName, craftable, w, h, armour }: RealBase) {
  const itemClass = CLASS_OF_CATEGORY[craftable.category];
  if (!itemClass) throw new Error(`No class for ${craftable.category}`);
  return {
    baseType: refName,
    class: itemClass,
    width: w,
    height: h,
    armour: armour?.ar?.[0] ?? 0,
    evasion: armour?.ev?.[0] ?? 0,
    energyShield: armour?.es?.[0] ?? 0,
  } satisfies Partial<Item>;
}

/** What each piece of gear of the preview is, by its name. */
const PIECES = new Map(
  (real.bases as readonly RealBase[]).map((base) => [
    base.refName,
    pieceOf(base),
  ]),
);

const CURRENCY: Partial<Item> = {
  class: "Stackable Currency",
  width: 1,
  height: 1,
  stackSize: 1,
};

/** The item on the ground a drop of the preview stands for, at a stage. */
function itemOf({ id, name, note }: Drop, stage: StageId): Item {
  const areaLevel = AREAS[stage];
  const item = { ...GEAR, baseType: name, areaLevel, itemLevel: areaLevel };
  switch (id) {
    case "top-tier":
    case "useful-currency":
    case "shard":
    case "scroll-of-wisdom":
    case "arcanists-etcher":
    case "armourers-scrap":
    case "blacksmiths-whetstone":
    case "glassblowers-bauble":
    case "gemcutters-prism":
      return { ...item, ...CURRENCY };
    case "gem":
      return {
        ...item,
        class: "Uncut Skill Gems",
        baseType: "Uncut Skill Gem",
        width: 1,
        height: 1,
        gemLevel: GEM_LEVELS[stage],
      };
    case "waystone":
      return {
        ...item,
        class: "Waystones",
        width: 1,
        height: 1,
        waystoneTier: WAYSTONE_TIERS[stage]!,
      };
  }
  const piece = PIECES.get(name);
  if (!piece) throw new Error(`Not a piece of the preview: ${name}`);
  const gear = { ...item, ...piece };
  if (note === "rare") return { ...gear, rarity: "Rare" };
  if (note === "magic") return { ...gear, rarity: "Magic" };
  // A magic base: NeverSink may show some normal ones for what they sell, whatever the player
  // says (on in 1.0.1a, off in 1.0.3).
  if (note === "craft") return { ...gear, rarity: "Magic", itemLevel: 82 };
  if (note === "exceptional") return { ...gear, quality: 28 };
  return gear;
}

/** `#f0dfb4` → ` 240 223 180`, as a line of the filter writes it. */
const tailOf = (hex: Hex): string => {
  const { red, green, blue } = colourOf(hex);
  return ` ${red} ${green} ${blue}`;
};

/** What a drop says that the filter doesn't do; nothing when they agree. */
function disagreements(
  drop: Drop,
  item: Item,
  { shown, actions }: Seen,
): string[] {
  if (drop.hidden || !shown)
    return drop.hidden === !shown
      ? []
      : [`is ${shown ? "shown" : "hidden"} by the filter`];
  const wrong: string[] = [];
  const size = Number(actions.get("SetFontSize") ?? UNSIZED);
  if (size !== drop.size) wrong.push(`size ${drop.size}, not ${size}`);
  for (const [keyword, hex] of [
    ["SetTextColor", drop.text],
    ["SetBackgroundColor", drop.background],
    ["SetBorderColor", drop.border],
  ] as const) {
    // A label keeps the text of the game where the filter writes none.
    if (keyword === "SetTextColor" && !actions.has(keyword)) {
      if (hex !== GAME_TEXT[item.rarity as keyof typeof GAME_TEXT])
        wrong.push(`the text ${hex}, not the one of the game`);
      continue;
    }
    // No border is a colour that can't be seen. An alpha NeverSink wrote is kept (themes/apply.ts).
    const wanted = hex === undefined ? " 0 0 0 0" : tailOf(hex);
    const written = actions.get(keyword);
    if (written !== wanted && !written?.startsWith(`${wanted} `))
      wrong.push(`${keyword}${wanted}, not${written}`);
  }
  return wrong;
}

/** The drops of a preview, in the order they are drawn. */
const dropsOf = (profile: Profile): Drop[] => {
  const { items, examples } = previewOf(profile);
  return [...items, ...examples];
};

/** The labels of question 7, one for each of the six currencies. */
const labelsOf = (profile: Profile): Drop[] =>
  CURRENCIES.map((one) => currencyDropOf(one, profile));

/** The shift that gives a stage a loot level, the ones beyond the slider too. */
const shiftTo = (stage: StageId, level: LootLevel): number =>
  notchesBetween(lootLevelOf(stage, 0), level);

type Answers = Omit<Profile, "stage" | "lootShift" | "theme">;

/** The drops of the preview the filters don't agree with, at every stage and loot level. */
function wrongDrops(answers: Partial<Answers>, theme: Theme): string[] {
  return LOOT_LEVELS.flatMap((level, rank) => {
    const profile: Profile = {
      ...DEFAULT_PROFILE,
      ...answers,
      theme: theme.id,
    };
    const see = seeIn(
      applyRules(themed(rank, theme), profile, theme, level).file,
    );
    return STAGES.flatMap(({ id: stage }) => {
      const here = { ...profile, stage, lootShift: shiftTo(stage, level) };
      return [...dropsOf(here), ...labelsOf(here)].flatMap((drop) => {
        const item = itemOf(drop, stage);
        return disagreements(drop, item, see(item)).map(
          (wrong) => `${stage}, ${level}: ${drop.id} (${drop.name}) ${wrong}`,
        );
      });
    });
  });
}

const THEMED = new Map<string, ReturnType<typeof applyTheme>>();
function themed(rank: number, theme: Theme): ReturnType<typeof applyTheme> {
  const key = `${theme.id} ${rank}`;
  const file = THEMED.get(key) ?? applyTheme(parseFilter(TEXTS[rank]!), theme);
  THEMED.set(key, file);
  return file;
}

const BUILDS: readonly Pick<Profile, "weapons" | "defences">[] = [
  { weapons: [], defences: [] },
  ...WEAPONS.map((weapon) => ({ weapons: [weapon], defences: [] })),
  ...DEFENCES.map((defence) => ({ weapons: [], defences: [defence] })),
  { weapons: ["bow", "quiver"], defences: ["evasion"] },
  { weapons: ["wand", "staff", "focus"], defences: ["energy-shield"] },
  // Every ordinary weapon ticked, then everything: the ordinary piece is an armour, then any.
  {
    weapons: WEAPONS.filter((one) =>
      ORDINARY_WEAPONS.some(([weapon]) => weapon === one),
    ),
    defences: ["armour", "evasion"],
  },
  { weapons: WEAPONS, defences: DEFENCES },
];

const TABLE = readBaseTable(data as unknown as BaseTableData);

const nameOf = ({ weapons, defences }: (typeof BUILDS)[number]): string =>
  [...weapons, ...defences].join(", ") || "no build";

describe("the bases of the preview", () => {
  const classOf = (name: string) => PIECES.get(name)?.class;
  const familyOf = (name: string): string => {
    const { armour, evasion, energyShield } = PIECES.get(name)!;
    return [
      ...(armour > 0 ? ["armour"] : []),
      ...(evasion > 0 ? ["evasion"] : []),
      ...(energyShield > 0 ? ["energy-shield"] : []),
    ].join("-");
  };

  it("are all in the file of the real ones, at the commit of the table", () => {
    expect([...PIECES.keys()]).toEqual(GEAR_DRAWN);
    expect(real.source.commit).toBe(data.source.commit);
  });

  it("are each of the weapon they stand for", () => {
    for (const [weapon, name] of [
      ...WEAPONS.map((one) => [one, BEST_WEAPON[one]] as const),
      ...ORDINARY_WEAPONS,
    ])
      expect(WEAPON_CLASSES[weapon], name).toContain(classOf(name));
  });

  it("are each of the piece and the family they stand for", () => {
    for (const defence of DEFENCES)
      for (const [names, itemClass] of [
        [BEST_ARMOUR, "Body Armours"],
        [ORDINARY_ARMOUR, "Body Armours"],
        [BEST_HELMET, "Helmets"],
      ] as const) {
        const name = names[defence];
        expect(classOf(name), name).toBe(itemClass);
        expect(familyOf(name), name).toBe(defence);
      }
  });
});

describe("the preview and the filter agree", () => {
  for (const economy of ECONOMIES)
    it.each(BUILDS.map((build) => [nameOf(build), build] as const))(
      `in ${economy}: %s`,
      (_, build) => {
        expect(wrongDrops({ ...build, economy }, DEFAULT_THEME)).toEqual([]);
      },
    );

  // Every build in one test: more than the 5 seconds of a test on a slow machine.
  it.each(ECONOMIES)("without craft, in %s", { timeout: 20_000 }, (economy) => {
    for (const build of BUILDS)
      expect(
        wrongDrops({ ...build, economy, craft: false }, DEFAULT_THEME),
      ).toEqual([]);
  });

  it("on an answer the questionnaire doesn't have, which hides nothing", () => {
    const solo = "solo" as Economy;
    const unsaid = undefined as unknown as boolean;
    expect(wrongDrops({ economy: solo, craft: false }, DEFAULT_THEME)).toEqual(
      [],
    );
    expect(wrongDrops({ craft: unsaid }, DEFAULT_THEME)).toEqual([]);
  });

  it.each(THEMES.map((theme) => [theme.id, theme] as const))(
    "on the colours of %s",
    (_, theme) => {
      const build = { weapons: ["bow"], defences: ["evasion"] } as const;
      expect(wrongDrops(build, theme)).toEqual([]);
      // The labels of question 7 too, at each level.
      for (const level of CURRENCY_LEVELS) {
        const currencies: CurrencyLevels = Object.fromEntries(
          CURRENCIES.map((one) => [one, level]),
        );
        expect(wrongDrops({ currencies }, theme), level).toEqual([]);
      }
    },
  );
});

describe("the drops of the preview", () => {
  const idsOf = (profile: Partial<Profile>): string[] =>
    dropsOf({ ...DEFAULT_PROFILE, ...profile }).map(({ id }) => id);
  const dropOf = (id: string, profile: Partial<Profile>): Drop | undefined =>
    dropsOf({ ...DEFAULT_PROFILE, ...profile }).find((drop) => drop.id === id);

  it("follow the build: its first weapon, its first family, and gear it leaves", () => {
    expect(idsOf({})).not.toContain("build-weapon");
    expect(idsOf({})).not.toContain("build-armour");
    const build = {
      weapons: ["dagger", "focus"],
      defences: ["evasion", "armour-evasion"],
    } as const;
    expect(dropOf("build-weapon", build)?.name).toBe(BEST_WEAPON.dagger);
    expect(dropOf("build-armour", build)?.name).toBe(BEST_ARMOUR.evasion);
    expect(dropOf("exceptional", build)?.name).toBe(BEST_HELMET.evasion);
    expect(dropOf("ordinary", build)).toMatchObject({
      name: "Lumen Mace",
      hidden: true,
    });
    expect(dropOf("ordinary", { defences: ["armour"] })?.name).toBe(
      ORDINARY_ARMOUR.evasion,
    );
  });

  it("always show an exceptional base, whatever the answers", () => {
    for (const { id: stage } of STAGES)
      for (const level of LOOT_LEVELS)
        expect(
          dropOf("exceptional", {
            stage,
            lootShift: shiftTo(stage, level),
            craft: false,
            weapons: ["wand"],
          })?.hidden,
        ).toBe(false);
  });

  it("hold a waystone in the maps alone, a base to craft on in the last ones alone", () => {
    const stagesWith = (drop: string) =>
      STAGES.map(({ id }) => id).filter((stage) =>
        idsOf({ stage }).includes(drop),
      );
    expect(stagesWith("waystone")).toEqual(
      STAGES.filter(({ place }) => place === "maps").map(({ id }) => id),
    );
    expect(stagesWith("craft")).toEqual(["maps-tier-15-up"]);
  });

  // Written a second time here, from the mock-up: no answer moves a drop.
  it("are drawn in the order of the mock-up", () => {
    expect(
      idsOf({
        stage: "maps-tier-15-up",
        weapons: ["bow"],
        defences: ["evasion"],
      }),
    ).toEqual([
      "top-tier",
      "exceptional",
      "useful-currency",
      "build-weapon",
      "build-armour",
      "waystone",
      "gem",
      "ring",
      "craft",
      "shard",
      "ordinary",
      "scroll-of-wisdom",
    ]);
  });

  it("each have an id of their own", () => {
    const ids = idsOf({
      stage: "maps-tier-15-up",
      weapons: ["bow"],
      defences: ["evasion"],
      items: [
        { bases: ["Chaos Orb"], rarity: "currency" },
        { bases: ["Gothic Quarterstaff"], rarity: "rare" },
      ],
    });
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("the items of the player", () => {
  const item = (rarity: PastedItem["rarity"], ...bases: string[]) => ({
    bases,
    rarity,
  });
  const previewWith = (items: PastedItem[], profile: Partial<Profile> = {}) =>
    previewOf({ ...DEFAULT_PROFILE, ...profile, items });

  it("come first, the last two pasted, then the count of the others", () => {
    const { items, moreItems, examples } = previewWith([
      item("rare", "Gothic Quarterstaff"),
      item("unique", "Gothic Quarterstaff"),
      item("rare", "Chain Vestments", "Mail Vestments"),
      item("currency", "Omen of Chance"),
    ]);
    expect(items.map(({ name }) => name)).toEqual([
      "Omen of Chance",
      "Chain Vestments / Mail Vestments",
    ]);
    expect(examples).toHaveLength(previewWith([]).examples.length - 2);
    expect(moreItems).toBe(2);
    expect(previewWith([]).moreItems).toBe(0);
    expect(previewWith([item("currency", "Omen of Chance")]).moreItems).toBe(0);
  });

  it("take the place of the two orbs, the preview keeping its height", () => {
    const answers = { stage: "maps-tier-15-up", weapons: ["bow"] } as const;
    const ids = (...items: PastedItem[]) =>
      previewWith(items, answers).examples.map(({ id }) => id);
    const all = ids();
    const without = (...gone: string[]) =>
      all.filter((id) => !gone.includes(id));
    const omen = item("currency", "Omen of Chance");
    const staff = item("rare", "Gothic Quarterstaff");
    expect(ids(omen)).toEqual(without("useful-currency"));
    const both = without("useful-currency", "top-tier");
    expect(ids(omen, staff)).toEqual(both);
    expect(ids(omen, staff, item("rare", "Gemini Crossbow"))).toEqual(both);

    // An item that is an example has its place already.
    const bow = item("rare", BEST_WEAPON.bow);
    expect(ids(bow)).toEqual(without("build-weapon"));
    expect(ids(bow, omen)).toEqual(without("build-weapon", "useful-currency"));
    // Also when the item is counted, not drawn.
    expect(ids(bow, omen, staff)).toEqual(
      without("build-weapon", "useful-currency"),
    );
    const [divine, exalted] = ["Divine Orb", "Exalted Orb"].map((name) =>
      item("currency", name),
    );
    expect(ids(divine!)).toEqual(without("top-tier"));
    expect(ids(exalted!)).toEqual(without("useful-currency"));
    expect(ids(exalted!, omen)).toEqual(both);
    expect(ids(divine!, exalted!)).toEqual(both);
  });

  it("have the look the filter gives them, at every loot level", () => {
    const items = [
      item("currency", "Regal Shard"),
      item("rare", "Cavalry Bow"),
    ];
    for (const theme of THEMES)
      for (const [rank, level] of LOOT_LEVELS.entries()) {
        const profile: Profile = {
          ...DEFAULT_PROFILE,
          stage: "maps-tier-15-up",
          lootShift: shiftTo("maps-tier-15-up", level),
          theme: theme.id,
          weapons: ["wand"],
          items,
        };
        const { text } = generateFilter({
          base: TEXTS[rank]!,
          level,
          profile,
          date: new Date(2026, 11, 23, 12),
          table: TABLE,
        });
        const see = seeIn(parseFilter(text));
        const [bow, shard] = previewOf(profile).items;
        const ground = { ...GEAR, areaLevel: 79, itemLevel: 79 };
        const bowOnGround: Item = {
          ...ground,
          class: "Bows",
          baseType: bow!.name,
          rarity: "Rare",
        };
        const shardOnGround = { ...ground, ...CURRENCY, baseType: shard!.name };
        expect(disagreements(bow!, bowOnGround, see(bowOnGround))).toEqual([]);
        expect(
          disagreements(shard!, shardOnGround, see(shardOnGround)),
        ).toEqual([]);
      }
  });

  /**
   * What the preview keeps or takes off with an item, that the generated filter doesn't agree
   * with, at every stage: an example kept is drawn as the filter draws it; one taken off is an
   * item the block of the player's takes, by its icon, which no other block writes. Where it takes
   * none, the Exalted Orb leaves its place to the item.
   */
  const LEVEL = "uber-strict";
  const DATE = new Date(2026, 11, 23, 12);
  function wrongWith(pasted: PastedItem, answers: Partial<Answers>): string[] {
    const profile = { ...DEFAULT_PROFILE, ...answers, items: [pasted] };
    const { text, itemsLeftOut } = generateFilter({
      base: TEXTS[LOOT_LEVELS.indexOf(LEVEL)]!,
      level: LEVEL,
      profile,
      date: DATE,
      table: TABLE,
    });
    expect(itemsLeftOut).toEqual([]);
    const see = seeIn(parseFilter(text));
    return STAGES.flatMap(({ id: stage }) => {
      const here = { ...profile, stage, lootShift: shiftTo(stage, LEVEL) };
      const kept = previewOf(here).examples;
      const drops = previewOf({ ...here, items: [] }).examples;
      const isTaken = (drop: Drop) =>
        see(itemOf(drop, stage))
          .actions.get("MinimapIcon")
          ?.includes(ITEM_ICON.shape) ?? false;
      const takesNone = !drops.some(isTaken);
      return drops.flatMap((drop) => {
        const ground = itemOf(drop, stage);
        const seen = see(ground);
        const isOff =
          isTaken(drop) || (takesNone && drop.id === "useful-currency");
        const isKept = kept.some(({ id }) => id === drop.id);
        const wrong =
          isKept === isOff
            ? [isKept ? "is taken by the filter" : "isn't taken by the filter"]
            : isKept
              ? disagreements(drop, ground, seen)
              : [];
        return wrong.map(
          (one) =>
            `${pasted.rarity} ${pasted.bases.join(" / ")}, ${stage}: ${drop.id} (${drop.name}) ${one}`,
        );
      });
    });
  }

  it.each([
    ["trade", { weapons: ["bow"], defences: ["evasion"] }],
    // The ordinary piece is an armour, which a runeforged one names too.
    ["ssf", { weapons: [], defences: ["armour", "energy-shield"] }],
  ] as const)(
    "take the examples the filter does, in %s",
    // Two to four seconds alone: over the five of Vitest when the machine is busy.
    { timeout: 20_000 },
    (economy, build) => {
      const answers = { ...build, economy };
      const names = new Set(
        STAGES.flatMap(({ id: stage }) =>
          previewOf({ ...DEFAULT_PROFILE, ...answers, stage })
            .examples.map(({ name }) => name)
            .filter(
              (name) => basesNamed(TABLE, "en", name)[0]?.kind === "accepted",
            ),
        ),
      );
      const runeforged = [...names].flatMap((name) =>
        RUNE_WORDS.map((word) => word + name).filter(
          (one) => basesNamed(TABLE, "en", one).length > 0,
        ),
      );
      expect(runeforged.length).toBeGreaterThan(0);
      const pasted = [
        ...[...names, ...runeforged].map((name) => [name]),
        ...[...names].map((name) => ["Chain Vestments", name.toUpperCase()]),
      ];
      expect(
        pasted.flatMap((bases) =>
          ITEM_RARITIES.flatMap((rarity) =>
            wrongWith({ bases, rarity }, answers),
          ),
        ),
      ).toEqual([]);
    },
  );

  it("are read in the table under the names of the examples", () => {
    // The page has no table: a runeforged base takes the example the table would name.
    for (const name of GEAR_DRAWN)
      expect(basesNamed(TABLE, "en", name)).toEqual([
        { english: name, kind: "accepted" },
      ]);
  });

  it("take the place of the example they are, which a level may hide", () => {
    const strict = { stage: "maps-tier-15-up", weapons: ["bow"] } as const;
    const ids = (items: PastedItem[]) =>
      previewWith(items, strict).examples.map(({ id }) => id);
    expect(ids([])).toContain("shard");
    expect(ids([item("currency", "regal shard")])).not.toContain("shard");
    expect(ids([item("rare", BEST_WEAPON.bow)])).not.toContain("build-weapon");
    // The same base of another rarity is another drop.
    expect(ids([item("rare", BEST_WEAPON.bow)])).toContain("craft");
    expect(ids([item("normal-magic", BEST_WEAPON.bow)])).not.toContain("craft");
    expect(ids([item("unique", BEST_WEAPON.bow)])).toContain("build-weapon");
    // Also when it is counted, not drawn.
    expect(
      ids([
        item("currency", "Regal Shard"),
        item("currency", "Omen of Chance"),
        item("currency", "Chaos Orb"),
      ]),
    ).not.toContain("shard");
  });
});
