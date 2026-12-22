import { describe, expect, it } from "vitest";
import {
  buildBaseTable,
  CATEGORIES,
  MINIMUM_BASES,
  writeBaseTable,
  type BaseTableInput,
} from "./table";

const LICENSE =
  "MIT License\n\nCopyright (c) 2020 Someone\n\nPermission is hereby granted, free of charge, to any person…\n";

type Line = Record<string, unknown>;

const item = (refName: string, name: string, category: string): Line[] => [
  { name: refName, refName, namespace: "ITEM", craftable: { category } },
  { name, refName, namespace: "ITEM", craftable: { category } },
];
const gem = (refName: string, name: string): Line[] => [
  { name: refName, refName, namespace: "GEM" },
  { name, refName, namespace: "GEM" },
];

/** Enough filler bases for the table to pass its minimum. */
const FILLER = Array.from({ length: MINIMUM_BASES }, (_, index) =>
  item(`Filler ${index}`, `Remplissage ${index}`, "Currency"),
);

function input(
  pairs: Line[][],
  changes: Partial<BaseTableInput> = {},
): BaseTableInput {
  const all = [...pairs, ...FILLER];
  const text = (side: 0 | 1) =>
    all.map((pair) => JSON.stringify(pair[side])).join("\n") + "\n";
  return {
    english: text(0),
    french: text(1),
    source: { repository: "r", commit: "c", files: ["en", "fr"] },
    license: LICENSE,
    neverSinkNames: new Set(),
    neverSinkVersion: "1.0.1a",
    ...changes,
  };
}

const rowOf = (pairs: Line[][], english: string, changes = {}) =>
  buildBaseTable(input(pairs, changes)).table.bases.filter(
    ([name]) => name === english,
  );

describe("buildBaseTable", () => {
  it("keeps each item of a category with its French name, and its kind", () => {
    const pairs = [
      item("Divine Crown", "Couronne divine", "Helmet"),
      item("Waystone (Tier 12)", "Pierre de téléportation (Palier 12)", "Map"),
      item("Irradiated Tablet", "Tablette irradiée", "TowerAugment"),
    ];
    expect(rowOf(pairs, "Divine Crown")).toEqual([
      ["Divine Crown", "Couronne divine"],
    ]);
    expect(rowOf(pairs, "Waystone (Tier 12)")).toEqual([
      ["Waystone (Tier 12)", "Pierre de téléportation (Palier 12)", "levelled"],
    ]);
    expect(rowOf(pairs, "Irradiated Tablet")).toEqual([
      ["Irradiated Tablet", "Tablette irradiée", "levelled"],
    ]);
  });

  it("refuses the Inscribed Ultimatum, filed with the Barya", () => {
    const pairs = [
      item("Inscribed Ultimatum", "Ultimatum gravé", "MiscMapItem"),
    ];
    expect(rowOf(pairs, "Inscribed Ultimatum")).toEqual([
      ["Inscribed Ultimatum", "Ultimatum gravé", "levelled"],
    ]);
  });

  it("refuses a base filed in two categories when one of them is refused", () => {
    const pairs = [
      item("Expedition Logbook", "Journal", "MapFragment"),
      item("Expedition Logbook", "Journal", "ExpeditionLogbook"),
    ];
    expect(rowOf(pairs, "Expedition Logbook")).toEqual([
      ["Expedition Logbook", "Journal", "levelled"],
    ]);
  });

  it("keeps one line per English and French name, sorted", () => {
    const pairs = [
      item("Ornate Buckler", "Bocle orné", "Buckler"),
      item("Ornate Buckler", "Bocle orné", "Shield"),
      item("Mail Vestments", "Habits en mailles", "Body Armour"),
      item("Chain Vestments", "Habits en mailles", "Body Armour"),
      item("Ascetic Garb", "Tenue d'ascète", "Body Armour"),
      item("Ascetic Garb", "Tenue ascétique", "Body Armour"),
    ];
    const { table, report } = buildBaseTable(input(pairs));
    const kept = table.bases.filter(([name]) => !name.startsWith("Filler"));
    expect(kept).toEqual([
      ["Ascetic Garb", "Tenue ascétique"],
      ["Ascetic Garb", "Tenue d'ascète"],
      ["Chain Vestments", "Habits en mailles"],
      ["Mail Vestments", "Habits en mailles"],
      ["Ornate Buckler", "Bocle orné"],
    ]);
    expect(report.ambiguousFrench).toEqual([
      {
        french: "Habits en mailles",
        english: ["Chain Vestments", "Mail Vestments"],
      },
    ]);
  });

  it("keeps the skill gems NeverSink names, and only those", () => {
    const pairs = [
      gem("Amanamu's Tithe", "Dîme d'Amanamu"),
      gem("Flame Wall", "Mur de flammes"),
    ];
    const changes = { neverSinkNames: new Set(["Amanamu's Tithe"]) };
    const { table, report } = buildBaseTable(input(pairs, changes));
    expect(rowOf(pairs, "Amanamu's Tithe", changes)).toEqual([
      ["Amanamu's Tithe", "Dîme d'Amanamu"],
    ]);
    expect(table.bases.some(([name]) => name === "Flame Wall")).toBe(false);
    expect(report.gems).toBe(1);
  });

  it("writes a name as NeverSink does when only its case differs", () => {
    const pairs = [gem("Fist Of Kalguur", "Poing de Kalguur")];
    const changes = { neverSinkNames: new Set(["Fist of Kalguur"]) };
    const { table, report } = buildBaseTable(input(pairs, changes));
    expect(table.bases).toContainEqual(["Fist of Kalguur", "Poing de Kalguur"]);
    expect(table.bases.some(([name]) => name === "Fist Of Kalguur")).toBe(
      false,
    );
    expect(report.spelledAsNeverSink).toEqual([
      { from: "Fist Of Kalguur", to: "Fist of Kalguur" },
    ]);
  });

  it("adds NeverSink's names the data don't have, in English alone", () => {
    const changes = { neverSinkNames: new Set(["Gold", "Filler 3"]) };
    const { table, report } = buildBaseTable(input([], changes));
    expect(table.bases).toContainEqual(["Gold", null]);
    expect(report.addedFromNeverSink).toEqual(["Gold"]);
    expect(report.englishOnly).toBe(1);
  });

  it("reads a unique by its base, and lists a base the table lacks", () => {
    const unique = (base: string): Line[] => [
      { name: "U", refName: "U", namespace: "UNIQUE", unique: { base } },
      { name: "U", refName: "U", namespace: "UNIQUE", unique: { base } },
    ];
    // A unique not released has no name at all.
    const nameless: Line[] = [
      { namespace: "UNIQUE", unique: { base: "Ring" } },
      { namespace: "UNIQUE", unique: { base: "Ring" } },
    ];
    const pairs = [unique("Filler 1"), unique("Lost Base"), nameless];
    const { table, report } = buildBaseTable(input(pairs));
    expect(table.bases.some(([name]) => name === "U")).toBe(false);
    expect(report.uniqueBasesMissing).toEqual(["Lost Base", "Ring"]);
  });

  it("states its source, NeverSink's version, the licence and the rights", () => {
    const { table } = buildBaseTable(input([]));
    expect(table.source).toEqual({
      repository: "r",
      commit: "c",
      files: ["en", "fr"],
    });
    expect(table.neverSink).toBe("1.0.1a");
    expect(table.license).toBe(LICENSE);
    expect(table.rights).toMatch(/Grinding Gear Games/);
  });

  describe("stops, so that nothing is written", () => {
    const pairs = [item("Divine Crown", "Couronne divine", "Helmet")];

    it("on a licence that is no longer MIT", () => {
      expect(() =>
        buildBaseTable(input(pairs, { license: "All rights reserved" })),
      ).toThrow(/no longer the MIT licence/);
      const other = LICENSE.replace("MIT License", "Another Licence");
      expect(() => buildBaseTable(input(pairs, { license: other }))).toThrow(
        /no longer the MIT licence/,
      );
    });

    it("on a line that isn't JSON or an object", () => {
      const good = input(pairs);
      expect(() =>
        buildBaseTable({ ...good, french: good.french.replace("{", "") }),
      ).toThrow(/Line 1 of the French items isn't JSON/);
      expect(() =>
        buildBaseTable({ ...good, english: `[1]\n${good.english}` }),
      ).toThrow(/Line 1 of the English items isn't an object/);
    });

    it("on two languages that aren't the same items", () => {
      const good = input(pairs);
      const lines = good.french.split("\n");
      expect(() =>
        buildBaseTable({ ...good, french: lines.slice(1).join("\n") }),
      ).toThrow(/must be the same items/);
      [lines[0], lines[1]] = [lines[1], lines[0]];
      expect(() =>
        buildBaseTable({ ...good, french: lines.join("\n") }),
      ).toThrow(/At line 1, the English and French items aren't the same item/);
    });

    it("on an item without its names", () => {
      const nameless: Line[] = [
        {
          refName: "Divine Crown",
          namespace: "ITEM",
          craftable: { category: "Helmet" },
        },
        {
          refName: "Divine Crown",
          namespace: "ITEM",
          craftable: { category: "Helmet" },
        },
      ];
      expect(() => buildBaseTable(input([nameless]))).toThrow(
        /an item has no English or French name/,
      );
    });

    it("on a category or a namespace it doesn't know", () => {
      expect(() =>
        buildBaseTable(input([item("New Thing", "Chose", "NewCategory")])),
      ).toThrow(/the category "NewCategory" of New Thing isn't known/);
      const other: Line[] = [
        { name: "X", refName: "X", namespace: "NEW" },
        { name: "X", refName: "X", namespace: "NEW" },
      ];
      expect(() => buildBaseTable(input([other]))).toThrow(
        /the namespace "NEW" isn't known/,
      );
    });

    it("on too few bases", () => {
      const good = input(pairs);
      const cut = (text: string) => text.split("\n").slice(0, 100).join("\n");
      expect(() =>
        buildBaseTable({
          ...good,
          english: cut(good.english),
          french: cut(good.french),
        }),
      ).toThrow(/fewer than 2000/);
    });
  });

  it("knows every category with a kind", () => {
    expect(
      Object.values(CATEGORIES).every(
        (kind) => kind === "accepted" || kind === "levelled",
      ),
    ).toBe(true);
  });
});

describe("writeBaseTable", () => {
  it("writes JSON that reads back as the table, one base per line", () => {
    const { table } = buildBaseTable(
      input([item("Mail Vestments", "Habits en mailles", "Body Armour")], {
        neverSinkNames: new Set(["Gold"]),
      }),
    );
    const text = writeBaseTable(table);
    expect(JSON.parse(text)).toEqual(table);
    const lines = text.split("\n");
    expect(lines).toContain('    ["Gold",null],');
    // The last base has no comma after it.
    expect(lines).toContain('    ["Mail Vestments","Habits en mailles"]');
    expect(text.endsWith("  ]\n}\n")).toBe(true);
  });
});
