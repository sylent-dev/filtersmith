import { describe, expect, it } from "vitest";
import {
  checkAffixes,
  formsOf,
  LIMITS,
  MAXIMUM_FRENCH_FORMS_AS_ENGLISH,
  MINIMUM_FORMS,
  readAffixes,
  readGameBases,
  rollsOn,
  simulate,
  type Affixes,
  type CheckInput,
  type GameBase,
  type Limits,
  type Modifier,
} from "./affixes";
import { readBaseTable } from "./bases";
import TABLE_DATA from "./exiled-exchange-2/bases.json";
import type { BaseTableData } from "./table";

const mod = (
  name: string,
  generation_type: string,
  spawn_weights: Modifier["spawn_weights"] = [{ tag: "default", weight: 1 }],
  domain = "item",
): Modifier => ({ name, generation_type, domain, spawn_weights });

/** Enough filler affixes for a file of modifiers of either language to pass its minimum. */
const filler = (weight = 1) =>
  Object.fromEntries(
    Array.from({ length: MINIMUM_FORMS.fr }, (_, index) => [
      `Filler${index}`,
      mod(`Filler ${index}`, "prefix", [{ tag: "default", weight }]),
    ]),
  );
const FILLER = filler();

const ring: GameBase = {
  tags: new Set(["ring", "default"]),
  domains: new Set(["item"]),
};

describe("formsOf", () => {
  it("reads one name, or each gender and number of a French one", () => {
    expect(formsOf("of the Fox")).toEqual(["of the Fox"]);
    expect(
      formsOf(
        "<if:MS>{Corsé}<elif:FS>{Corsée}<elif:MP>{Corsés}<elif:FP>{Corsées}",
      ),
    ).toEqual(["Corsé", "Corsée", "Corsés", "Corsées"]);
    expect(
      formsOf(
        "<if:MS>{Funeste}<elif:FS>{Funeste}<elif:MP>{Funestes}<elif:FP>{Funestes}",
      ),
    ).toEqual(["Funeste", "Funestes"]);
  });

  it("normalises each form as the field normalises a name", () => {
    // 10 French forms of the fork end with a space (`Brûlant `).
    expect(formsOf("<if:MS>{Brûlant }<elif:FS>{Brûlante}")).toEqual([
      "Brûlant",
      "Brûlante",
    ]);
    expect(formsOf("de l’Opulant")).toEqual(["de l'Opulant"]);
  });

  it("stops on a name of genders it can't read", () => {
    expect(() => formsOf("<if:MS>Corsé")).toThrow(/has no form/);
  });
});

describe("readAffixes", () => {
  const forms = (affixes: Affixes, side: "prefix" | "suffix") =>
    new Map(affixes[side].map(({ form, mods }) => [form, mods]));

  it("keeps the prefixes and suffixes by each of their forms, and nothing else", () => {
    const read = readAffixes(
      {
        ...FILLER,
        Flask1: mod("<if:MS>{Corsé}<elif:FS>{Corsée}", "prefix"),
        Flask2: mod("de l'Opulant", "suffix"),
        Unique1: mod("Pyromantique", "unique"),
        Nameless: mod("", "prefix"),
        Formless: mod("<if:MS>{ }<elif:FS>{Sombre}", "prefix"),
      },
      "fr",
    );
    expect(forms(read, "prefix").get("Corsée")).toHaveLength(1);
    expect(forms(read, "suffix").get("de l'Opulant")).toHaveLength(1);
    expect(forms(read, "prefix").has("Pyromantique")).toBe(false);
    expect(forms(read, "prefix").has("")).toBe(false);
    expect(forms(read, "prefix").has("Sombre")).toBe(true);
  });

  it("keeps every modifier of a form", () => {
    const read = readAffixes(
      { ...FILLER, A: mod("Runic", "prefix"), B: mod("Runic ", "prefix") },
      "en",
    );
    expect(forms(read, "prefix").get("Runic")).toHaveLength(2);
  });

  it("stops on a file it doesn't read", () => {
    expect(() => readAffixes([], "en")).toThrow(/aren't an object/);
    expect(() =>
      readAffixes({ ...FILLER, Bad: { name: "Runic" } }, "en"),
    ).toThrow(
      /modifier Bad has no name, generation type, domain or spawn weights/,
    );
    const noDomain: Record<string, unknown> = { ...mod("Runic", "prefix") };
    delete noDomain.domain;
    expect(() => readAffixes({ ...FILLER, Bad: noDomain }, "en")).toThrow(
      /modifier Bad/,
    );
    expect(() =>
      readAffixes(
        {
          ...FILLER,
          Bad: { ...mod("Runic", "prefix"), spawn_weights: [{ tag: 1 }] },
        },
        "en",
      ),
    ).toThrow(/modifier Bad/);
  });

  it("stops on a file cut short, with the minimum of its language", () => {
    const keep = (count: number) =>
      Object.fromEntries(Object.entries(FILLER).slice(0, count));
    expect(() => readAffixes(keep(MINIMUM_FORMS.en), "en")).not.toThrow();
    expect(() => readAffixes(keep(MINIMUM_FORMS.en - 1), "en")).toThrow(
      /1799 forms of prefixes and suffixes, fewer than 1800/,
    );
    expect(() => readAffixes(keep(MINIMUM_FORMS.fr), "fr")).not.toThrow();
    expect(() => readAffixes(keep(MINIMUM_FORMS.fr - 1), "fr")).toThrow(
      /fewer than 3000/,
    );
  });

  it("stops on spawn weights of the equipment lost", () => {
    const withWeight = MINIMUM_FORMS.fr * 0.4;
    const some = Object.fromEntries(
      Object.entries(FILLER).map(([id, one], index) => [
        id,
        index < withWeight ? one : { ...one, spawn_weights: [] },
      ]),
    );
    expect(() => readAffixes(some, "fr")).not.toThrow();
    const fewer = {
      ...some,
      Filler0: { ...FILLER.Filler0, spawn_weights: [] },
    };
    expect(() => readAffixes(fewer, "fr")).toThrow(
      /Only 1199 of the 3000 fr prefixes and suffixes of the equipment have a positive weight/,
    );
    expect(() => readAffixes(filler(0), "en")).toThrow(/positive weight/);
    // The modifiers of another domain don't count.
    const others = Object.fromEntries(
      Array.from({ length: MINIMUM_FORMS.fr }, (_, index) => [
        `Monster${index}`,
        mod(`Monster ${index}`, "suffix", [], "monster"),
      ]),
    );
    expect(() => readAffixes({ ...some, ...others }, "fr")).not.toThrow();
  });
});

describe("readGameBases", () => {
  it("gives a name of several bases the tags and domains of them all", () => {
    const bases = readGameBases({
      A: { name: "Ring", tags: ["ring", "default"], domain: "item" },
      B: { name: "Ring", tags: ["unique_only"], domain: "misc" },
    });
    const one = bases.get("Ring")!;
    expect([...one.tags].sort()).toEqual(["default", "ring", "unique_only"]);
    expect([...one.domains].sort()).toEqual(["item", "misc"]);
  });

  it("stops on a base without its name, domain or tags", () => {
    expect(() => readGameBases([])).toThrow(/aren't an object/);
    expect(() =>
      readGameBases({ A: { name: "Ring", domain: "item" } }),
    ).toThrow(/base item A has no name, domain or tags/);
    // Tags emptied would tell an affix never rolls where the data are lost.
    expect(() =>
      readGameBases({ A: { name: "Ring", tags: [], domain: "item" } }),
    ).toThrow(/base item A/);
    expect(() =>
      readGameBases({ A: { name: "Ring", tags: ["ring"] } }),
    ).toThrow(/base item A/);
    expect(() => readGameBases({ A: null })).toThrow(/base item A/);
  });
});

describe("rollsOn", () => {
  const prismatic = mod("Prismatic", "prefix", [
    { tag: "strjewel", weight: 1 },
    { tag: "ring", weight: 0 },
    { tag: "default", weight: 1 },
  ]);
  const base = (...tags: string[]): GameBase => ({
    tags: new Set(tags),
    domains: new Set(["item"]),
  });

  it("reads the first of its spawn weights whose tag the base has", () => {
    expect(rollsOn(prismatic, base("strjewel", "default"))).toBe(true);
    expect(rollsOn(prismatic, base("ring", "default"))).toBe(false);
    expect(rollsOn(prismatic, base("amulet", "default"))).toBe(true);
    expect(rollsOn(prismatic, base("amulet"))).toBe(false);
  });

  it("rolls only on a base of its domain", () => {
    const divine = mod("Divine", "prefix", undefined, "ultimatum_key");
    expect(rollsOn(divine, ring)).toBe(false);
    expect(rollsOn({ ...divine, domain: "item" }, ring)).toBe(true);
  });
});

describe("simulate and checkAffixes", () => {
  const table = readBaseTable({
    ...(TABLE_DATA as unknown as BaseTableData),
    bases: [
      ["Ring", "Bague"],
      ["Gold Ring", "Bague en or"],
      ["Iron Ring", "Bague de fer"],
      ["Sanguine Iron", "Fer sanguin"],
      ["Bigger", "Plus grand"],
      ["Chain Mail", "Cotte de mailles"],
      ["Death Mail", "Cotte de mailles funeste"],
      ["Royal Ring", "Bague Dorée royale"],
    ],
  });
  const gameBases = new Map<string, GameBase>([
    ["Ring", ring],
    ["Iron Ring", ring],
    ["Chain Mail", ring],
  ]);
  // The limits of the real data, left out but in their own tests.
  const NO_LIMITS: Limits = {
    names: { en: 0, fr: 0 },
    domainsWithAffixes: [],
    unknownBases: Infinity,
  };
  const affix = (form: string, ...mods: Modifier[]) => ({
    form,
    mods: mods.length > 0 ? mods : [mod(form, "prefix")],
  });
  const never = mod("Gold", "prefix", [{ tag: "ring", weight: 0 }]);
  const input = (
    en: Partial<Affixes>,
    fr: Partial<Affixes> = {},
    magic: CheckInput["magicBases"] = {
      en: [
        { english: "Ring", name: "Ring" },
        { english: "Iron Ring", name: "Iron Ring" },
      ],
      fr: [
        { english: "Ring", name: "Bague" },
        { english: "Chain Mail", name: "Cotte de mailles" },
      ],
    },
  ): CheckInput => ({
    table,
    magicBases: magic,
    affixes: {
      en: { prefix: [], suffix: [], ...en },
      fr: { prefix: [], suffix: [], ...fr },
    },
    gameBases,
  });

  it("writes each name with one affix in the order of the language", () => {
    const { names, misread } = simulate(
      input(
        { prefix: [affix("Sanguine")], suffix: [affix("of the Fox")] },
        { prefix: [affix("Funeste")], suffix: [affix("du Renard")] },
      ),
    );
    // In English, a suffix with `of` adds no name with both: two bases, two affixes each.
    expect(names).toEqual({ en: 4, fr: 4 });
    // `Sanguine Iron Ring` holds the currency `Sanguine Iron`, and `Cotte de mailles Funeste`
    // the name of Death Mail in lower case: each is read as its base.
    expect(misread).toEqual([]);
  });

  it("stops on a name read as another base, in English", () => {
    const stops = input({ prefix: [affix("Gold")] });
    expect(simulate(stops).misread).toEqual([
      { language: "en", written: "Gold Ring", base: "Ring", read: "Gold Ring" },
    ]);
    expect(() => checkAffixes(stops, NO_LIMITS)).toThrow(
      /Gold Ring \(en: Ring, read Gold Ring\)/,
    );
    // Not when the prefix never rolls on the base.
    expect(
      checkAffixes(input({ prefix: [affix("Gold", never)] }), NO_LIMITS)
        .misread,
    ).toEqual([]);
  });

  it("stops on a name read as another base, in French", () => {
    const stops = input({}, { prefix: [affix("funeste")] });
    expect(() => checkAffixes(stops, NO_LIMITS)).toThrow(
      /Cotte de mailles funeste \(fr: Chain Mail, read Cotte de mailles funeste\)/,
    );
  });

  it("writes the names with two affixes where the reading could differ", () => {
    // In English, a suffix without `of`: `Bigger Ring Deepening` holds the longer `Bigger`.
    const english = input({
      prefix: [affix("Bigger")],
      suffix: [affix("Deepening"), affix("of the Fox")],
    });
    expect(simulate(english).misread.map(({ written }) => written)).toEqual([
      "Bigger Ring Deepening",
    ]);
    // In French, a prefix that starts a longer base after this one: `Bague Dorée royale`.
    const french = input(
      {},
      { prefix: [affix("Dorée"), affix("Funeste")], suffix: [affix("royale")] },
    );
    expect(simulate(french).misread.map(({ written }) => written)).toEqual([
      "Bague Dorée royale",
    ]);
    // Three names with one affix for each of the two bases, and Bague with Dorée and royale.
    expect(simulate(french).names.fr).toBe(7);
  });

  it("goes on with a few magic bases the fork doesn't know, and names them", () => {
    // Unknown in both languages, each counted once; the bases it knows are still checked.
    const unknown = (count: number) => {
      const names = Array.from({ length: count }, (_, at) => `New Ring ${at}`);
      const bases = names.map((name) => ({ english: name, name }));
      return input(
        { prefix: [affix("Sanguine")] },
        {},
        { en: [{ english: "Ring", name: "Ring" }, ...bases], fr: bases },
      );
    };
    const limits: Limits = { ...NO_LIMITS, unknownBases: LIMITS.unknownBases };
    expect(LIMITS.unknownBases).toBe(5);
    const { unknown: named, names } = checkAffixes(unknown(5), limits);
    expect(named).toEqual([0, 1, 2, 3, 4].map((at) => `New Ring ${at}`));
    expect(names).toEqual({ en: 1, fr: 0 });
    expect(checkAffixes(unknown(0), limits).unknown).toEqual([]);
    expect(() => checkAffixes(unknown(6), limits)).toThrow(
      /doesn't know these 6 bases, more than 5, .*: New Ring 0, .*New Ring 5\./,
    );
  });

  it("stops on French affixes left in English", () => {
    const english = Array.from(
      { length: MAXIMUM_FRENCH_FORMS_AS_ENGLISH + 1 },
      (_, index) => affix(`of the Filler ${index}`),
    );
    const some = english.slice(0, MAXIMUM_FRENCH_FORMS_AS_ENGLISH);
    expect(() =>
      checkAffixes(input({ suffix: english }, { suffix: some }), NO_LIMITS),
    ).not.toThrow();
    expect(() =>
      checkAffixes(input({ suffix: english }, { suffix: english }), NO_LIMITS),
    ).toThrow(/501 French forms of affixes are English ones, more than 500/);
  });

  it("stops on names too few in a language", () => {
    const both = input(
      { prefix: [affix("Sanguine")], suffix: [affix("of the Fox")] },
      { prefix: [affix("Funeste")], suffix: [affix("du Renard")] },
    );
    expect(() =>
      checkAffixes(both, { ...NO_LIMITS, names: { en: 4, fr: 4 } }),
    ).not.toThrow();
    expect(() =>
      checkAffixes(both, { ...NO_LIMITS, names: { en: 4, fr: 5 } }),
    ).toThrow(/Only 4 fr names of magic items were written, fewer than 5/);
    expect(() =>
      checkAffixes(both, { ...NO_LIMITS, names: { en: 5, fr: 0 } }),
    ).toThrow(/Only 4 en names/);
    expect(LIMITS.names).toEqual({ en: 200_000, fr: 350_000 });
  });

  it("stops on a base of a domain with affixes that has no prefix or no suffix", () => {
    const limits: Limits = { ...NO_LIMITS, domainsWithAffixes: ["item"] };
    const both = input(
      { prefix: [affix("Sanguine")], suffix: [affix("of the Fox")] },
      { prefix: [affix("Funeste")], suffix: [affix("du Renard")] },
    );
    expect(checkAffixes(both, limits).bare).toEqual({ en: [], fr: [] });
    expect(() =>
      checkAffixes(
        input({ prefix: [affix("Sanguine")] }, both.affixes.fr),
        limits,
      ),
    ).toThrow(/no en prefix or no suffix that rolls on them: Ring, Iron Ring/);
    expect(() =>
      checkAffixes(
        input(both.affixes.en, { suffix: [affix("du Renard")] }),
        limits,
      ),
    ).toThrow(/no fr prefix or no suffix .*: Ring, Chain Mail/);
    // Not a base of another domain: a key has no affix.
    expect(() =>
      checkAffixes(input({ prefix: [affix("Sanguine")] }, both.affixes.fr), {
        ...limits,
        domainsWithAffixes: ["vault_key"],
      }),
    ).not.toThrow();
    expect(LIMITS.domainsWithAffixes).toEqual(["item", "flask"]);
  });
});
