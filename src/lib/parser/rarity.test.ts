// The rarities a block names: the lists NeverSink writes, and the lines that give nothing.
import { describe, expect, it } from "vitest";
import { RARITIES, readRarities } from "./rarity";

describe("the rarities of the reference", () => {
  // Copied from https://www.pathofexile.com/item-filter/about (read on 2026-12-19), a second
  // time: the other tests draw their values from the list.
  it("lists the 4 rarities, from the most common", () => {
    expect(RARITIES).toEqual(["Normal", "Magic", "Rare", "Unique"]);
  });
});

describe("readRarities", () => {
  it.each(RARITIES)("reads one rarity: %s", (rarity) => {
    expect(readRarities(` ${rarity}`)).toEqual([rarity]);
  });

  it("reads the lists the base writes, in their order", () => {
    expect(readRarities(" Normal Magic")).toEqual(["Normal", "Magic"]);
    expect(readRarities(" Normal Magic Rare")).toEqual([
      "Normal",
      "Magic",
      "Rare",
    ]);
    expect(readRarities(" Magic Rare Unique")).toEqual([
      "Magic",
      "Rare",
      "Unique",
    ]);
  });

  it("reads a list whatever surrounds it", () => {
    expect(readRarities("\tNormal  Magic # the white and blue ones\r")).toEqual(
      ["Normal", "Magic"],
    );
  });

  it.each([
    ["no value", ""],
    ["a comment alone", " # Rare"],
    ["an operator before the rarity", " <= Magic"],
    ["an exact match", " == Rare"],
    ["an operator glued to the rarity", " >=Rare"],
    ["a rarity in another case", " rare"],
    ["a rarity in another case", " RARE"],
    ["a rarity the game doesn't have", " Legendary"],
    ["a rarity the game doesn't have, among others", " Normal Epic"],
    ["a rarity between quotes", ' "Rare"'],
    ["a number", " 2"],
    ["a quote that never closes", ' "Rare'],
  ])("gives nothing for %s: %j", (_, tail) => {
    expect(readRarities(tail)).toBeUndefined();
  });
});
