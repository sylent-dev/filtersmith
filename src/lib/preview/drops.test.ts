// The preview tells the player what their filter shows and hides, from a small table and a few
// rules written apart from the generator (drops.ts). Here, each of its drops is shown to the real
// filter: NeverSink's file with the theme and the rules of the profile, at every stage and every
// loot level, for builds and answers of every kind. A drop said hidden is hidden there; one shown
// is shown, with the size and the colours the filter writes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { generateFilter } from "../generate";
import { readBaseTable } from "../items/bases";
import data from "../items/exiled-exchange-2/bases.json";
import type { PastedItem } from "../items/pasted";
import type { BaseTableData } from "../items/table";
import { parseFilter } from "../parser/parse";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  ECONOMIES,
  SCROLLS,
  WEAPONS,
  type Defence,
  type Profile,
} from "../profile/profile";
import { SEVERITIES } from "../profile/severity";
import { shiftTo, STAGES, type StageId } from "../profile/stages";
import { WEAPON_CLASSES } from "../rules/gear";
import { applyRules } from "../rules/rules";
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
  previewOf,
  UNSIZED,
  WAYSTONE_TIERS,
  type Drop,
} from "./drops";

/** NeverSink's files, from Soft to Uber Plus Strict. */
const TEXTS = Object.keys(version.files).map((name) =>
  readFileSync(new URL(`../base/${name}`, import.meta.url), "utf8"),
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

/** The level of the uncut gem NeverSink singles out in the area of each stage. */
const GEM_LEVELS: Readonly<Record<StageId, number>> = {
  "acts-1-to-3": 6,
  "acts-4-to-6": 12,
  "maps-tier-1-to-5": 15,
  "maps-tier-6-to-10": 16,
  "maps-tier-11-to-14": 17,
  "maps-tier-15-up": 18,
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

/** What a family of armour has over 0. */
const defencesOf = (defence: Defence): Partial<Item> => ({
  armour: defence.includes("armour") ? 100 : 0,
  evasion: defence.includes("evasion") ? 100 : 0,
  energyShield: defence.includes("energy-shield") ? 100 : 0,
});

/** What each piece of gear of the preview is, by its name. */
const PIECES = new Map<string, Partial<Item>>([
  ...WEAPONS.map(
    (weapon) =>
      [BEST_WEAPON[weapon], { class: WEAPON_CLASSES[weapon][0] }] as const,
  ),
  ...ORDINARY_WEAPONS.map(
    ([weapon, name]) => [name, { class: WEAPON_CLASSES[weapon][0] }] as const,
  ),
  ...DEFENCES.flatMap((defence) => [
    [
      BEST_ARMOUR[defence],
      { class: "Body Armours", ...defencesOf(defence) },
    ] as const,
    [
      ORDINARY_ARMOUR[defence],
      { class: "Body Armours", ...defencesOf(defence) },
    ] as const,
    [
      BEST_HELMET[defence],
      { class: "Helmets", height: 2, ...defencesOf(defence) },
    ] as const,
  ]),
  ["Ruby Ring", { class: "Rings", width: 1, height: 1 }],
]);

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
    case "major-currency":
    case "useful-currency":
    case "shard":
    case "scroll":
      return { ...item, ...CURRENCY };
    case "gem":
      return {
        ...item,
        class: "Uncut Skill Gems",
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
  // A magic base: NeverSink shows some normal ones for what they sell, whatever the player says.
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
const dropsOf = (profile: Profile, theme: Theme): Drop[] => {
  const { items, examples } = previewOf(profile, theme);
  return [...items, ...examples];
};

type Answers = Omit<Profile, "stage" | "lootShift" | "theme">;

/** The drops of the preview the filters don't agree with, at every stage and loot level. */
function wrongDrops(answers: Partial<Answers>, theme: Theme): string[] {
  return SEVERITIES.flatMap((level, rank) => {
    const profile: Profile = {
      ...DEFAULT_PROFILE,
      ...answers,
      theme: theme.id,
    };
    const see = seeIn(applyRules(themed(rank, theme), profile, theme).file);
    return STAGES.flatMap(({ id: stage }) =>
      dropsOf(
        { ...profile, stage, lootShift: shiftTo(stage, level) },
        theme,
      ).flatMap((drop) => {
        const item = itemOf(drop, stage);
        return disagreements(drop, item, see(item)).map(
          (wrong) => `${stage}, ${level}: ${drop.id} (${drop.name}) ${wrong}`,
        );
      }),
    );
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

const nameOf = ({ weapons, defences }: (typeof BUILDS)[number]): string =>
  [...weapons, ...defences].join(", ") || "no build";

describe("the preview and the filter agree", () => {
  for (const economy of ECONOMIES)
    it.each(BUILDS.map((build) => [nameOf(build), build] as const))(
      `in ${economy}: %s`,
      (_, build) => {
        expect(wrongDrops({ ...build, economy }, DEFAULT_THEME)).toEqual([]);
      },
    );

  it.each(ECONOMIES)("without craft, in %s", (economy) => {
    for (const build of [BUILDS[0]!, BUILDS[1]!, ...BUILDS.slice(-4)])
      expect(
        wrongDrops({ ...build, economy, craft: false }, DEFAULT_THEME),
      ).toEqual([]);
  });

  it.each(SCROLLS)("on the scrolls: %s", (scrolls) => {
    expect(wrongDrops({ scrolls }, DEFAULT_THEME)).toEqual([]);
  });

  it.each(THEMES.map((theme) => [theme.id, theme] as const))(
    "on the colours of %s",
    (_, theme) => {
      const build = { weapons: ["bow"], defences: ["evasion"] } as const;
      expect(wrongDrops(build, theme)).toEqual([]);
    },
  );
});

describe("the drops of the preview", () => {
  const idsOf = (profile: Partial<Profile>): string[] =>
    dropsOf({ ...DEFAULT_PROFILE, ...profile }, DEFAULT_THEME).map(
      ({ id }) => id,
    );
  const dropOf = (id: string, profile: Partial<Profile>): Drop | undefined =>
    dropsOf({ ...DEFAULT_PROFILE, ...profile }, DEFAULT_THEME).find(
      (drop) => drop.id === id,
    );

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
      for (const level of SEVERITIES)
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
    previewOf({ ...DEFAULT_PROFILE, ...profile, items }, DEFAULT_THEME);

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
    expect(examples).toEqual(previewWith([]).examples);
    expect(moreItems).toBe(2);
    expect(previewWith([]).moreItems).toBe(0);
    expect(previewWith([item("currency", "Omen of Chance")]).moreItems).toBe(0);
  });

  it("have the look the filter gives them, at every loot level", () => {
    const table = readBaseTable(data as unknown as BaseTableData);
    const items = [
      item("currency", "Regal Shard"),
      item("rare", "Cavalry Bow"),
    ];
    for (const theme of THEMES)
      for (const [rank, level] of SEVERITIES.entries()) {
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
          theme,
          profile,
          date: new Date(2026, 11, 23, 12),
          table,
        });
        const see = seeIn(parseFilter(text));
        const [bow, shard] = previewOf(profile, theme).items;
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

  it("take the place of the example they are, which a level may hide", () => {
    const strict = { stage: "maps-tier-15-up", weapons: ["bow"] } as const;
    const ids = (items: PastedItem[]) =>
      previewWith(items, strict).examples.map(({ id }) => id);
    expect(ids([])).toContain("shard");
    expect(ids([item("currency", "regal shard")])).not.toContain("shard");
    expect(ids([item("rare", "Gemini Bow")])).not.toContain("build-weapon");
    // The same base of another rarity is another drop.
    expect(ids([item("rare", "Gemini Bow")])).toContain("craft");
    expect(ids([item("normal-magic", "Gemini Bow")])).not.toContain("craft");
    expect(ids([item("unique", "Gemini Bow")])).toContain("build-weapon");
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
