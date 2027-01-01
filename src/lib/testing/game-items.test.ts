import { describe, expect, it } from "vitest";
import { parseFilter } from "../parser/parse";
import { MINIMUM_ITEMS, namesNotIn, readGameItems } from "./game-items";

const CLASSES = {
  Boots: { name: "Boots" },
  Map: { name: "Waystones" },
  Uncut: { name: "Uncut Skill Gems" },
  Currency: { name: "Stackable Currency" },
  Old: { name: "" },
};
/** An export long enough, whose first items are the ones given. */
const exportOf = (...items: object[]) => ({
  ...items,
  ...Object.fromEntries(
    Array.from({ length: MINIMUM_ITEMS }, (_, index) => [
      `filler ${index}`,
      { name: "", item_class: "Currency" },
    ]),
  ),
});

describe("readGameItems", () => {
  it("reads a piece of gear with its class, its size and its defences", () => {
    expect(
      readGameItems(
        exportOf({
          name: "Studded Boots",
          item_class: "Boots",
          domain: "item",
          drop_level: 28,
          inventory_width: 2,
          inventory_height: 2,
          properties: { evasion: { min: 102, max: 102 }, armour: null },
        }),
        CLASSES,
      ),
    ).toEqual([
      {
        baseType: "Studded Boots",
        class: "Boots",
        gear: true,
        dropLevel: 28,
        width: 2,
        height: 2,
        armour: 0,
        evasion: 102,
        energyShield: 0,
        gemLevel: undefined,
        waystoneTier: undefined,
      },
    ]);
  });

  it("reads the level of a gem and the tier of a waystone in their names", () => {
    const items = readGameItems(
      exportOf(
        { name: "Waystone (Tier 15)", item_class: "Map", domain: "area" },
        {
          name: "Uncut Skill Gem (Level 19)",
          item_class: "Uncut",
          domain: "undefined",
        },
      ),
      CLASSES,
    );
    expect(
      items.map(({ gear, gemLevel, waystoneTier }) => [
        gear,
        gemLevel,
        waystoneTier,
      ]),
    ).toEqual([
      [true, undefined, 15],
      [false, 19, undefined],
    ]);
  });

  it("keeps an item of two classes in each, and the same item once", () => {
    const key = {
      name: "Crisis Fragment",
      item_class: "Currency",
      domain: "undefined",
    };
    expect(
      readGameItems(
        exportOf(key, key, { ...key, item_class: "Boots" }),
        CLASSES,
      ).map((item) => item.class),
    ).toEqual(["Stackable Currency", "Boots"]);
  });

  it("leaves out an item with no name, or of a class with none", () => {
    expect(
      readGameItems(
        exportOf(
          { name: "", item_class: "Boots" },
          { name: "Former Key", item_class: "Old" },
        ),
        CLASSES,
      ),
    ).toEqual([]);
  });

  it("throws on a class it isn't given", () => {
    expect(() =>
      readGameItems(exportOf({ name: "A", item_class: "New" }), CLASSES),
    ).toThrow("The export has no class New.");
  });

  it("throws on a domain that is neither gear nor a stack", () => {
    const boots = { name: "A", item_class: "Boots" };
    expect(() =>
      readGameItems(exportOf({ ...boots, domain: "new" }), CLASSES),
    ).toThrow("The export has a domain not known here, new (A)");
    expect(() => readGameItems(exportOf(boots), CLASSES)).toThrow(
      "The export has a domain not known here, undefined (A)",
    );
  });

  it("throws on an export cut short", () => {
    const short = Object.fromEntries(
      Array.from({ length: MINIMUM_ITEMS - 1 }, (_, index) => [index, {}]),
    );
    expect(() => readGameItems(short, CLASSES)).toThrow("cut short");
  });
});

describe("namesNotIn", () => {
  it("names the base types and the classes the files write exactly and no item has", () => {
    const items = readGameItems(
      exportOf({ name: "Studded Boots", item_class: "Boots", domain: "item" }),
      CLASSES,
    );
    const file = (...lines: string[]) =>
      parseFilter(["Show", ...lines].join("\n\t") + "\n");
    expect(
      namesNotIn(items, [
        file('Class == "Boots" "Wombgifts"', 'BaseType == "Studded Boots"'),
        file('Class == "Wombgifts"', 'BaseType == "Iron Boots" "Ash Boots"'),
        file('BaseType "Piece of a name"'),
      ]),
    ).toEqual(["Ash Boots", "Iron Boots", "Wombgifts (a class)"]);
  });
});
