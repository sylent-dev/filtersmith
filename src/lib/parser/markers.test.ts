// The markers of a block header: the shapes NeverSink writes, on headers copied from the base,
// and what isn't a marker.
import { describe, expect, it } from "vitest";
import { readMarkers } from "./markers";
import { parseFilter } from "./parse";

const NONE = {
  internal: undefined,
  type: undefined,
  tier: undefined,
  style: undefined,
};

describe("readMarkers", () => {
  it("reads the four markers of a header", () => {
    expect(readMarkers(" # %H8 $type->currency $tier->a !currency_a")).toEqual({
      internal: "H8",
      type: "currency",
      tier: "a",
      style: "currency_a",
    });
  });

  it("reads a category of several names as one path", () => {
    expect(
      readMarkers(
        " # %D6 $type->leveling->rare->universal $tier->jewellery !gear_jewellery1",
      ).type,
    ).toBe("leveling->rare->universal");
  });

  it("reads a header that has no internal marker, or no style", () => {
    expect(
      readMarkers(
        " # $type->fragments->generic $tier->exhide !utility_minimize",
      ),
    ).toEqual({
      internal: undefined,
      type: "fragments->generic",
      tier: "exhide",
      style: "utility_minimize",
    });
    expect(
      readMarkers(" # %D5 $type->endgame->flasks $tier->toplevelflasks"),
    ).toEqual({
      internal: "D5",
      type: "endgame->flasks",
      tier: "toplevelflasks",
      style: undefined,
    });
  });

  it("reads the markers around the free text of a header", () => {
    // 0-soft.filter, section of the remaining rares of the campaign, shortened.
    expect(
      readMarkers(
        ' # %H5 $type->leveling->rare->remaining $tier->anythingact1 class == "body armours" "gloves" "rings" !gear_weakrareleveling1',
      ),
    ).toEqual({
      internal: "H5",
      type: "leveling->rare->remaining",
      tier: "anythingact1",
      style: "gear_weakrareleveling1",
    });
  });

  it("reads the markers of a block turned off, and of a block read from a text", () => {
    const text = [
      "#Show # %D9 $type->chancing $tier->chances !apex_stier",
      "#\tRarity Normal",
      "#\tSetFontSize 45",
      "",
    ].join("\n");
    const [block] = parseFilter(text).entries;

    expect(block.kind === "block" && readMarkers(block.tail)).toEqual({
      internal: "D9",
      type: "chancing",
      tier: "chances",
      style: "apex_stier",
    });
  });

  it("reads markers that tabs or several spaces separate, and a carriage return ends", () => {
    expect(
      readMarkers("\t#\t%D7  $type->gold\t$tier->stack3 !gold_pilehuge\r"),
    ).toEqual({
      internal: "D7",
      type: "gold",
      tier: "stack3",
      style: "gold_pilehuge",
    });
    expect(readMarkers("#$type->gold $tier->any")).toEqual({
      ...NONE,
      type: "gold",
      tier: "any",
    });
  });

  it("finds no marker in a header without a comment", () => {
    expect(readMarkers("")).toEqual(NONE);
    expect(readMarkers("  ")).toEqual(NONE);
    expect(readMarkers(" #")).toEqual(NONE);
    expect(readMarkers(" # the gold")).toEqual(NONE);
  });

  it("reads the comment alone: what comes before the # is for the game", () => {
    expect(readMarkers(" $type->gold !gold_pile # $tier->any")).toEqual({
      ...NONE,
      tier: "any",
    });
  });

  it.each([
    ["an operator", " # $type->gold $tier->any class != x", "style"],
    ["a lone sign", " # % $type->gold $tier->any !", "internal"],
    ["a lone sign", " # % $type->gold $tier->any !", "style"],
    ["a marker with no value", " # $type-> $tier->any", "type"],
    ["a marker with no value", " # $type->gold $tier->", "tier"],
    ["a path that ends with an arrow", " # $type->gold-> $tier->any", "type"],
    ["a path with an empty name", " # $type->a->->b $tier->any", "type"],
    ["a tier that is a path", " # $type->gold $tier->a->b", "tier"],
    ["a capital", " # $type->Gold $tier->any", "type"],
    ["a capital", " # $type->gold $tier->any !Gold_pile", "style"],
    ["a small letter in an internal marker", " # %h8 $type->gold", "internal"],
    ["an internal marker with no number", " # %H $type->gold", "internal"],
    ["a sign in a value", " # $type->gold,rare $tier->any", "type"],
    ["two markers glued together", " # $type->gold$tier->any", "type"],
    ["two markers glued together", " # $type->gold$tier->any", "tier"],
    ["a marker glued to a word", " # the$tier->any", "tier"],
    ["a marker of another name", " # $kind->gold $tiers->any", "type"],
    ["a marker of another name", " # $kind->gold $tiers->any", "tier"],
  ] as const)("doesn't take %s for a marker: %s", (_, tail, marker) => {
    expect(readMarkers(tail)[marker]).toBeUndefined();
  });

  it("reads a marker written twice as absent, and the others as written", () => {
    expect(
      readMarkers(" # %H8 $type->currency $tier->a !currency_a $tier->b"),
    ).toEqual({
      internal: "H8",
      type: "currency",
      tier: undefined,
      style: "currency_a",
    });
    expect(
      readMarkers(" # %H8 %D2 $type->gold $type->gold $tier->a !one !two"),
    ).toEqual({ ...NONE, tier: "a" });
  });
});
