// The rows of the themes: every style of NeverSink's base has its look, the lists hold nothing the
// base doesn't write, and a block finds its look from its markers alone. Run again after every
// update of the base (`npm run update:neversink`): a style NeverSink adds, renames or drops shows
// up here, and gets its row in rows.ts and in specs.md (From NeverSink's styles to the rows).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { readMarkers } from "../parser/markers";
import { parseFilter } from "../parser/parse";
import {
  lookOf,
  NEVERSINK,
  ROWS,
  STYLES_OF_LOOK,
  TYPES_OF_LOOK,
  type Look,
} from "./rows";

/**
 * The table of specs.md (From NeverSink's styles to the rows), written a second time: the styles
 * of each look, then the categories of its blocks without a style, as `$type->…`. A style moved
 * to another row in rows.ts alone, or cut from a list, fails here.
 */
const SPECIFIED: Record<Look, string> = {
  topTier: `apex_stier`,
  majorCurrency: `currency_a fragments_a fragments_splinter1 fragments_splinter2 xeno_a`,
  usefulCurrency: `currency_b currency_c xeno_b xeno_c typebased_quest`,
  commonCurrency: `currency_d currency_e currency_supply2 currency_supply4 xeno_d xeno_e $type->currency->leveling`,
  unique: `uniques_a uniques_b uniques_c uniques_exceptional uniques_x uniques_xbossdrop`,
  buildRare: ``,
  gear: `gear_highlight3 gear_highlight4 gear_highlightdrop2 gear_highlightdrop3 gear_highlightedsize gear_jewellery1 gear_jewellery2 gear_unstyled gear_vendor gear_weakrare1 gear_weakrare2 gear_weakrareleveling1 itemproperty_level82 itemproperty_salvage1 itemproperty_salvage2 itemproperty_salvagelvl1 utility_basicraredecorator utility_decoremovermagic utility_decoremovernormal utility_unremarkabledrop $type->lowstrictnessshowlayer`,
  craftBase: `exotics_artifact exotics_artifacthigh exotics_btier exotics_corrupt exotics_corrupthigh exotics_ctier exotics_dtier exotics_identifiedmod gear_decojewellery gear_jewelmagic gear_jewelmagiclow gear_jewelrare gear_tieredjewellery itemproperty_achancing itemproperty_aecocraft itemproperty_bchancing itemproperty_becocraft itemproperty_toplevelbased1`,
  gem: `typebased_gems1 typebased_gems2 typebased_gems3`,
  waystone: `maps_deco1 maps_deco2 maps_deco3 maps_deco4 maps_decooverlevel maps_decotierupgrade maps_regularhigh maps_regularhighest maps_regularlow maps_regularmid maps_specialb maps_specialc`,
  fragment: `fragments_b fragments_c fragments_d fragments_e fragments_fragdmuted fragments_splinter3 fragments_splinter4 fragments_splinter5`,
  gold: `gold_pilehuge gold_pilelarge gold_pilemedium gold_pilesmall`,
  flask: `typebased_flaskcharms typebased_flaskcharms1high $type->endgame->flasks $type->leveling->flasks->life $type->leveling->flasks->mana`,
  neversink: `utility_minimize utility_unknownitem $type->hidelayer`,
};

const LOOKS = Object.keys(SPECIFIED) as Look[];

function specified(look: Look, kind: "style" | "type"): string[] {
  const names = SPECIFIED[look].split(" ").filter((name) => name !== "");
  return kind === "style"
    ? names.filter((name) => !name.startsWith("$type->"))
    : names.flatMap((name) =>
        name.startsWith("$type->") ? name.slice("$type->".length) : [],
      );
}

describe("the rows", () => {
  it("are the 13 rows of the specifications, and NeverSink's look is none of them", () => {
    expect(ROWS).toEqual([
      "topTier",
      "majorCurrency",
      "usefulCurrency",
      "commonCurrency",
      "unique",
      "buildRare",
      "gear",
      "craftBase",
      "gem",
      "waystone",
      "fragment",
      "gold",
      "flask",
    ]);
    expect(ROWS).not.toContain(NEVERSINK);
    expect(LOOKS).toEqual([...ROWS, NEVERSINK]);
  });

  it.each(LOOKS)("lists the styles and the categories of %s", (look) => {
    expect(STYLES_OF_LOOK[look]).toEqual(specified(look, "style"));
    expect(TYPES_OF_LOOK[look] ?? []).toEqual(specified(look, "type"));
  });

  it("lists each style and each category once", () => {
    const styles = Object.values(STYLES_OF_LOOK).flat();
    const types = Object.values(TYPES_OF_LOOK).flat();
    expect(styles).toHaveLength(92);
    expect(new Set(styles).size).toBe(styles.length);
    expect(types).toHaveLength(6);
    expect(new Set(types).size).toBe(types.length);
  });

  it("gives no style to the rare of the build, which only the rules of the profile write", () => {
    expect(STYLES_OF_LOOK.buildRare).toEqual([]);
  });
});

describe("lookOf", () => {
  const look = (header: string) => lookOf(readMarkers(header));

  it("finds the look of a block from its style", () => {
    expect(look(" # %H8 $type->currency $tier->a !currency_a")).toBe(
      "majorCurrency",
    );
    expect(look(" # $type->currency $tier->s !apex_stier")).toBe("topTier");
    expect(look(" # $type->rr $tier->any !gear_weakrare1")).toBe("gear");
    expect(look(" # $type->gold $tier->any !gold_pilesmall")).toBe("gold");
    expect(look(" # $type->relics $tier->any !utility_minimize")).toBe(
      NEVERSINK,
    );
  });

  it("finds the look of a block without a style from its category", () => {
    expect(look(" # $type->currency->leveling $tier->any")).toBe(
      "commonCurrency",
    );
    expect(look(" # %H0 $type->leveling->flasks->life $tier->any")).toBe(
      "flask",
    );
    expect(look(" # $type->lowstrictnessshowlayer $tier->anyfinal")).toBe(
      "gear",
    );
    expect(look(" # $type->hidelayer $tier->final")).toBe(NEVERSINK);
  });

  it("goes by the style alone when the block has one", () => {
    // The category of a block with a style says nothing of its look, a listed one neither.
    expect(look(" # $type->currency->leveling $tier->any !gold_pilehuge")).toBe(
      "gold",
    );
    expect(
      look(" # $type->currency->leveling $tier->any !a_new_style"),
    ).toBeUndefined();
  });

  it("matches a category whole", () => {
    expect(look(" # $type->currency $tier->any")).toBeUndefined();
    expect(look(" # $type->leveling->flasks $tier->any")).toBeUndefined();
    expect(
      look(" # $type->currency->leveling->early $tier->any"),
    ).toBeUndefined();
    expect(look(" # $type->leveling $tier->any")).toBeUndefined();
  });

  it("has no look for a style or a category the lists don't hold", () => {
    expect(look(" # $type->gold $tier->any !gold_pilegiant")).toBeUndefined();
    expect(look(" # $type->a_new_category $tier->any")).toBeUndefined();
    expect(look(" # a block of the player")).toBeUndefined();
    expect(look("")).toBeUndefined();
    // A style or a category is never read as a look, nor as a part of an object.
    expect(look(" # $type->gold $tier->any !gold")).toBeUndefined();
    expect(look(" # $type->gold $tier->any !constructor")).toBeUndefined();
    expect(look(" # $type->gold $tier->any !__proto__")).toBeUndefined();
    expect(look(" # $type->constructor $tier->any")).toBeUndefined();
    expect(look(" # $type->neversink $tier->any")).toBeUndefined();
  });
});

describe("NeverSink's base", () => {
  // The `Show` blocks of the 7 files, turned on or off: the severities differ mostly by the
  // blocks they turn off, and the theme writes on both (apply.ts).
  const shown = Object.keys(version.files).flatMap((name) => {
    const url = new URL(`../base/${name}`, import.meta.url);
    const file = parseFilter(readFileSync(url, "utf8"));
    return file.entries.flatMap((entry) =>
      entry.kind === "block" && entry.keyword === "Show"
        ? { name, header: entry.tail, markers: readMarkers(entry.tail) }
        : [],
    );
  });
  const styles = new Set(shown.flatMap(({ markers }) => markers.style ?? []));
  const types = new Set(
    shown.flatMap(({ markers }) =>
      markers.style === undefined ? (markers.type?.join("->") ?? []) : [],
    ),
  );

  it("has a look for every Show block of the 7 files", () => {
    expect(shown.length).toBeGreaterThan(3000);
    // A block listed here has a style, or a category without a style, that NeverSink wrote
    // after the lists were made: give it its row in rows.ts and in specs.md.
    const unlisted = shown.filter(
      ({ markers }) => lookOf(markers) === undefined,
    );
    expect(unlisted.map(({ name, header }) => `${name}:${header}`)).toEqual([]);
  });

  it("writes every style and every category of the lists", () => {
    // A name listed here is one NeverSink no longer writes: remove it from rows.ts and specs.md.
    expect([...styles].sort()).toEqual(
      Object.values(STYLES_OF_LOOK).flat().sort(),
    );
    expect([...types].sort()).toEqual(
      Object.values(TYPES_OF_LOOK).flat().sort(),
    );
  });
});
