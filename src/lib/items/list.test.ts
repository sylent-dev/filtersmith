// The list of the items the player pasted, as the profile keeps it: one added, one removed, and
// the list read back from the browser, whatever it holds.
import { describe, expect, it } from "vitest";
import {
  addItem,
  ITEM_RARITIES,
  MAX_ITEMS,
  readItems,
  removeItem,
  sameItem,
  type PastedItem,
} from "./list";

const ITEM: PastedItem = { bases: ["Gothic Quarterstaff"], rarity: "rare" };
const items = (count: number): PastedItem[] =>
  Array.from({ length: count }, (_, at) => ({
    bases: [`Base ${at}`],
    rarity: "rare" as const,
  }));

describe("the list of the items", () => {
  it("adds an item at its end, as a new list", () => {
    const list = [{ bases: ["Iron Ring"], rarity: "normal-magic" as const }];
    const added = addItem(list, ITEM);
    expect(added).toEqual({ items: [...list, ITEM] });
    expect("items" in added && added.items).not.toBe(list);
    expect(list).toHaveLength(1);
  });

  it("tells an item already there: the same bases, in any order, of the same rarity", () => {
    expect(addItem([ITEM], { ...ITEM })).toEqual({ refusal: "duplicate" });
    const both: PastedItem = {
      bases: ["Chain Vestments", "Mail Vestments"],
      rarity: "rare",
    };
    expect(
      addItem([both], {
        ...both,
        bases: ["Mail Vestments", "Chain Vestments"],
      }),
    ).toEqual({
      refusal: "duplicate",
    });
    expect(sameItem(ITEM, { ...ITEM, rarity: "unique" })).toBe(false);
    expect(sameItem(both, { ...both, bases: ["Chain Vestments"] })).toBe(false);
    expect(sameItem({ ...both, bases: ["Chain Vestments"] }, both)).toBe(false);
    expect(addItem([ITEM], { ...ITEM, rarity: "unique" })).toHaveProperty(
      "items",
    );
  });

  it(`holds ${MAX_ITEMS} items at most, and says an item already there first`, () => {
    expect(MAX_ITEMS).toBe(20);
    expect(addItem(items(19), ITEM)).toHaveProperty("items");
    expect(addItem(items(20), ITEM)).toEqual({ refusal: "full" });
    expect(addItem(items(20), items(1)[0])).toEqual({ refusal: "duplicate" });
  });

  it("removes the item of an index, and nothing for an index without one", () => {
    const list = items(3);
    expect(removeItem(list, 1)).toEqual([list[0], list[2]]);
    for (const index of [-1, 3, 1.5, Number.NaN])
      expect(removeItem(list, index), String(index)).toEqual(list);
  });
});

describe("readItems", () => {
  it("gives back the items that went through JSON", () => {
    const list: PastedItem[] = ITEM_RARITIES.map((rarity) => ({
      bases: ["Gothic Quarterstaff"],
      rarity,
    }));
    list.push({ bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" });
    expect(readItems(JSON.parse(JSON.stringify(list)))).toEqual(list);
  });

  it("keeps each item it knows, once, in its order, and drops the others", () => {
    expect(
      readItems([
        null,
        "Gothic Quarterstaff",
        { bases: ["Iron Ring"], rarity: "magic" },
        { bases: ["Iron Ring"], rarity: "normal-magic", text: "Rarity: Magic" },
        { bases: [], rarity: "rare" },
        { bases: ["A", "B", "C"], rarity: "rare" },
        { bases: ["A", "A"], rarity: "rare" },
        { bases: [""], rarity: "rare" },
        { bases: [3], rarity: "rare" },
        { bases: "Iron Ring", rarity: "rare" },
        { rarity: "rare" },
        { bases: ["Iron Ring"] },
        { bases: ["Iron Ring"], rarity: "toString" },
        ITEM,
        { bases: ["Iron Ring"], rarity: "normal-magic" },
      ]),
    ).toEqual([{ bases: ["Iron Ring"], rarity: "normal-magic" }, ITEM]);
  });

  it("tells two items apart by all their bases, not the first alone", () => {
    const two: PastedItem = {
      bases: ["Chain Vestments", "Mail Vestments"],
      rarity: "rare",
    };
    const first: PastedItem = { bases: ["Chain Vestments"], rarity: "rare" };
    expect(readItems([two, first])).toEqual([two, first]);
    expect(readItems([first, two])).toEqual([first, two]);
    expect(
      readItems([
        two,
        { bases: ["Mail Vestments", "Chain Vestments"], rarity: "rare" },
      ]),
    ).toEqual([two]);
  });

  it(`keeps the first ${MAX_ITEMS} items`, () => {
    expect(readItems(items(25))).toEqual(items(20));
    expect(readItems([ITEM, ITEM, ...items(20)])).toEqual([ITEM, ...items(19)]);
  });

  it("gives no item for a value that isn't a list", () => {
    for (const value of [undefined, null, {}, "[]", 3, { 0: ITEM, length: 1 }])
      expect(readItems(value)).toEqual([]);
  });
});
