// The lines under a download written without something, in the words of the page.
import { describe, expect, it } from "vitest";
import home from "../content/en/home.json";
import { inEnglish, namesAmong } from "./items/names";
import type { PastedItem } from "./items/list";
import { leftOutLines } from "./left-out";
import type { LeftOut } from "./rules/names";

const TEXTS = home.forge.download;

const classes = (...names: string[]): LeftOut[] =>
  names.map((name) => ({ keyword: "Class", name }));
const rares = (...names: string[]): PastedItem[] =>
  names.map((name) => ({ bases: [name], rarity: "rare" }));

/** The lines, what is drawn in bold between stars. */
const said = (
  leftOut: LeftOut[],
  itemsLeftOut: PastedItem[],
  namesOf = inEnglish,
) =>
  leftOutLines({ leftOut, itemsLeftOut }, TEXTS, namesOf).map((line) =>
    line.map(({ text, replaced }) => (replaced ? `*${text}*` : text)).join(""),
  );

describe("the lines of what is left out", () => {
  it("are none when nothing is", () => {
    expect(said([], [])).toEqual([]);
  });

  it("name the first, and count the others", () => {
    expect(said(classes("Bows"), rares("Patched Ring"))).toEqual([
      "Rule left out: *Bows*, gone from NeverSink’s base",
      "Items left out: *Patched Ring*",
    ]);
    expect(said(classes("Bows", "Wands"), rares("A", "B"))).toEqual([
      "Rule left out: *Bows* and *1 other*, gone from NeverSink’s base",
      "Items left out: *A* and *1 other*",
    ]);
    expect(said(classes("Bows", "Wands", "Boots"), rares(..."ABCD"))).toEqual([
      "Rule left out: *Bows* and *2 others*, gone from NeverSink’s base",
      "Items left out: *A* and *3 others*",
    ]);
  });

  it("are one alone when only the rules, or only the items, are left out", () => {
    expect(said(classes("Bows"), [])).toHaveLength(1);
    expect(said([], rares("Patched Ring"))).toEqual([
      "Items left out: *Patched Ring*",
    ]);
  });

  it("say once a name that is a class and a base", () => {
    expect(
      said(
        [...classes("Quivers"), { keyword: "BaseType", name: "Quivers" }],
        [],
      ),
    ).toEqual(["Rule left out: *Quivers*, gone from NeverSink’s base"]);
  });

  it("count two rarities of one base as two, and name the two bases of one item", () => {
    const both = ["Chain Vestments", "Mail Vestments"];
    expect(
      said(
        [],
        [
          { bases: both, rarity: "rare" },
          { bases: both, rarity: "unique" },
        ],
      ),
    ).toEqual([
      "Items left out: *Chain Vestments / Mail Vestments* and *1 other*",
    ]);
  });

  it("name an item the table refuses as the page does, and the rules as NeverSink", () => {
    const namesOf = namesAmong({ Bows: "Arcs", "Abyss Tablet": "Tablette" });
    expect(said(classes("Bows"), rares("Abyss Tablet"), namesOf)).toEqual([
      "Rule left out: *Bows*, gone from NeverSink’s base",
      "Items left out: *Tablette*",
    ]);
  });
});
