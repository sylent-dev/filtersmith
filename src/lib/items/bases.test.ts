import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { parseFilter } from "../parser/parse";
import { listNamesRead } from "../parser/names";
import baseVersion from "../base/version.json";
import data from "./exiled-exchange-2/bases.json";
import {
  baseInName,
  basesNamed,
  keyOf,
  loadBaseTable,
  normalise,
  plainBase,
  readBaseTable,
  type Language,
} from "./bases";
import type { BaseTableData } from "./table";

const TABLE_DATA = data as unknown as BaseTableData;
const table = readBaseTable(TABLE_DATA);

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");

/** The English names a whole name gives. */
const englishOf = (language: Language, name: string) =>
  basesNamed(table, language, name).map((base) => base.english);

/** The English names of the base a name holds. */
const englishIn = (language: Language, name: string) =>
  baseInName(table, language, name)?.bases.map((base) => base.english);

describe("the table of the bases", () => {
  it("holds every base type the game reads in NeverSink's 7 files, as he writes it", () => {
    const missing = new Set<string>();
    for (const file of Object.keys(baseVersion.files)) {
      const names = listNamesRead(parseFilter(read(`../base/${file}`)));
      for (const name of names.baseTypes)
        if (!englishOf("en", name).includes(name)) missing.add(name);
    }
    expect([...missing]).toEqual([]);
  });

  it("was generated with NeverSink's base of src/lib/base/", () => {
    // After `npm run update:neversink`, run `npm run update:bases` again: the gems it keeps and
    // the names it adds are NeverSink's.
    expect(TABLE_DATA.neverSink).toBe(baseVersion.version);
  });

  it("carries the MIT licence of Exiled Exchange 2, the LICENSE next to it", () => {
    expect(TABLE_DATA.license).toBe(read("./exiled-exchange-2/LICENSE"));
    expect(TABLE_DATA.license).toMatch(/^MIT License/);
    expect(TABLE_DATA.source.repository).toBe(
      "https://github.com/Kvan7/Exiled-Exchange-2",
    );
    expect(TABLE_DATA.source.commit).toMatch(/^[0-9a-f]{40}$/);
  });

  it("carries the MIT licence of the RePoE fork, its file kept too, and the game it exported", () => {
    const { license, repository, commit, game } = TABLE_DATA.french;
    expect(license).toBe(read("./repoe-fork/LICENSE.txt"));
    expect(license).toMatch(/Permission is hereby granted, free of charge/);
    expect(repository).toBe("https://github.com/repoe-fork/poe2");
    expect(commit).toMatch(/^[0-9a-f]{40}$/);
    expect(game).toMatch(/^\d+(\.\d+)+$/);
  });

  it("stays within its budget: loaded when an item is pasted, not with the page", () => {
    const bytes = readFileSync(
      new URL("./exiled-exchange-2/bases.json", import.meta.url),
    );
    // 156 KB, 31.5 KB compressed at commits 66029a3 and a81cb43: a language more would add about 10 KB.
    expect(bytes.length).toBeLessThan(200_000);
    expect(gzipSync(bytes, { level: 9 }).length).toBeLessThan(35_000);
  });

  it("has no two names that differ by their case alone", () => {
    for (const language of ["en", "fr"] as const) {
      const spellings = new Map<string, Set<string>>();
      for (const row of TABLE_DATA.bases) {
        const name = language === "en" ? row[0] : row[1];
        if (name === null) continue;
        const key = keyOf(name);
        spellings.set(key, (spellings.get(key) ?? new Set()).add(name));
      }
      const clashes = [...spellings.values()].filter((set) => set.size > 1);
      expect(clashes).toEqual([]);
    }
  });

  it("has the French names of several bases, and the bases of several, read at its last update", () => {
    // One more after a patch makes two bases stand out for one item pasted: read why it is there
    // (`npm run update:bases` prints both lists) before it is written here.
    const several = (key: 0 | 1, value: 0 | 1) => {
      const values = new Map<string, Set<string>>();
      for (const row of TABLE_DATA.bases) {
        const [one, other] = [row[key], row[value]];
        if (one === null || other === null) continue;
        values.set(one, (values.get(one) ?? new Set()).add(other));
      }
      return [...values].filter(([, set]) => set.size > 1).map(([one]) => one);
    };
    expect(several(1, 0).sort()).toEqual([
      "Arbalète tendue",
      "Arc de protecteur",
      "Brassards raffinés",
      "Brassards raffinés runeforgés",
      "Fendoir allongé",
      "Grèves en acier récifal",
      "Habits en mailles",
      "Masse évasée",
      "Épée longue ornée",
    ]);
    expect(several(0, 1)).toEqual([
      "Runeforged Fur Plate",
      "Runeforged Gladiatorial Helm",
    ]);
  });

  it("is sorted and holds each line once", () => {
    const lines = TABLE_DATA.bases.map((row) => JSON.stringify(row));
    expect(new Set(lines).size).toBe(lines.length);
    const keys = TABLE_DATA.bases.map(([english, french]) => [
      english,
      french ?? "",
    ]);
    const sorted = [...keys].sort(([a, b], [c, d]) =>
      a < c ? -1 : a > c ? 1 : b < d ? -1 : b > d ? 1 : 0,
    );
    expect(keys).toEqual(sorted);
  });

  it("loads on demand", async () => {
    const loaded = await loadBaseTable();
    expect(loaded.en.size).toBe(table.en.size);
    expect(loaded.fr.size).toBe(table.fr.size);
    expect(await loadBaseTable()).toBe(loaded);
  });
});

describe("basesNamed", () => {
  it("reads a name the table has in English alone from an English client, never a French one", () => {
    // Added from NeverSink, where the data don't say how a French client writes it.
    const alone = readBaseTable({ ...TABLE_DATA, bases: [["Gold", null]] });
    expect(basesNamed(alone, "en", "Gold")).toHaveLength(1);
    expect(basesNamed(alone, "fr", "Gold")).toEqual([]);
  });

  it("reads the French names of the game since its patch 1.0.1", () => {
    // Online, before the table took its French names from the files of the game, each of these was
    // refused, or read as the base written beside it.
    for (const [french, english] of [
      // Seen in the owner's French client on 2026-12-27.
      ["Lame sombre", "Dark Blade"],
      ["Dague affûtée", "Honed Dagger"],
      ["Arc de guerre", "Warbow"],
      ["Épée du sanctuaire", "Sanctuary Sword"],
      ["Piège à mâchoires", "Jaw Trap"], // Clamping Trap
      ["Piège mordant", "Clamping Trap"],
      ["Or", "Gold"],
      ["Éclat d'alchimie", "Alchemy Shard"],
    ])
      expect(englishOf("fr", french)).toEqual([english]);
    // Flourished Longsword alone.
    expect(englishOf("fr", "Épée longue ornée")).toEqual([
      "Flourished Longsword",
      "Ornate Longsword",
    ]);
    // Brought by the patch, before Exiled Exchange 2 has them.
    expect(englishOf("fr", "Épée courte runeforgée")).toEqual([
      "Runeforged Shortsword",
    ]);
    expect(englishOf("en", "Runemastered Reckoner Jacket")).toEqual([
      "Runemastered Reckoner Jacket",
    ]);
    // The game names it as the plain one, which stood out alone.
    expect(englishOf("fr", "Grèves en acier récifal")).toEqual([
      "Reefsteel Greaves",
      "Runemastered Reefsteel Greaves",
    ]);
    // A name of before the patch, which the game no longer writes.
    expect(englishOf("fr", "Dark Blade")).toEqual([]);
  });

  it("turns a French name into the English one", () => {
    expect(englishOf("fr", "Targe de mammouth")).toEqual(["Mammoth Targe"]);
    expect(englishOf("fr", "Couronne divine runeforgée")).toEqual([
      "Runeforged Divine Crown",
    ]);
    expect(englishOf("fr", "Orbe de transmutation")).toEqual([
      "Orb of Transmutation",
    ]);
  });

  it("reads a name whatever its case and the spaces around it", () => {
    expect(englishOf("en", "  gothic QUARTERSTAFF ")).toEqual([
      "Gothic Quarterstaff",
    ]);
    expect(englishOf("fr", "TARGE DE MAMMOUTH")).toEqual(["Mammoth Targe"]);
  });

  it("reads a name whatever a copy changed on its way", () => {
    // The data write this one name with the curly apostrophe.
    expect(englishOf("fr", "Médaille d'Arjun")).toEqual(["Arjun's Medal"]);
    expect(englishOf("fr", "Médaille d’Arjun")).toEqual(["Arjun's Medal"]);
    // The same letter written as a letter and its accent (NFD).
    expect(englishOf("fr", "Targe de mammouth".normalize("NFD"))).toEqual([
      "Mammoth Targe",
    ]);
    expect(
      englishOf("fr", "Couronne divine runeforgée".normalize("NFD")),
    ).toEqual(["Runeforged Divine Crown"]);
    // A no-break space, two spaces.
    expect(englishOf("en", "Divine\u00a0Crown")).toEqual(["Divine Crown"]);
    expect(englishOf("en", "Divine  Crown")).toEqual(["Divine Crown"]);
    expect(englishIn("en", "Superior\u00a0Divine Crown")).toEqual([
      "Divine Crown",
    ]);
  });

  it("finds nothing for an empty name", () => {
    expect(englishOf("en", "")).toEqual([]);
    expect(englishOf("fr", "   ")).toEqual([]);
    expect(englishIn("fr", "   ")).toBeUndefined();
  });

  it("gives both bases of a French name of two", () => {
    expect(englishOf("fr", "Habits en mailles")).toEqual([
      "Chain Vestments",
      "Mail Vestments",
    ]);
  });

  it("knows nothing of a name of the other language, or unknown", () => {
    expect(englishOf("en", "Couronne divine")).toEqual([]);
    expect(englishOf("fr", "Divine Crown")).toEqual([]);
    expect(englishOf("en", "Not A Base")).toEqual([]);
  });

  it("knows NeverSink's names Exiled Exchange 2 doesn't have", () => {
    expect(englishOf("en", "Gold")).toEqual(["Gold"]);
    expect(englishOf("en", "Thaumaturgic Flux (Level 1)")).toEqual([
      "Thaumaturgic Flux (Level 1)",
    ]);
  });

  it("keeps the skill gems NeverSink names, not the others", () => {
    expect(englishOf("en", "Amanamu's Tithe")).toEqual(["Amanamu's Tithe"]);
    expect(englishOf("en", "Fist of Kalguur")).toEqual(["Fist of Kalguur"]);
    // The owner's skill gem, which doesn't drop.
    expect(englishOf("en", "Flame Wall")).toEqual([]);
    expect(englishOf("fr", "Mur de flammes")).toEqual([]);
  });

  it("tells the bases refused apart: their level or tier matters", () => {
    const kind = (language: Language, name: string) =>
      basesNamed(table, language, name).map((base) => base.kind);
    expect(kind("en", "Waystone (Tier 12)")).toEqual(["levelled"]);
    expect(kind("fr", "Pierre de téléportation (Palier 12)")).toEqual([
      "levelled",
    ]);
    expect(kind("en", "Uncut Skill Gem (Level 19)")).toEqual(["levelled"]);
    expect(kind("fr", "Gemme d'aptitude brute (Niveau 4)")).toEqual([
      "levelled",
    ]);
    expect(kind("en", "Irradiated Tablet")).toEqual(["levelled"]);
    expect(kind("en", "Expedition Logbook")).toEqual(["levelled"]);
    expect(kind("en", "Inscribed Ultimatum")).toEqual(["levelled"]);
    for (const name of [
      "Gothic Quarterstaff",
      "Ruby Ring",
      "Time-Lost Sapphire",
      "Ultimate Mana Flask",
      "Thawing Charm",
      "Orb of Transmutation",
      "Omen of Chance",
      "Gold",
      "Amphora Relic",
    ])
      expect(kind("en", name)).toEqual(["accepted"]);
  });
});

describe("baseInName", () => {
  // The names of the owner's copies, in English and French (1.0 included), as their line writes
  // them: a magic item, or a normal item with a word of quality.
  it.each([
    ["en", "Superior Divine Crown", ["Divine Crown"]],
    [
      "en",
      "Exceptional Skullcrusher Quarterstaff",
      ["Skullcrusher Quarterstaff"],
    ],
    ["en", "Crackling Temple Maul of the Brute", ["Temple Maul"]],
    ["en", "Analyst's Stone Charm of the Doctor", ["Stone Charm"]],
    ["en", "Bountiful Irradiated Tablet", ["Irradiated Tablet"]],
    ["en", "Emerald", ["Emerald"]],
    ["en", "Unset Ring", ["Unset Ring"]],
    ["fr", "Exceptionnelle Targe de mammouth", ["Mammoth Targe"]],
    [
      "fr",
      "Exceptionnel Bâton de combat d'écraseur de crânes",
      ["Skullcrusher Quarterstaff"],
    ],
    ["fr", "Piège en plomb Poli of Calamity", ["Lead Trap"]],
    ["fr", "Claymore Bourdonnante", ["Claymore"]],
    // Written by hand, with the prefix of the copy above: a base the patch 1.0.1 translated, whose
    // name starts with another base (`Épée courte`).
    ["fr", "Épée courte incandescente Bourdonnante", ["Molten Shortsword"]],
    ["fr", "Flacon de mana ultime Corsé de l'Opulant", ["Ultimate Mana Flask"]],
    ["fr", "Tablette irradiée Généreuse", ["Irradiated Tablet"]],
  ] as const)("%s: %s", (language, name, expected) => {
    expect(englishIn(language, name)).toEqual(expected);
  });

  it("takes the longest name the name holds", () => {
    // `Ring` and `Ruby Ring` are both bases.
    expect(englishOf("en", "Ring")).toEqual(["Ring"]);
    expect(englishIn("en", "Glowing Ruby Ring of the Fox")).toEqual([
      "Ruby Ring",
    ]);
    expect(englishIn("en", "Runeforged Divine Crown of Haste")).toEqual([
      "Runeforged Divine Crown",
    ]);
  });

  it("finds a name between spaces only, not inside a word", () => {
    expect(englishIn("en", "Ringing Bell")).toBeUndefined();
    expect(englishIn("en", "Glowing Rings")).toBeUndefined();
    expect(englishIn("en", "Glowing Earring")).toBeUndefined();
    expect(englishIn("en", "Nothing here")).toBeUndefined();
  });

  it("takes a French prefix for a prefix: the game writes it with a capital", () => {
    // `Cotte de mailles funeste` is Death Mail; `Funeste` is a prefix of the game.
    expect(englishIn("fr", "Cotte de mailles Funeste du Renard")).toEqual([
      "Chain Mail",
    ]);
    expect(englishIn("fr", "Cotte de mailles funeste du Renard")).toEqual([
      "Death Mail",
    ]);
    expect(englishIn("fr", "Cotte de mailles Ancestrale")).toEqual([
      "Chain Mail",
    ]);
    expect(englishIn("fr", "Bague Prismatique de la Brute")).toEqual(["Ring"]);
    expect(englishIn("fr", "Bague prismatique de la Brute")).toEqual([
      "Prismatic Ring",
    ]);
    expect(englishIn("fr", "Épée courte Runique")).toEqual(["Shortsword"]);
  });

  it("leaves the case aside only when no name is there with its capitals", () => {
    expect(englishIn("fr", "cotte de mailles funeste du renard")).toEqual([
      "Death Mail",
    ]);
    expect(englishIn("en", "crackling temple maul of the brute")).toEqual([
      "Temple Maul",
    ]);
  });

  it("reads a prefix that writes another base with the start of the base", () => {
    // Review of step 6d-2: the longest name anywhere read these as a currency and a helmet.
    expect(englishIn("en", "Sanguine Iron Ring of the Fox")).toEqual([
      "Iron Ring",
    ]);
    expect(englishIn("en", "Sanguine Iron Ring")).toEqual(["Iron Ring"]);
    expect(englishIn("en", "Sanguine Iron Cuirass")).toEqual(["Iron Cuirass"]);
    expect(englishIn("en", "Heavy Crown Mace of the Brute")).toEqual([
      "Crown Mace",
    ]);
    expect(englishIn("en", "Heavy Crown Mace")).toEqual(["Crown Mace"]);
    // Typed by hand: where the game writes it in lower case, before anywhere with the capitals.
    expect(englishIn("en", "sanguine iron ring of the fox")).toEqual([
      "Iron Ring",
    ]);
  });

  it("reads the names whose suffix doesn't start with of", () => {
    expect(englishIn("en", "Emerald Deepening")).toEqual(["Emerald"]);
    expect(englishIn("en", "Time-Lost Diamond Sadistic")).toEqual([
      "Time-Lost Diamond",
    ]);
    expect(englishIn("en", "Prospero's Coin - Reaper")).toEqual([
      "Prospero's Coin",
    ]);
    expect(englishIn("en", "Mark of Silas")).toEqual(["Mark of Silas"]);
    expect(englishIn("en", "emerald deepening")).toEqual(["Emerald"]);
    // Anywhere, with the capitals first too.
    expect(englishIn("fr", "Joyau Cotte de mailles Funeste")).toEqual([
      "Chain Mail",
    ]);
  });

  it("takes the longer English name: the prefix it would hold never rolls on the shorter base", () => {
    for (const name of [
      "Prismatic Ring",
      "Mnemonic Ring",
      "Sapphire Ring",
      "Breach Ring",
      "Runic Shortsword",
    ])
      expect(englishIn("en", `${name} of the Fox`)).toEqual([name]);
  });

  it("gives the name found as the table writes it", () => {
    expect(baseInName(table, "fr", "Claymore Bourdonnante")?.name).toBe(
      "Claymore",
    );
  });
});

describe("baseInName, on a table of its own", () => {
  const small = readBaseTable({
    ...TABLE_DATA,
    bases: [
      ["Ring", "Bague"],
      ["Gold Ring", "Bague en or"],
      ["Iron Ring", "Bague de fer"],
      ["Emerald", "Émeraude"],
    ],
  });
  const found = (language: Language, name: string) =>
    baseInName(small, language, name)?.name;

  it("looks past a name found inside a word for the same name further on", () => {
    expect(found("fr", "Baguette Bague")).toBe("Bague");
    expect(found("en", "Ringing Ring")).toBe("Ring");
  });

  it("takes the English name that ends the name, or comes before of", () => {
    expect(found("en", "Gold Ring Iron Ring")).toBe("Iron Ring");
    expect(found("en", "Iron Ring Gold Ring of the Fox")).toBe("Gold Ring");
  });

  it("takes the French name that opens the name", () => {
    expect(found("fr", "Bague de fer Bague en or")).toBe("Bague de fer");
    expect(found("fr", "bague de fer bague en or")).toBe("Bague de fer");
  });

  it("looks anywhere when no name is in its place, the first of the same length", () => {
    // A suffix of the jewels that doesn't start with `of`.
    expect(found("en", "Gold Ring Iron Ring Deepening")).toBe("Gold Ring");
    expect(found("en", "Iron Ring Gold Ring Deepening")).toBe("Iron Ring");
    expect(found("fr", "Joyau Bague en or")).toBe("Bague en or");
  });

  it("takes a space alone as the end of a word, not a hyphen or an apostrophe", () => {
    expect(found("en", "Time-Emerald")).toBeUndefined();
    expect(found("en", "Emerald-Lost")).toBeUndefined();
    expect(found("fr", "Bijou d'Émeraude")).toBeUndefined();
    expect(found("fr", "Émeraude'")).toBeUndefined();
    expect(found("en", "Lost Emerald")).toBe("Emerald");
  });
});

describe("baseInName, with the names of the table normalised", () => {
  it("compares a name of the data with its capitals once normalised", () => {
    const small = readBaseTable({
      ...TABLE_DATA,
      bases: [
        ["Gold Band", "Bague d’or"],
        ["Doom Band", "Bague d’or funeste"],
      ],
    });
    expect(baseInName(small, "fr", "Bague d'or Funeste")?.bases).toEqual([
      { english: "Gold Band", kind: "accepted" },
    ]);
  });
});

describe("normalise", () => {
  it("keeps the capitals, and folds what a copy may change", () => {
    expect(normalise("  Médaille\u00a0d’Arjun ")).toBe("Médaille d'Arjun");
    expect(normalise("e\u0301")).toBe("é");
    expect(keyOf("Targe De Mammouth")).toBe("targe de mammouth");
  });
});

describe("plainBase", () => {
  it("gives the base a runeforged item is made from", () => {
    expect(plainBase(table, "Runeforged Divine Crown")?.english).toBe(
      "Divine Crown",
    );
  });

  it("finds it for almost every runeforged and runemastered name", () => {
    const rune = [...table.en.values()]
      .flatMap((entry) => entry.bases)
      .filter((base) => /^Rune(forged|mastered) /.test(base.english));
    const without = rune.filter((base) => !plainBase(table, base.english));
    expect(rune.length).toBe(769);
    expect(without.map((base) => base.english).sort()).toEqual([
      // A skill gem, which NeverSink names.
      "Runeforged Blades",
      "Runeforged Elegant Focus",
      // Its plain base comes from an ascendancy: neither source of the bases has it.
      "Runeforged Fists of Stone",
      "Runeforged Magus Focus",
      "Runemastered Torment Jacket",
      "Runemastered Verisium Cuffs",
    ]);
  });

  it("gives nothing for a base that isn't runeforged", () => {
    expect(plainBase(table, "Divine Crown")).toBeUndefined();
    expect(plainBase(table, "Runeforged Nothing")).toBeUndefined();
    expect(plainBase(table, "RuneforgedDivine Crown")).toBeUndefined();
    expect(plainBase(table, "RunemasteredDivine Crown")).toBeUndefined();
  });
});
