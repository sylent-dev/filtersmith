// The rows of a theme, and the row of each block of NeverSink's base (specs.md, The themes).
//
// A row is one look: a text, a background and a border, which each theme gives its colours
// (theme.ts). The row of a block comes from its markers (parser/markers.ts): its `!style`, or
// the `$type` of the few blocks that have none; never from a guess on its colours or on a part
// of a name. Every style is listed: one the lists don't hold, written by NeverSink after a
// patch, has no row, the theme leaves its blocks as they are, and the test of the rows fails on
// it before any deployment.

/** The 13 rows, in the order of specs.md. */
export const ROWS = [
  /** NeverSink's S tier, the drops of the greatest value: a look and a beam nothing else has. */
  "topTier",
  "majorCurrency",
  "usefulCurrency",
  "commonCurrency",
  "unique",
  /** Written only by the rules of the profile (step 6b), never on a block of the base. */
  "buildRare",
  /** Other rare and gear: its text follows the rarity of the item (apply.ts). */
  "gear",
  "craftBase",
  "gem",
  "waystone",
  "fragment",
  "gold",
  "flask",
] as const;

export type Row = (typeof ROWS)[number];

/**
 * Not a row: the blocks that keep NeverSink's look, untouched by every theme. `utility_minimize`
 * serves to hide, `utility_unknownitem` is a loud warning on an item NeverSink doesn't know yet,
 * and the hide layer is shown minimised in the softest file alone (5 blocks of Soft).
 */
export const NEVERSINK = "neversink";

/** What the theme does with a block: the row it draws it with, or NeverSink's look kept. */
export type Look = Row | typeof NEVERSINK;

/** NeverSink's styles (`!currency_a` → `currency_a`), by the look of their blocks. */
export const STYLES_OF_LOOK: Readonly<Record<Look, readonly string[]>> = {
  topTier: ["apex_stier"],
  majorCurrency: [
    "currency_a",
    "fragments_a",
    "fragments_splinter1",
    "fragments_splinter2",
    "xeno_a",
  ],
  usefulCurrency: [
    "currency_b",
    "currency_c",
    "xeno_b",
    "xeno_c",
    "typebased_quest",
  ],
  commonCurrency: [
    "currency_d",
    "currency_e",
    "currency_supply2",
    "currency_supply4",
    "xeno_d",
    "xeno_e",
  ],
  unique: [
    "uniques_a",
    "uniques_b",
    "uniques_c",
    "uniques_exceptional",
    "uniques_x",
    "uniques_xbossdrop",
  ],
  buildRare: [],
  gear: [
    "gear_highlight3",
    "gear_highlight4",
    "gear_highlightdrop2",
    "gear_highlightdrop3",
    "gear_highlightedsize",
    "gear_jewellery1",
    "gear_jewellery2",
    "gear_unstyled",
    "gear_vendor",
    "gear_weakrare1",
    "gear_weakrare2",
    "gear_weakrareleveling1",
    "itemproperty_level82",
    "itemproperty_salvage1",
    "itemproperty_salvage2",
    "itemproperty_salvagelvl1",
    "utility_basicraredecorator",
    "utility_decoremovermagic",
    "utility_decoremovernormal",
    "utility_unremarkabledrop",
  ],
  craftBase: [
    "exotics_artifact",
    "exotics_artifacthigh",
    "exotics_btier",
    "exotics_corrupt",
    "exotics_corrupthigh",
    "exotics_ctier",
    "exotics_dtier",
    "exotics_identifiedmod",
    "gear_decojewellery",
    "gear_jewelmagic",
    "gear_jewelmagiclow",
    "gear_jewelrare",
    "gear_tieredjewellery",
    "itemproperty_achancing",
    "itemproperty_aecocraft",
    "itemproperty_bchancing",
    "itemproperty_becocraft",
    "itemproperty_toplevelbased1",
  ],
  gem: ["typebased_gems1", "typebased_gems2", "typebased_gems3"],
  waystone: [
    "maps_deco1",
    "maps_deco2",
    "maps_deco3",
    "maps_deco4",
    "maps_decooverlevel",
    "maps_decotierupgrade",
    "maps_regularhigh",
    "maps_regularhighest",
    "maps_regularlow",
    "maps_regularmid",
    "maps_specialb",
    "maps_specialc",
  ],
  fragment: [
    "fragments_b",
    "fragments_c",
    "fragments_d",
    "fragments_e",
    "fragments_fragdmuted",
    "fragments_splinter3",
    "fragments_splinter4",
    "fragments_splinter5",
  ],
  gold: [
    "gold_pilehuge",
    "gold_pilelarge",
    "gold_pilemedium",
    "gold_pilesmall",
  ],
  flask: ["typebased_flaskcharms", "typebased_flaskcharms1high"],
  neversink: ["utility_minimize", "utility_unknownitem"],
};

/**
 * The categories of the blocks that have no style, written as NeverSink writes them after
 * `$type->`. A category is matched whole: `currency->leveling` says nothing of `currency`, nor
 * of what would come under it.
 */
export const TYPES_OF_LOOK: Readonly<Partial<Record<Look, readonly string[]>>> =
  {
    commonCurrency: ["currency->leveling"],
    gear: ["lowstrictnessshowlayer"],
    flask: [
      "endgame->flasks",
      "leveling->flasks->life",
      "leveling->flasks->mana",
    ],
    neversink: ["hidelayer"],
  };

/** A name to its look. A `Map`, since a style may be any word: `constructor`, `__proto__`. */
function byName(
  looks: Readonly<Partial<Record<Look, readonly string[]>>>,
): ReadonlyMap<string, Look> {
  return new Map(
    Object.entries(looks).flatMap(([look, names]) =>
      names.map((name) => [name, look as Look]),
    ),
  );
}

const LOOK_OF_STYLE = byName(STYLES_OF_LOOK);
const LOOK_OF_TYPE = byName(TYPES_OF_LOOK);

/**
 * The look of a block, from the markers of its header (`readMarkers(block.tail)`): the one of
 * its style, or of its category when it has no style; nothing when neither is listed.
 */
export function lookOf(markers: {
  readonly style: string | undefined;
  readonly type: readonly string[] | undefined;
}): Look | undefined {
  if (markers.style !== undefined) return LOOK_OF_STYLE.get(markers.style);
  if (markers.type !== undefined)
    return LOOK_OF_TYPE.get(markers.type.join("->"));
  return undefined;
}
