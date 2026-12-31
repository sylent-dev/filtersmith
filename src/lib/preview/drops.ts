// The live preview (specs.md, The preview): a few example drops, as the filter of the stage where
// the player plays shows or hides them, with their colours and their size.
//
// The filter itself isn't read here: NeverSink's file weighs 30 KB compressed for each loot level,
// and the preview is there before any of them is loaded. What each level does of the examples is a
// small table instead (`REACH`), and what the answers change is written once more (`previewOf`).
// Neither is trusted: drops.test.ts writes the filter of every stage at every level, for builds
// and answers of every kind, and compares each drop with what that filter does of it.
import { keyOf, RUNE_WORDS } from "../items/bases";
import type { PastedItem } from "../items/list";
import { inEnglish, type NamesOf } from "../items/names";
import {
  DEFENCES,
  showsCraftBases,
  showsEveryBuildRare,
  themeOf,
  WEAPONS,
  type Defence,
  type Profile,
} from "../profile/profile";
import { CURRENCY_BASES, levelOf, type Currency } from "../profile/currencies";
import { lootLevelOf, STAGES, type StageId } from "../profile/stages";
import { LEVEL_SIZES } from "../rules/currencies";
import { ITEM_SIZE, RARITY_CONDITION } from "../rules/items";
import { notchesBetween, type LootLevel } from "../severity";
import type { Row } from "../themes/rows";
import type { GearRarity, Hex } from "../themes/theme";
import {
  BEST_ARMOUR,
  BEST_HELMET,
  BEST_WEAPON,
  MAGIC_RING,
  ORDINARY_ARMOUR,
  ORDINARY_WEAPONS,
  SHARD,
  TOP_TIER_CURRENCY,
  USEFUL_CURRENCY,
} from "./bases";

/** What is said beside the name of a drop: whose it is, or what it is. */
export type DropNote =
  "yours" | "rare" | "exceptional" | "magic" | "craft" | "normal";

/** The examples, whatever the base each one is drawn with. */
export type ExampleId =
  | "top-tier"
  | "exceptional"
  | "useful-currency"
  | "build-weapon"
  | "build-armour"
  | "waystone"
  | "gem"
  | "ring"
  | "craft"
  | "ordinary"
  | "shard"
  | "scroll-of-wisdom";

/** A drop of the preview, ready to be drawn. */
export interface Drop {
  /** One of `ExampleId`, or `item-0` for the items of the player: each one once. */
  readonly id: string;
  /** Its base type, in the language of the page. */
  readonly name: string;
  readonly note?: DropNote;
  readonly text: Hex;
  readonly background: Hex;
  /** None: a label without a border. */
  readonly border?: Hex;
  /** The size the filter writes, the one it has where it is shown for a hidden drop. */
  readonly size: number;
  readonly hidden: boolean;
}

export interface Preview {
  /** The items of the player, the last pasted first. */
  readonly items: readonly Drop[];
  /** How many more of them there are, which the preview has no room for. */
  readonly moreItems: number;
  /** The examples, the most valuable first. */
  readonly examples: readonly Drop[];
}

/** The items of the player the preview draws: more would push the button off the screen. */
const ITEMS_DRAWN = 2;

/**
 * The examples whose place the items of the player take, in this order, so that the preview keeps
 * its height: no answer hides or shows them.
 */
const GIVING_WAY: readonly ExampleId[] = ["useful-currency", "top-tier"];

/**
 * The size of a label whose block writes none (NeverSink's ordinary gear): the one of the mock-up,
 * since the reference of the game doesn't say which it takes.
 */
export const UNSIZED = 30;

/**
 * The text of a normal and of a magic item in the game, which a label keeps where its block writes
 * none: a block of several rarities (specs.md, What the theme writes).
 */
export const GAME_TEXT = {
  Normal: "#c8c8c8",
  Magic: "#8888ff",
} as const satisfies Partial<Record<GearRarity, Hex>>;

/** What the loot levels do of a drop at a stage: its size, and the first level that hides it. */
type Reach = readonly [size: number, hiddenFrom: LootLevel | "never"];

/**
 * The same drop at the six stages, in their order: where NeverSink's file follows the level of
 * the area, each stage is read in a typical one (drops.test.ts, `AREAS`).
 */
type Reaches = readonly [Reach, Reach, Reach, Reach, Reach, Reach];

/** The same reach at every stage. */
const everywhere = (...reach: Reach): Reaches => [
  reach,
  reach,
  reach,
  reach,
  reach,
  reach,
];

const REACH = {
  "top-tier": everywhere(45, "never"),
  exceptional: everywhere(40, "never"),
  "useful-currency": everywhere(40, "never"),
  // The rares of NeverSink's best tier, drawn as those of the build.
  build: everywhere(36, "uber-strict"),
  // The waystone of the stage: none is drawn in the campaign (`WAYSTONE_TIERS`).
  waystone: [
    [36, "uber-strict"],
    [36, "uber-strict"],
    [36, "uber-strict"],
    [36, "uber-strict"],
    [36, "uber-strict"],
    [40, "never"],
  ],
  gem: everywhere(40, "uber-plus-strict"),
  ring: [
    [40, "uber-strict"],
    [40, "uber-strict"],
    [36, "uber-strict"],
    [36, "uber-strict"],
    [36, "uber-strict"],
    [36, "uber-strict"],
  ],
  ordinary: [
    [UNSIZED, "very-strict"],
    [UNSIZED, "very-strict"],
    [26, "regular"],
    [26, "regular"],
    [26, "regular"],
    [26, "regular"],
  ],
  shard: everywhere(32, "semi-strict"),
} satisfies Record<string, Reaches>;

/**
 * A base worth crafting on is one of item level 82, which only the last maps drop. NeverSink shows
 * a magic one as the rest of the gear: what the answer to the craft changes is that it is there.
 */
const CRAFT: Reach = [UNSIZED, "uber-plus-strict"];
const CRAFT_STAGE: StageId = "maps-tier-15-up";

/** The size of a rare of the build that SSF shows where the level hides its tier (rules/ssf.ts). */
const SSF_RARE_SIZE = 30;

/** The tier of the waystone drawn at each stage of the maps. */
export const WAYSTONE_TIERS: Readonly<Partial<Record<StageId, number>>> = {
  "maps-tier-1-to-5": 4,
  "maps-tier-6-to-10": 8,
  "maps-tier-11-to-14": 12,
  "maps-tier-15-up": 15,
};

/**
 * The level of the uncut gem drawn at each stage, the one NeverSink singles out in its area. The
 * preview says it: he shows the gems of level 19 and 20 where he hides this one.
 */
export const GEM_LEVELS: Readonly<Record<StageId, number>> = {
  "acts-1-to-3": 6,
  "acts-4-to-6": 12,
  "maps-tier-1-to-5": 15,
  "maps-tier-6-to-10": 16,
  "maps-tier-11-to-14": 17,
  "maps-tier-15-up": 18,
};

/** The bases of a waystone and of an uncut skill gem, which the game names by their tier or level. */
export const waystoneOf = (tier: number) => `Waystone (Tier ${tier})`;
export const gemOf = (level: number) => `Uncut Skill Gem (Level ${level})`;

/** The one of the six currencies of question 7 that the preview draws. */
const SCROLL = "scroll-of-wisdom" satisfies Currency;

/**
 * A currency of question 7 as the filter of the stage draws it, at its level: its line in the
 * question, and the scroll of the preview. Hidden, it shows nowhere: it is drawn at the size of
 * discreet, the smallest that shows.
 */
export function currencyDropOf<One extends Currency>(
  currency: One,
  profile: Profile,
  namesOf: NamesOf = inEnglish,
): Drop & { readonly id: One } {
  const { rows } = themeOf(profile);
  const lootLevel = lootLevelOf(profile.stage, profile.lootShift);
  const level = levelOf(profile.currencies, currency, lootLevel);
  return {
    id: currency,
    name: namesOf([CURRENCY_BASES[currency]])[0]!,
    ...rows[level === "imposing" ? "usefulCurrency" : "commonCurrency"],
    ...(level === "discreet" && { border: undefined }),
    size: LEVEL_SIZES[level === "hidden" ? "discreet" : level],
    hidden: level === "hidden",
  };
}

/** The family and the weapon the examples are drawn with when the player has named none. */
const ANY_DEFENCE: Defence = "armour";
const ANY_WEAPON = "bow";

/**
 * The preview of the filter of the stage where the player plays, in the theme they chose, its drops
 * under the names of the page.
 */
export function previewOf(
  profile: Profile,
  namesOf: NamesOf = inEnglish,
): Preview {
  const theme = themeOf(profile);
  const level = lootLevelOf(profile.stage, profile.lootShift);
  const rank = STAGES.findIndex(({ id }) => id === profile.stage);
  const { place } = STAGES[rank]!;
  const isSsf = profile.economy === "ssf";
  const weapon = WEAPONS.find((one) => profile.weapons.includes(one));
  const defence = DEFENCES.find((one) => profile.defences.includes(one));

  const isHiddenFrom = (first: LootLevel | "never") =>
    first !== "never" && notchesBetween(first, level) >= 0;
  const reachOf = (drop: keyof typeof REACH) => {
    const [size, hiddenFrom] = REACH[drop][rank]!;
    return { size, hidden: isHiddenFrom(hiddenFrom) };
  };
  const inRow = (row: Row) => theme.rows[row];

  // In SSF, the rares of the build stay shown in the maps, smaller where the level hides them, but
  // in Pinnacle Strict, which asks for their tier: the one drawn is of none.
  const buildRare = () => {
    const reach = reachOf("build");
    return reach.hidden &&
      place === "maps" &&
      showsEveryBuildRare(profile, level)
      ? { size: SSF_RARE_SIZE, hidden: false }
      : reach;
  };

  const examples: (Drop & { readonly id: ExampleId })[] = [
    {
      id: "top-tier",
      name: TOP_TIER_CURRENCY,
      ...inRow("topTier"),
      ...reachOf("top-tier"),
    },
    {
      id: "exceptional",
      name: BEST_HELMET[defence ?? ANY_DEFENCE],
      note: "exceptional",
      ...inRow("craftBase"),
      ...reachOf("exceptional"),
    },
    {
      id: "useful-currency",
      name: USEFUL_CURRENCY,
      ...inRow("usefulCurrency"),
      ...reachOf("useful-currency"),
    },
  ];
  if (weapon)
    examples.push({
      id: "build-weapon",
      name: BEST_WEAPON[weapon],
      note: "rare",
      ...inRow("buildRare"),
      ...buildRare(),
    });
  if (defence)
    examples.push({
      id: "build-armour",
      name: BEST_ARMOUR[defence],
      note: "rare",
      ...inRow("buildRare"),
      ...buildRare(),
    });
  const tier = WAYSTONE_TIERS[profile.stage];
  if (tier !== undefined)
    examples.push({
      id: "waystone",
      name: waystoneOf(tier),
      ...inRow("waystone"),
      ...reachOf("waystone"),
    });
  examples.push(
    {
      id: "gem",
      name: gemOf(GEM_LEVELS[profile.stage]),
      ...inRow("gem"),
      ...reachOf("gem"),
    },
    {
      id: "ring",
      name: MAGIC_RING,
      note: "magic",
      ...inRow("gear"),
      text: GAME_TEXT.Magic,
      ...reachOf("ring"),
    },
  );
  if (profile.stage === CRAFT_STAGE)
    examples.push({
      id: "craft",
      name: craftBaseOf(profile, defence),
      note: "craft",
      ...inRow("gear"),
      text: GAME_TEXT.Magic,
      size: CRAFT[0],
      hidden: !showsCraftBases(profile) || isHiddenFrom(CRAFT[1]),
    });
  const ordinary = ordinaryGear(profile);
  const ordinaryReach = reachOf("ordinary");
  examples.push(
    {
      id: "shard",
      name: SHARD,
      ...inRow("commonCurrency"),
      size: reachOf("shard").size,
      hidden: reachOf("shard").hidden && !isSsf,
    },
    {
      id: "ordinary",
      name: ordinary.name,
      note: "normal",
      ...inRow("gear"),
      text: place === "campaign" ? GAME_TEXT.Normal : theme.gearText.Normal,
      size: ordinaryReach.size,
      hidden: ordinary.unused || ordinaryReach.hidden,
    },
    currencyDropOf(SCROLL, profile),
  );

  const items = profile.items.slice(-ITEMS_DRAWN).reverse();
  // An item of the player stands out whatever the examples say of its base: the same drop would be
  // there twice, or said hidden.
  const others = examples.filter(
    (drop) => !profile.items.some((item) => isDrawnBy(item, drop)),
  );
  // Each example the items take off, drawn or counted, has left a place already.
  const added = Math.max(0, items.length - (examples.length - others.length));
  const givingWay = GIVING_WAY.filter((id) =>
    others.some((drop) => drop.id === id),
  ).slice(0, added);
  return {
    items: items.map((item, index) => ({
      id: `item-${index}`,
      name: namesOf(item.bases).join(" / "),
      note: "yours",
      ...inRow("majorCurrency"),
      size: ITEM_SIZE,
      hidden: false,
    })),
    moreItems: profile.items.length - items.length,
    // Named last: what comes before compares the English bases.
    examples: others
      .filter(({ id }) => !givingWay.includes(id))
      .map((drop) => ({ ...drop, name: namesOf([drop.name])[0]! })),
  };
}

/**
 * The base to craft on: a weapon of the build, or an armour. Never a wand: NeverSink gives the
 * bases of three of them a look of their own up to Strict.
 */
function craftBaseOf(
  { weapons }: Profile,
  defence: Defence | undefined,
): string {
  const weapon = WEAPONS.find((one) => one !== "wand" && weapons.includes(one));
  if (weapon) return BEST_WEAPON[weapon];
  return defence ? BEST_ARMOUR[defence] : BEST_WEAPON[ANY_WEAPON];
}

/**
 * The ordinary piece of gear: one the build doesn't use, of another weapon first, which the
 * filter hides from act 2; or any, which the loot level alone decides of.
 */
function ordinaryGear({ weapons, defences }: Profile): {
  readonly name: string;
  readonly unused: boolean;
} {
  if (weapons.length > 0) {
    const other = ORDINARY_WEAPONS.find(([one]) => !weapons.includes(one));
    if (other) return { name: other[1], unused: true };
  }
  if (defences.length > 0) {
    const other = DEFENCES.find((one) => !defences.includes(one));
    if (other) return { name: ORDINARY_ARMOUR[other], unused: true };
  }
  return { name: ORDINARY_WEAPONS[0]![1], unused: false };
}

/**
 * Whether the block of an item of the player takes an example (rules/items.ts): it names the
 * rarities of the item, and its bases with the one a runeforged base is made from.
 */
function isDrawnBy(item: PastedItem, { name, note }: Drop): boolean {
  const rarities = RARITY_CONDITION[item.rarity];
  // A pasted item is never normal or magic alone: one stands for both.
  const rarity = note === "rare" ? "Rare" : "Normal";
  if (rarities.length > 0 && !rarities.includes(rarity)) return false;
  const drawn = keyOf(name);
  return item.bases.some((base) => {
    const key = keyOf(base);
    return (
      key === drawn || RUNE_WORDS.some((word) => key === keyOf(word + drawn))
    );
  });
}
