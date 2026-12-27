import { describe, expect, it } from "vitest";
import {
  buildBaseTable,
  CATEGORIES,
  MAXIMUM_ADDED_FROM_NEVERSINK,
  isOlderVersion,
  MAXIMUM_FRENCH_AS_ENGLISH,
  MAXIMUM_FRENCH_CHANGED,
  MAXIMUM_NOT_IN_GAME,
  MINIMUM_BASES,
  readGameNames,
  readNewBases,
  writeBaseTable,
  type BaseTableInput,
} from "./table";

const LICENSE =
  "MIT License\n\nCopyright (c) 2020 Someone\n\nPermission is hereby granted, free of charge, to any person…\n";

/** The one of the RePoE fork: the same permission, without its title. */
const GAME_LICENSE =
  "Copyright <YEAR> <COPYRIGHT HOLDER>\n\nPermission is hereby granted, free of charge, to any person…\n";
const GAME_SOURCE = {
  repository: "g",
  commit: "d",
  files: ["bases", "French bases"],
  game: "1.0.1",
  license: GAME_LICENSE,
};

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
  // The game writes the names as the items do, but where a test says otherwise.
  const gameNames = new Map<string, Set<string>>();
  for (const [{ refName }, { name }] of all) {
    if (typeof refName !== "string" || typeof name !== "string") continue;
    const key = refName.trim().toLowerCase();
    gameNames.set(key, (gameNames.get(key) ?? new Set()).add(name.trim()));
  }
  return {
    english: text(0),
    french: text(1),
    source: { repository: "r", commit: "c", files: ["en", "fr"] },
    license: LICENSE,
    neverSinkNames: new Set(),
    neverSinkVersion: "1.0.1a",
    gameNames,
    newBases: [],
    gameSource: GAME_SOURCE,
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
      item("Uncut Skill Gem", "Gemme d'aptitude brute", "UncutSkillGem"),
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
    expect(rowOf(pairs, "Uncut Skill Gem")).toEqual([
      ["Uncut Skill Gem", "Gemme d'aptitude brute", "levelled"],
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

  it("refuses a base filed in two categories when one of them is refused, in either order", () => {
    const fragment = item("Expedition Logbook", "Journal", "MapFragment");
    const logbook = item("Expedition Logbook", "Journal", "ExpeditionLogbook");
    // The data of commit 66029a3 write the logbook first, then the fragment.
    for (const pairs of [
      [logbook, fragment],
      [fragment, logbook],
    ])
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

  it("takes the French names of the game, not those of before a patch", () => {
    const pairs = [
      item("Dark Blade", "Dark Blade", "One Hand Sword"),
      item("Clamping Trap", "Piège à mâchoires", "TrapTool"),
      item("Jaw Trap", "Jaw Trap", "TrapTool"),
      item("Torment Jacket", "Veste de tourment", "Body Armour"),
      gem("Fist Of Kalguur", "Poing"),
    ];
    const gameNames = new Map(input([]).gameNames)
      .set("dark blade", new Set(["Lame sombre"]))
      .set("clamping trap", new Set(["Piège mordant"]))
      .set("jaw trap", new Set(["Piège à mâchoires"]))
      .set("fist of kalguur", new Set(["Poing de Kalguur"]))
      .set("gold", new Set(["Or"]))
      .set("reckoner jacket", new Set(["Veste de justicier"]));
    const neverSinkNames = new Set(["Fist of Kalguur", "Gold"]);
    const { table, report, magicBases } = buildBaseTable(
      input(pairs, { gameNames, neverSinkNames }),
    );
    expect(table.bases.filter(([name]) => !name.startsWith("Filler"))).toEqual([
      ["Clamping Trap", "Piège mordant"],
      ["Dark Blade", "Lame sombre"],
      ["Fist of Kalguur", "Poing de Kalguur"],
      ["Gold", "Or"],
      ["Jaw Trap", "Piège à mâchoires"],
      // Renamed by the patch: the export has it under its new name alone, which isn't an item yet.
      ["Torment Jacket", "Veste de tourment"],
    ]);
    expect(report.notInGame).toEqual(["Torment Jacket"]);
    expect(report.frenchChanged).toEqual([
      {
        english: "Clamping Trap",
        from: ["Piège à mâchoires"],
        to: ["Piège mordant"],
      },
      { english: "Dark Blade", from: ["Dark Blade"], to: ["Lame sombre"] },
      { english: "Fist of Kalguur", from: ["Poing"], to: ["Poing de Kalguur"] },
      { english: "Jaw Trap", from: ["Jaw Trap"], to: ["Piège à mâchoires"] },
    ]);
    expect(report.englishOnly).toBe(0);
    // The check of the affixes writes the names of the table.
    expect(magicBases.fr).toContainEqual({
      english: "Dark Blade",
      name: "Lame sombre",
    });
    expect(magicBases.fr.some(({ name }) => name === "Dark Blade")).toBe(false);
  });

  it("keeps every French name the game gives a base", () => {
    const pairs = [item("Rune Helm", "Casque", "Helmet")];
    const gameNames = new Map(input([]).gameNames).set(
      "rune helm",
      new Set(["Casque runique", "Casque de rune"]),
    );
    expect(rowOf(pairs, "Rune Helm", { gameNames })).toEqual([
      ["Rune Helm", "Casque de rune"],
      ["Rune Helm", "Casque runique"],
    ]);
    const { report } = buildBaseTable(input(pairs, { gameNames }));
    expect(report.severalFrench).toEqual([
      { english: "Rune Helm", french: ["Casque de rune", "Casque runique"] },
    ]);
  });

  it("tells a French name the game also gives to a base the table doesn't have", () => {
    const pairs = [
      item("Reefsteel Greaves", "Grèves en acier récifal", "Boots"),
    ];
    const gameNames = new Map(input(pairs).gameNames).set(
      "runemastered reefsteel greaves",
      new Set(["Grèves en acier récifal"]),
    );
    const { table, report } = buildBaseTable(input(pairs, { gameNames }));
    expect(report.sharedWithUnknown).toEqual([
      {
        french: "Grèves en acier récifal",
        others: ["runemastered reefsteel greaves"],
      },
    ]);
    // Told, not added: the export holds bases the game doesn't have.
    expect(table.bases).toHaveLength(MINIMUM_BASES + 1);
  });

  it("leaves a base the game no longer has without a French name it gives to another", () => {
    const pairs = [
      item("Old Trap", "Piège à mâchoires", "TrapTool"),
      item("Jaw Trap", "Jaw Trap", "TrapTool"),
    ];
    const gameNames = new Map(input([]).gameNames).set(
      "jaw trap",
      new Set(["Piège à mâchoires"]),
    );
    const changes = { gameNames };
    expect(rowOf(pairs, "Old Trap", changes)).toEqual([["Old Trap", null]]);
    const { report } = buildBaseTable(input(pairs, changes));
    expect(report.englishOnly).toBe(1);
    expect(report.notInGame).toEqual(["Old Trap"]);
  });

  it("adds the new bases of the game Exiled Exchange 2 doesn't have yet, with their French name", () => {
    const pairs = [
      item("Reefsteel Greaves", "Grèves en acier récifal", "Boots"),
      item("Runeforged Helm", "Heaume runeforgé", "Helmet"),
    ];
    const gameNames = new Map(input(pairs).gameNames)
      .set(
        "runemastered reefsteel greaves",
        new Set(["Grèves en acier récifal"]),
      )
      .set("perfect coalesced essence", new Set(["Essence amalgamée parfaite"]))
      .set("runeforged named", new Set(["Nommé"]));
    const newBases = [
      "Perfect Coalesced Essence",
      "Runeforged Helm",
      "Runeforged Named",
      "Runemastered Reefsteel Greaves",
    ];
    // One Exiled Exchange 2 has, and one NeverSink names, are there already.
    const neverSinkNames = new Set(["Runeforged Named"]);
    const { table, report, magicBases } = buildBaseTable(
      input(pairs, { gameNames, newBases, neverSinkNames }),
    );
    expect(table.bases.filter(([name]) => !name.startsWith("Filler"))).toEqual([
      ["Perfect Coalesced Essence", "Essence amalgamée parfaite"],
      ["Reefsteel Greaves", "Grèves en acier récifal"],
      ["Runeforged Helm", "Heaume runeforgé"],
      ["Runeforged Named", "Nommé"],
      ["Runemastered Reefsteel Greaves", "Grèves en acier récifal"],
    ]);
    expect(report.addedFromGame).toEqual([
      "Perfect Coalesced Essence",
      "Runemastered Reefsteel Greaves",
    ]);
    // Both stand out for a French copy: nothing is read as another base any more.
    expect(report.ambiguousFrench).toHaveLength(1);
    expect(report.sharedWithUnknown).toEqual([]);
    // The gear may be magic, which the check of the affixes reads; what stacks may not.
    const magic = magicBases.en.map(({ english }) => english);
    expect(magic).toContain("Runemastered Reefsteel Greaves");
    expect(magic).not.toContain("Perfect Coalesced Essence");
  });

  it("adds NeverSink's names no data have, in English alone", () => {
    const changes = { neverSinkNames: new Set(["Gold", "Filler 3"]) };
    const { table, report } = buildBaseTable(input([], changes));
    expect(table.bases).toContainEqual(["Gold", null]);
    expect(report.addedFromNeverSink).toEqual([
      { name: "Gold", kind: "accepted" },
    ]);
    expect(report.englishOnly).toBe(1);
  });

  it("refuses a name added from NeverSink whose level or tier matters", () => {
    // After a patch, NeverSink may name a base before Exiled Exchange 2 has it.
    const refused = [
      "Waystone (Tier 17)",
      "Uncut Spirit Gem (Level 21)",
      "Uncut Support Gem",
      "Ritual Tablet",
      "Expedition Logbook",
      "Inscribed Ultimatum",
    ];
    const changes = { neverSinkNames: new Set([...refused, "Gold"]) };
    const { table, report } = buildBaseTable(input([], changes));
    for (const name of refused)
      expect(table.bases).toContainEqual([name, null, "levelled"]);
    expect(table.bases).toContainEqual(["Gold", null]);
    expect(report.addedFromNeverSink.map(({ kind }) => kind)).toEqual([
      "levelled",
      "accepted",
      "levelled",
      "levelled",
      "levelled",
      "levelled",
      "levelled",
    ]);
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

  it("keeps the names without the spaces around them", () => {
    const pairs = [item(" Divine Crown ", "Couronne divine ", "Helmet")];
    expect(rowOf(pairs, "Divine Crown")).toEqual([
      ["Divine Crown", "Couronne divine"],
    ]);
  });

  it("sorts in the order of the code points, whatever the locale", () => {
    const pairs = [
      item("axe", "hache", "One Hand Axe"),
      item("Zeal", "Zèle", "One Hand Axe"),
      item("Étoile", "Étoile filante", "Ring"),
    ];
    const names = buildBaseTable(input(pairs))
      .table.bases.map(([name]) => name)
      .filter((name) => !name.startsWith("Filler"));
    // `localeCompare` would give axe, Étoile, Zeal.
    expect(names).toEqual(["Zeal", "axe", "Étoile"]);
  });

  it("reads files with Windows line ends and blank lines", () => {
    const good = input([item("Divine Crown", "Couronne divine", "Helmet")]);
    const windows = (text: string) => text.replace(/\n/g, "\r\n") + "\r\n";
    const { table } = buildBaseTable({
      ...good,
      english: windows(good.english),
      french: windows(good.french),
    });
    expect(table).toEqual(buildBaseTable(good).table);
  });

  it("counts the French names written as the English one", () => {
    const pairs = [item("Claymore", "Claymore", "Two Hand Sword")];
    expect(buildBaseTable(input(pairs)).report.frenchAsEnglish).toBe(1);
  });

  it("gives the bases a magic item can have, for the check of the affixes", () => {
    const pairs = [
      item("Chain Mail", "Cotte de mailles", "Body Armour"),
      item("Chaos Orb", "Orbe du chaos", "Currency"),
      item("Omen of Chance", "Présage de chance", "Omen"),
      item("Soul Core of Tacati", "Noyau de Tacati", "SoulCore"),
      item("Uncut Skill Gem", "Gemme brute", "UncutSkillGem"),
      item("Waystone (Tier 1)", "Pierre (Palier 1)", "Map"),
      // A base of two categories may be magic when one of them is.
      item("Ornate Buckler", "Bocle orné", "Currency"),
      item("Ornate Buckler", "Bocle orné", "Buckler"),
      gem("Amanamu's Tithe", "Dîme d'Amanamu"),
    ];
    const changes = {
      neverSinkNames: new Set(["Amanamu's Tithe", "Ancient Gauntlets"]),
    };
    const { magicBases } = buildBaseTable(input(pairs, changes));
    const english = magicBases.en
      .map(({ name }) => name)
      .filter((name) => !name.startsWith("Filler"));
    expect(english.sort()).toEqual([
      "Ancient Gauntlets",
      "Chain Mail",
      "Ornate Buckler",
      "Waystone (Tier 1)",
    ]);
    expect(magicBases.fr).toContainEqual({
      english: "Chain Mail",
      name: "Cotte de mailles",
    });
    expect(magicBases.fr.some(({ english }) => english === "Chaos Orb")).toBe(
      false,
    );
  });

  it("states its source, NeverSink's version, the licence and the rights", () => {
    const { table } = buildBaseTable(input([]));
    expect(table.source).toEqual({
      repository: "r",
      commit: "c",
      files: ["en", "fr"],
    });
    expect(table.french).toEqual(GAME_SOURCE);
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
      const gameSource = { ...GAME_SOURCE, license: "All rights reserved" };
      expect(() => buildBaseTable(input(pairs, { gameSource }))).toThrow(
        /licence of the RePoE fork is no longer the MIT licence/,
      );
    });

    it("on too many bases the game doesn't have: an export cut short", () => {
      const { gameNames } = input([]);
      const without = (count: number) => ({
        gameNames: new Map([...gameNames].slice(count)),
      });
      expect(() =>
        buildBaseTable(input([], without(MAXIMUM_NOT_IN_GAME + 1))),
      ).toThrow(/51 bases aren't in the RePoE fork, more than 50/);
      expect(() =>
        buildBaseTable(input([], without(MAXIMUM_NOT_IN_GAME))),
      ).not.toThrow();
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

    it("on a name made of spaces alone", () => {
      expect(() =>
        buildBaseTable(input([item("Divine Crown", "   ", "Helmet")])),
      ).toThrow(/an item has no English or French name/);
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

    it("on too many of NeverSink's names to add: data cut short", () => {
      const names = Array.from(
        { length: MAXIMUM_ADDED_FROM_NEVERSINK + 1 },
        (_, index) => `Missing ${index}`,
      );
      expect(() =>
        buildBaseTable(input(pairs, { neverSinkNames: new Set(names) })),
      ).toThrow(/more than 50: a file of Exiled Exchange 2 is cut short/);
      expect(() =>
        buildBaseTable(
          input(pairs, { neverSinkNames: new Set(names.slice(1)) }),
        ),
      ).not.toThrow();
    });

    it("on too many French names left in English: a translation lost", () => {
      const swords = (count: number, french: string) =>
        Array.from({ length: count }, (_, index) =>
          item(`Sword ${index}`, `${french} ${index}`, "One Hand Sword"),
        );
      const tooMany = MAXIMUM_FRENCH_AS_ENGLISH + 1;
      const stop = /more than 30: the French base items of the RePoE fork/;
      expect(() => buildBaseTable(input(swords(tooMany, "Sword")))).toThrow(
        stop,
      );
      expect(() =>
        buildBaseTable(input(swords(tooMany - 1, "Sword"))),
      ).not.toThrow();
      // Counted on the names of the game, whatever Exiled Exchange 2 writes.
      const { gameNames: english } = input(swords(tooMany, "Sword"));
      const { gameNames: translated } = input(swords(tooMany, "Épée"));
      expect(() =>
        buildBaseTable(input(swords(tooMany, "Épée"), { gameNames: english })),
      ).toThrow(stop);
      expect(() =>
        buildBaseTable(
          input(swords(tooMany, "Sword"), { gameNames: translated }),
        ),
      ).not.toThrow();
    });

    it("on two sources that name too many bases otherwise: another language, or names that slipped", () => {
      const { gameNames } = input([]);
      const renamed = (count: number) => ({
        gameNames: new Map(
          [...gameNames].map(([name, names], index) => [
            name,
            index < count ? new Set([`Füllung ${index}`]) : names,
          ]),
        ),
      });
      expect(() =>
        buildBaseTable(input([], renamed(MAXIMUM_FRENCH_CHANGED + 1))),
      ).toThrow(/301 bases have another French name in the RePoE fork/);
      expect(() =>
        buildBaseTable(input([], renamed(MAXIMUM_FRENCH_CHANGED))),
      ).not.toThrow();
    });

    it("on fewer bases than its minimum, counted as bases, not as lines", () => {
      // 1,001 bases of two French names each: 2,002 lines, but half the bases.
      const pairs = Array.from({ length: 1001 }, (_, index) => [
        ...item(`Base ${index}`, `Base ${index} a`, "Helmet"),
        ...item(`Base ${index}`, `Base ${index} b`, "Helmet"),
      ]);
      const text = (side: 0 | 1) =>
        pairs
          .flatMap((four) => [four[side], four[side + 2]])
          .map((line) => JSON.stringify(line))
          .join("\n");
      const good = input([]);
      expect(() =>
        buildBaseTable({ ...good, english: text(0), french: text(1) }),
      ).toThrow(/holds 1001 bases, fewer than 2000/);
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

describe("readGameNames", () => {
  const base = (name: string) => ({ name, tags: ["default"] });

  it("matches the names of the two languages by the id of the base", () => {
    const names = readGameNames(
      {
        a: base("Runeforged Helm"),
        b: base("Fist Of Kalguur "),
        c: base("Runeforged Helm"),
        d: base(""),
        e: base("Not translated"),
      },
      {
        c: base("Casque runeforgé"),
        a: base("Heaume runeforgé"),
        b: base("Poing de Kalguur "),
        d: base(""),
        e: base(" "),
      },
    );
    expect(names).toEqual(
      new Map([
        ["runeforged helm", new Set(["Heaume runeforgé", "Casque runeforgé"])],
        ["fist of kalguur", new Set(["Poing de Kalguur"])],
      ]),
    );
  });

  it("reads the files of the fork: two names for one base, and a base without a name", () => {
    // From repoe-fork/poe2 at a81cb43 (the game 1.0.1.2.2, 2026-12-27), some of their fields.
    const body = "Metadata/Items/Armours/BodyArmours/FourBodyStr2Verisium";
    const nameless = "Metadata/Items/MapFragments/RiteOfTheNamelessFragment";
    const armour = { domain: "item", item_class: "Body Armour" };
    const names = readGameNames(
      {
        [body]: { ...armour, name: "Runeforged Fur Plate" },
        [`${body}Unique1`]: { ...armour, name: "Runeforged Fur Plate" },
        [nameless]: { name: "" },
      },
      {
        [body]: { ...armour, name: "Plastron en fourrure runeforgée" },
        [`${body}Unique1`]: {
          ...armour,
          name: "Plastron en fourrure runeforgé",
        },
        [nameless]: { name: "" },
      },
    );
    expect(names).toEqual(
      new Map([
        [
          "runeforged fur plate",
          new Set([
            "Plastron en fourrure runeforgée",
            "Plastron en fourrure runeforgé",
          ]),
        ],
      ]),
    );
  });

  it("stops on files that aren't the same bases, or without their names", () => {
    const one = { a: base("Ring") };
    expect(() =>
      readGameNames(one, { a: base("Bague"), b: base("Anneau") }),
    ).toThrow(/aren't the same bases/);
    expect(() => readGameNames(one, {})).toThrow(/aren't the same bases/);
    expect(() => readGameNames(one, { b: base("Bague") })).toThrow(
      /aren't the same bases/,
    );
    expect(() => readGameNames([], one)).toThrow(
      /English base items aren't an object/,
    );
    expect(() => readGameNames(one, null)).toThrow(
      /French base items aren't an object/,
    );
    expect(() => readGameNames(one, { a: { tags: [] } })).toThrow(
      /French base item a has no name/,
    );
  });
});

describe("readNewBases", () => {
  it("takes the runeforged and runemastered gear, and the two essences, nothing else", () => {
    expect(
      readNewBases({
        a: { name: "Runemastered Garment", item_class: "Body Armour" },
        b: { name: "Runeforged Shortsword ", item_class: "One Hand Sword" },
        c: { name: "Runeforged Shortsword", item_class: "One Hand Sword" },
        d: { name: "Runeforged Blades", item_class: "Active Skill Gem" },
        e: { name: "Perfect Coalesced Essence", item_class: "Currency" },
        // The first Path of Exile, and a test of the game.
        f: { name: "Orb of Alteration", item_class: "StackableCurrency" },
        g: { name: "[DNT] Aged Axe", item_class: "One Hand Axe" },
        h: { name: "", item_class: "HiddenItem" },
        i: { name: "Runeforged Nothing" },
      }),
    ).toEqual([
      "Perfect Coalesced Essence",
      "Runeforged Shortsword",
      "Runemastered Garment",
    ]);
  });
});

describe("isOlderVersion", () => {
  it("compares the versions of the game number by number", () => {
    expect(isOlderVersion("1.0.0.5.3", "1.0.1.2.2")).toBe(true);
    expect(isOlderVersion("1.0.1.2.2", "1.0.0.5.3")).toBe(false);
    expect(isOlderVersion("1.0.1.2.2", "1.0.1.2.2")).toBe(false);
    // Numbers, not letters; and a number left out is a zero.
    expect(isOlderVersion("1.0.9", "1.0.10")).toBe(true);
    expect(isOlderVersion("1.0.10", "1.0.9")).toBe(false);
    expect(isOlderVersion("1.0", "1.0.1")).toBe(true);
    expect(isOlderVersion("1.0.1", "1.0")).toBe(false);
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
