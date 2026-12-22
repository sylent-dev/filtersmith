import { describe, expect, it } from "vitest";
import {
  checkAffixes,
  findAmbiguities,
  formsOf,
  MINIMUM_AFFIXES,
  readAffixes,
  readBaseTags,
  rollsOn,
  type Affixes,
  type Modifier,
} from "./affixes";

const mod = (
  name: string,
  generation_type: string,
  spawn_weights: Modifier["spawn_weights"] = [{ tag: "default", weight: 1 }],
): Modifier => ({ name, generation_type, spawn_weights });

/** Enough filler affixes for a file of modifiers to pass its minimum. */
const FILLER = Object.fromEntries(
  Array.from({ length: MINIMUM_AFFIXES }, (_, index) => [
    `Filler${index}`,
    mod(`Filler ${index}`, "prefix"),
  ]),
);

const affixes = (
  prefixes: Record<string, Modifier[]>,
  suffixes: Record<string, Modifier[]> = {},
): Affixes => ({
  prefix: new Map(Object.entries(prefixes)),
  suffix: new Map(Object.entries(suffixes)),
});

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

  it("stops on a name of genders it can't read", () => {
    expect(() => formsOf("<if:MS>Corsé")).toThrow(/has no form/);
  });
});

describe("readAffixes", () => {
  it("keeps the prefixes and suffixes by each of their forms, and nothing else", () => {
    const read = readAffixes(
      {
        ...FILLER,
        Flask1: mod("<if:MS>{Corsé}<elif:FS>{Corsée}", "prefix"),
        Flask2: mod("de l'Opulant", "suffix"),
        Unique1: mod("Pyromantique", "unique"),
        Nameless: mod("", "prefix"),
      },
      "French",
    );
    expect(read.prefix.get("Corsée")).toHaveLength(1);
    expect(read.suffix.get("de l'Opulant")).toHaveLength(1);
    expect(read.prefix.has("Pyromantique")).toBe(false);
    expect(read.prefix.has("")).toBe(false);
  });

  it("keeps every modifier of a name", () => {
    const read = readAffixes(
      { ...FILLER, A: mod("Runic", "prefix"), B: mod("Runic", "prefix") },
      "English",
    );
    expect(read.prefix.get("Runic")).toHaveLength(2);
  });

  it("stops on a file it doesn't read or cut short", () => {
    expect(() => readAffixes([], "English")).toThrow(/aren't an object/);
    expect(() =>
      readAffixes({ ...FILLER, Bad: { name: "Runic" } }, "English"),
    ).toThrow(/modifier Bad has no name, generation type or spawn weights/);
    expect(() =>
      readAffixes(
        {
          ...FILLER,
          Bad: { ...mod("Runic", "prefix"), spawn_weights: [{ tag: 1 }] },
        },
        "English",
      ),
    ).toThrow(/modifier Bad/);
    const cut = Object.fromEntries(Object.entries(FILLER).slice(1));
    expect(() => readAffixes(cut, "English")).toThrow(/fewer than 1000/);
  });
});

describe("readBaseTags", () => {
  it("gives a name of several bases the tags of them all", () => {
    const tags = readBaseTags({
      A: { name: "Ring", tags: ["ring", "default"] },
      B: { name: "Ring", tags: ["unique_only"] },
    });
    expect([...tags.get("Ring")!].sort()).toEqual([
      "default",
      "ring",
      "unique_only",
    ]);
  });

  it("stops on a base without its name or tags", () => {
    expect(() => readBaseTags([])).toThrow(/aren't an object/);
    expect(() => readBaseTags({ A: { name: "Ring" } })).toThrow(
      /base item A has no name or tags/,
    );
    expect(() => readBaseTags({ A: null })).toThrow(/base item A/);
  });
});

describe("rollsOn", () => {
  const prismatic = mod("Prismatic", "prefix", [
    { tag: "strjewel", weight: 1 },
    { tag: "ring", weight: 0 },
    { tag: "default", weight: 1 },
  ]);

  it("reads the first of its spawn weights whose tag the base has", () => {
    expect(rollsOn(prismatic, new Set(["strjewel", "default"]))).toBe(true);
    expect(rollsOn(prismatic, new Set(["ring", "default"]))).toBe(false);
    expect(rollsOn(prismatic, new Set(["amulet", "default"]))).toBe(true);
    expect(rollsOn(prismatic, new Set(["amulet"]))).toBe(false);
  });
});

describe("findAmbiguities", () => {
  const ringTags = new Map([
    ["Ring", new Set(["ring", "default"])],
    ["Shortsword", new Set(["sword", "default"])],
    ["Chain Mail", new Set(["body_armour", "default"])],
  ]);
  const jewelsOnly = [
    mod("Prismatic", "prefix", [
      { tag: "strjewel", weight: 1 },
      { tag: "default", weight: 0 },
    ]),
  ];
  const everywhere = [mod("Runic", "prefix")];

  it("tells an English prefix apart when it never rolls on the shorter base", () => {
    const found = findAmbiguities(
      "en",
      [
        { english: "Ring", name: "Ring" },
        { english: "Prismatic Ring", name: "Prismatic Ring" },
      ],
      affixes({ Prismatic: jewelsOnly }),
      ringTags,
    );
    expect(found).toEqual([
      {
        language: "en",
        longer: "Prismatic Ring",
        shorter: "Ring",
        affix: "Prismatic",
        side: "prefix",
        toldApart: "never rolls",
      },
    ]);
  });

  it("leaves open a prefix that rolls on the shorter base, or a base without tags", () => {
    const bases = [
      { english: "Shortsword", name: "Shortsword" },
      { english: "Runic Shortsword", name: "Runic Shortsword" },
    ];
    const runic = affixes({ Runic: everywhere });
    expect(findAmbiguities("en", bases, runic, ringTags)[0].toldApart).toBe(
      undefined,
    );
    expect(findAmbiguities("en", bases, runic, new Map())[0].toldApart).toBe(
      undefined,
    );
    // One modifier of the name that rolls there is enough, whatever the others.
    const both = affixes({ Runic: [...jewelsOnly, ...everywhere] });
    expect(findAmbiguities("en", bases, both, ringTags)[0].toldApart).toBe(
      undefined,
    );
  });

  it("finds an English suffix after the base", () => {
    const found = findAmbiguities(
      "en",
      [
        { english: "Ring", name: "Ring" },
        { english: "Ring of Fire", name: "Ring of Fire" },
      ],
      affixes({}, { "of Fire": everywhere }),
      ringTags,
    );
    expect(found.map(({ side, toldApart }) => [side, toldApart])).toEqual([
      ["suffix", undefined],
    ]);
  });

  it("tells a French prefix apart by its capital, and finds it after the base", () => {
    const bases = [
      { english: "Chain Mail", name: "Cotte de mailles" },
      { english: "Death Mail", name: "Cotte de mailles funeste" },
      { english: "Doom Mail", name: "Cotte de mailles Maudite" },
    ];
    const found = findAmbiguities(
      "fr",
      bases,
      affixes({ Funeste: everywhere, Maudite: everywhere }),
      ringTags,
    );
    expect(found.map(({ longer, toldApart }) => [longer, toldApart])).toEqual([
      ["Cotte de mailles funeste", "by the capitals"],
      ["Cotte de mailles Maudite", undefined],
    ]);
  });

  it("finds a French suffix after the base, and no prefix before it", () => {
    const bases = [
      { english: "Chain Mail", name: "Cotte de mailles" },
      { english: "Thane Mail", name: "Cotte de mailles de Thane" },
      { english: "Golden Chain Mail", name: "Dorée Cotte de mailles" },
    ];
    const found = findAmbiguities(
      "fr",
      bases,
      affixes({ Dorée: everywhere }, { "de Thane": everywhere }),
      ringTags,
    );
    expect(found.map(({ longer, side }) => [longer, side])).toEqual([
      ["Cotte de mailles de Thane", "suffix"],
    ]);
  });

  it("leaves alone two names of one base", () => {
    const found = findAmbiguities(
      "fr",
      [
        { english: "Ascetic Garb", name: "Tenue" },
        { english: "Ascetic Garb", name: "Tenue Ascétique" },
      ],
      affixes({ Ascétique: everywhere }),
      ringTags,
    );
    expect(found).toEqual([]);
  });
});

describe("checkAffixes", () => {
  const tags = new Map([["Ring", new Set(["ring", "default"])]]);
  const magicBases = (prismatic: string) => ({
    en: [
      { english: "Ring", name: "Ring" },
      { english: prismatic, name: prismatic },
    ],
    fr: [],
  });

  it("gives every ambiguity when each is told apart", () => {
    const found = checkAffixes({
      magicBases: magicBases("Prismatic Ring"),
      affixes: {
        en: affixes({
          Prismatic: [
            mod("Prismatic", "prefix", [{ tag: "jewel", weight: 1 }]),
          ],
        }),
        fr: affixes({}),
      },
      tags,
    });
    expect(found).toHaveLength(1);
  });

  it("stops on one that nothing tells apart", () => {
    expect(() =>
      checkAffixes({
        magicBases: magicBases("Prismatic Ring"),
        affixes: {
          en: affixes({ Prismatic: [mod("Prismatic", "prefix")] }),
          fr: affixes({}),
        },
        tags,
      }),
    ).toThrow(
      /Prismatic Ring \(en: Ring with the affix Prismatic\)\. Decide what the field reads/,
    );
  });
});
