// The table of the bases, built from the items of Exiled Exchange 2, from the French names of the
// game and from the names of NeverSink's base (specs.md, Your items, The table of the bases). Run by
// `npm run update:bases` (scripts/update-bases.ts), which downloads the data and writes the
// table; here, no network and no file: the tests build it from rows they write.

import { keyOf, RUNE_WORDS } from "./bases";

/** The kind of a base: added when it is pasted, or refused because its level or tier matters. */
export type BaseKind = "accepted" | "levelled";

/**
 * One base: its English name, the one the filter reads; its French name, `null` for a name of
 * NeverSink's that neither Exiled Exchange 2 nor the game's export has; and `"levelled"` for a base
 * whose level or tier matters, refused when it is pasted (an uncut gem, a waystone).
 */
export type BaseRow =
  | readonly [english: string, french: string | null]
  | readonly [english: string, french: string | null, kind: "levelled"];

/** The table as `bases.json` holds it. */
export interface BaseTableData {
  /** The repository of Exiled Exchange 2, its commit, and the files read there. */
  readonly source: {
    readonly repository: string;
    readonly commit: string;
    readonly files: readonly string[];
  };
  /** NeverSink's version whose names are in the table (src/lib/base/version.json). */
  readonly neverSink: string;
  /** The MIT licence of Exiled Exchange 2, which the file served to the browser carries. */
  readonly license: string;
  /** Where the French names come from: the RePoE fork, the version of the game it exported. */
  readonly french: {
    readonly repository: string;
    readonly commit: string;
    readonly files: readonly string[];
    readonly game: string;
    /** Its MIT licence, carried too. */
    readonly license: string;
  };
  /** Who the names belong to. */
  readonly rights: string;
  /** Sorted by English name, then French name. */
  readonly bases: readonly BaseRow[];
}

/** One line of `items.ndjson`, as far as the table reads it. */
interface ItemLine {
  readonly name?: unknown;
  readonly refName?: unknown;
  readonly namespace?: unknown;
  readonly craftable?: { readonly category?: unknown };
  readonly unique?: { readonly base?: unknown };
}

/**
 * The categories of the items of Exiled Exchange 2 (`craftable.category`), each with its kind:
 * a category it adds stops the update until it is put here (decided by the owner on 2026-12-22:
 * gear, jewellery, jewels, flasks, charms, what stacks, and the other items a filter names by
 * their base are added; the uncut gems, the waystones, the tablets and the logbooks of the
 * Expeditions are refused, since their level or tier matters).
 */
export const CATEGORIES: Readonly<Record<string, BaseKind>> = {
  // Weapons.
  Bow: "accepted",
  Crossbow: "accepted",
  Dagger: "accepted",
  Flail: "accepted",
  "One Hand Axe": "accepted",
  "One Hand Mace": "accepted",
  "One Hand Sword": "accepted",
  Sceptre: "accepted",
  Spear: "accepted",
  Staff: "accepted",
  Talisman: "accepted",
  TrapTool: "accepted",
  "Two Hand Axe": "accepted",
  "Two Hand Mace": "accepted",
  "Two Hand Sword": "accepted",
  Wand: "accepted",
  Warstaff: "accepted",
  // Armour and off-hands.
  "Body Armour": "accepted",
  Boots: "accepted",
  Buckler: "accepted",
  CrestShield: "accepted",
  Focus: "accepted",
  Gloves: "accepted",
  Helmet: "accepted",
  Quiver: "accepted",
  Shield: "accepted",
  Targe: "accepted",
  // Jewellery, jewels, flasks, charms.
  Amulet: "accepted",
  Belt: "accepted",
  Ring: "accepted",
  Jewel: "accepted",
  Flask: "accepted",
  Charm: "accepted",
  // What stacks, and the other items a filter names by their base.
  AssassinCoin: "accepted",
  Breachstone: "accepted",
  BrequelFruit: "accepted",
  Currency: "accepted",
  Incubator: "accepted",
  MapFragment: "accepted",
  MiscMapItem: "accepted",
  Omen: "accepted",
  PinnacleKey: "accepted",
  QuestItem: "accepted",
  Relic: "accepted",
  SoulCore: "accepted",
  VaultKey: "accepted",
  // Their level or tier matters.
  ExpeditionLogbook: "levelled",
  Map: "levelled",
  TowerAugment: "levelled",
  UncutSkillGem: "levelled",
};

/**
 * The categories whose items are never magic: written with the rarity `Currency`, they are read
 * by their whole name, never as a base inside a magic name. The names a magic item of the other
 * categories can have are written with the affixes of the game and read back
 * (src/lib/items/affixes.ts), on the whole table, these included; a category put here wrongly
 * would only leave its bases out of the names written, so it holds the categories of what stacks
 * alone.
 */
const NEVER_MAGIC_CATEGORIES: readonly string[] = [
  "Currency",
  "Omen",
  "SoulCore",
  "UncutSkillGem",
];

/**
 * Bases refused although their category is added: their area level matters, as a waystone's
 * (decided by the owner on 2026-12-22), and Exiled Exchange 2 files them with the Barya.
 */
const LEVELLED_NAMES: readonly string[] = ["Inscribed Ultimatum"];

/**
 * The names of the bases refused, for those Exiled Exchange 2 doesn't file yet: after a patch,
 * NeverSink may name `Waystone (Tier 17)` before its data have it (review of step 6d-2).
 */
const LEVELLED_PATTERN =
  /^(Waystone \(Tier \d+\)|Uncut \w+ Gem( \(Level \d+\))?|.+ Tablet|Expedition Logbook|Inscribed Ultimatum)$/;

/**
 * What tells data cut short or a translation lost, measured at commit 66029a3 (review of step
 * 6d-2): 2,669 bases, 21 names added from NeverSink. Past these, the update stops: a file of Exiled
 * Exchange 2 cut short gives fewer bases and more names to add from NeverSink. The French names
 * written as the English one were 84 in the game 1.0.0.5.3, which left them in English, and
 * 11 in 1.0.1.2.2: more is a French file that isn't translated, or one of before that patch. The
 * two sources named 85 bases otherwise, just after a patch that translated 70: far more is a file
 * of another language, or whose names slipped from one base to the next. One base wasn't in the export of
 * 1.0.1.2.2, renamed by the patch: more is an export cut short, or older than the items.
 */
export const MINIMUM_BASES = 2000;
export const MAXIMUM_ADDED_FROM_NEVERSINK = 50;
export const MAXIMUM_FRENCH_AS_ENGLISH = 30;
export const MAXIMUM_NOT_IN_GAME = 50;
export const MAXIMUM_FRENCH_CHANGED = 300;

const RIGHTS =
  "The names of the items are those of Path of Exile 2, which belong to Grinding Gear Games. Filtersmith is not affiliated with Grinding Gear Games.";

/** What the update prints, to read after a patch of the game. */
export interface BaseTableReport {
  /** The bases of the table, and how many of them have no French name. */
  readonly bases: number;
  readonly englishOnly: number;
  /** The skill gems kept: those NeverSink names, which drop. */
  readonly gems: number;
  /** The bases of the game added from its export (`readNewBases`). */
  readonly addedFromGame: readonly string[];
  /** NeverSink's names that Exiled Exchange 2 doesn't have, added to the table, and their kind. */
  readonly addedFromNeverSink: readonly { name: string; kind: BaseKind }[];
  /** The bases the game's export doesn't have: their French name, if any, is Exiled Exchange 2's. */
  readonly notInGame: readonly string[];
  /** The bases Exiled Exchange 2 names otherwise in French: what a patch changed, most often. */
  readonly frenchChanged: readonly {
    english: string;
    from: string[];
    to: string[];
  }[];
  /**
   * The French names of the table the game also gives to a base the table doesn't have: a French
   * copy of that one is read as the base of the table (`others` in lower case).
   */
  readonly sharedWithUnknown: readonly { french: string; others: string[] }[];
  /** The French names written as the English one: a few swords (`Claymore`). */
  readonly frenchAsEnglish: number;
  /** Exiled Exchange 2's names written as NeverSink writes them: `Fist Of Kalguur` → `of`. */
  readonly spelledAsNeverSink: readonly { from: string; to: string }[];
  /** The French names of several English bases: the copied text can't tell them apart. */
  readonly ambiguousFrench: readonly { french: string; english: string[] }[];
  /** The bases of several French names: the game holds them under several ids. */
  readonly severalFrench: readonly { english: string; french: string[] }[];
  /** The bases of uniques the table doesn't hold. */
  readonly uniqueBasesMissing: readonly string[];
}

export interface BaseTableInput {
  /** The text of `items.ndjson` in English and in French, at the same commit. */
  readonly english: string;
  readonly french: string;
  /** The commit of Exiled Exchange 2 and the paths read there. */
  readonly source: BaseTableData["source"];
  /** The text of its LICENSE. */
  readonly license: string;
  /** The French names of the game (`readGameNames`), which win over those of Exiled Exchange 2. */
  readonly gameNames: GameNames;
  /** The bases of the game to add when Exiled Exchange 2 doesn't have them (`readNewBases`). */
  readonly newBases: readonly string[];
  /** Where they come from, with the licence of the RePoE fork. */
  readonly gameSource: BaseTableData["french"];
  /** The exact base types of NeverSink's 7 files that the game reads (`listNamesRead` of
   * src/lib/parser/names.ts). */
  readonly neverSinkNames: ReadonlySet<string>;
  readonly neverSinkVersion: string;
}

function readLines(text: string, language: string): ItemLine[] {
  const lines: ItemLine[] = [];
  text.split("\n").forEach((line, index) => {
    if (line.trim() === "") return;
    let value: unknown;
    try {
      value = JSON.parse(line);
    } catch {
      throw new Error(`Line ${index + 1} of the ${language} items isn't JSON.`);
    }
    if (typeof value !== "object" || value === null || Array.isArray(value))
      throw new Error(
        `Line ${index + 1} of the ${language} items isn't an object.`,
      );
    lines.push(value as ItemLine);
  });
  return lines;
}

/** Of the MIT licence, the words that grant the permission, which the RePoE fork gives untitled. */
const MIT_PERMISSION = "Permission is hereby granted, free of charge";

function isMitLicense(text: string): boolean {
  return text.startsWith("MIT License") && text.includes(MIT_PERMISSION);
}

/** The French names of the game by the lower case of the English one: several for a few names. */
export type GameNames = ReadonlyMap<string, ReadonlySet<string>>;

/**
 * The French names of the bases of the game, from the bases the RePoE fork exports in English and
 * in French, matched by their id. They are those of the files of the game, on the day of a patch:
 * Exiled Exchange 2 still had 80 names of before the patch 1.0.1 ten days later (`Dark Blade`,
 * « Lame sombre » since), which a French client no longer writes. Throws when the two files don't
 * hold the same bases, or on a base without its name.
 */
export function readGameNames(english: unknown, french: unknown): GameNames {
  const namesIn = (items: unknown, language: string) => {
    if (typeof items !== "object" || items === null || Array.isArray(items))
      throw new Error(`The ${language} base items aren't an object of bases.`);
    return new Map(
      Object.entries(items as Record<string, unknown>).map(([id, base]) => {
        const { name } = (base ?? {}) as { name?: unknown };
        if (typeof name !== "string")
          throw new Error(`The ${language} base item ${id} has no name.`);
        return [id, name.trim()];
      }),
    );
  };
  const englishNames = namesIn(english, "English");
  const frenchNames = namesIn(french, "French");
  if (
    englishNames.size !== frenchNames.size ||
    [...englishNames.keys()].some((id) => !frenchNames.has(id))
  )
    throw new Error(
      `The English and French base items of the RePoE fork aren't the same bases (${englishNames.size} and ${frenchNames.size}).`,
    );
  const names = new Map<string, Set<string>>();
  for (const [id, name] of englishNames) {
    const frenchName = frenchNames.get(id)!;
    // Some 400 bases have no name in either language: the game never shows them.
    if (name === "" || frenchName === "") continue;
    const key = name.toLowerCase();
    names.set(key, (names.get(key) ?? new Set()).add(frenchName));
  }
  return names;
}

/**
 * Two more bases the patch 1.0.1 brought, read by hand in the export: nothing there tells what
 * the game has from what it doesn't.
 */
const NEW_CURRENCIES: readonly string[] = [
  "Depleted Coalesced Essence",
  "Perfect Coalesced Essence",
];

/**
 * The bases to take from the export of the game, on the day of a patch, before Exiled Exchange 2
 * has them (decided by the owner on 2026-12-27): the runeforged and runemastered gear, which most
 * of the bases of a patch are, and `NEW_CURRENCIES`. Not the rest: the export holds hundreds of
 * items the game doesn't have, those of the first Path of Exile most of them, all marked released
 * (`Orb of Alteration`). In English, since it is the name the filter reads.
 */
export function readNewBases(english: unknown): string[] {
  const names = new Set<string>();
  for (const base of Object.values(english as Record<string, unknown>)) {
    const { name, item_class } = (base ?? {}) as Record<string, unknown>;
    if (typeof name !== "string" || typeof item_class !== "string") continue;
    const isRune = RUNE_WORDS.some((word) => name.startsWith(word));
    if (
      // `Runeforged Blades` is a skill gem: those that drop are the ones NeverSink names.
      (isRune && !item_class.endsWith("Skill Gem")) ||
      NEW_CURRENCIES.includes(name.trim())
    )
      names.add(name.trim());
  }
  return [...names].sort(compare);
}

/**
 * Whether a version of the game (`1.0.1.2.2`) is older than another, number by number: the French
 * names of the table never go back to those of a former export.
 */
export function isOlderVersion(version: string, than: string): boolean {
  const numbers = (text: string) => text.split(".").map(Number);
  const [one, other] = [numbers(version), numbers(than)];
  for (let at = 0; at < Math.max(one.length, other.length); at += 1) {
    const difference = (one[at] ?? 0) - (other[at] ?? 0);
    if (difference !== 0) return difference < 0;
  }
  return false;
}

/** Code-point order: the same whatever the locale of the machine that runs the update. */
function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * The table, and what to read in it. Throws, so that nothing is written, when the data aren't
 * what the table reads: a licence that is no longer the MIT licence, a line that isn't JSON, the
 * two languages not line for line the same items, an item without its names, a category the
 * table doesn't know, too few bases, too many names to add from NeverSink, too many French names
 * left in English, too many bases the export of the game doesn't have or names otherwise.
 */
export function buildBaseTable(input: BaseTableInput): {
  table: BaseTableData;
  report: BaseTableReport;
  /** The bases a magic item can have, in each language, for the check of the affixes. */
  magicBases: Readonly<
    Record<"en" | "fr", { english: string; name: string }[]>
  >;
} {
  if (!isMitLicense(input.license))
    throw new Error(
      "The LICENSE of Exiled Exchange 2 is no longer the MIT licence: read it before updating the table.",
    );
  if (!input.gameSource.license.includes(MIT_PERMISSION))
    throw new Error(
      "The licence of the RePoE fork is no longer the MIT licence: read it before updating the table.",
    );
  const english = readLines(input.english, "English");
  const french = readLines(input.french, "French");
  if (english.length !== french.length)
    throw new Error(
      `The English items have ${english.length} lines, the French ${french.length}: they must be the same items.`,
    );

  // NeverSink's names by their lower case, to find a name Exiled Exchange 2 writes otherwise.
  const neverSinkByLowerCase = new Map<string, string>();
  for (const name of input.neverSinkNames)
    neverSinkByLowerCase.set(name.toLowerCase(), name);

  /** The French names and the kind of each English name. */
  const entries = new Map<
    string,
    { french: Set<string>; kind: BaseKind; magic: boolean }
  >();
  const spelled = new Map<string, string>();
  const uniqueBases = new Set<string>();
  let gems = 0;

  english.forEach((line, index) => {
    const other = french[index];
    const where = `line ${index + 1}`;
    if (line.namespace !== other.namespace || line.refName !== other.refName)
      throw new Error(
        `At ${where}, the English and French items aren't the same item.`,
      );
    if (line.namespace === "UNIQUE") {
      // A unique pasted is read by its base, which is an item of its own; a unique without a
      // name (14 at commit 66029a3) isn't released.
      if (typeof line.unique?.base === "string")
        uniqueBases.add(line.unique.base);
      return;
    }
    if (line.namespace !== "ITEM" && line.namespace !== "GEM")
      throw new Error(
        `At ${where}, the namespace ${JSON.stringify(line.namespace)} isn't known.`,
      );
    // A name is kept without the spaces around it (27 French names end with one at commit
    // 66029a3): the file then holds the names the lookups compare.
    const refName = typeof line.refName === "string" ? line.refName.trim() : "";
    const frenchName = typeof other.name === "string" ? other.name.trim() : "";
    if (refName === "" || frenchName === "")
      throw new Error(`At ${where}, an item has no English or French name.`);

    let kind: BaseKind;
    // A skill gem is never magic.
    let magic = false;
    if (line.namespace === "GEM") {
      // The skill gems NeverSink names are those that drop (decided by the owner on 2026-12-22):
      // the others are refused by their rarity, `Gem`, without the table.
      if (!neverSinkByLowerCase.has(refName.toLowerCase())) return;
      gems += 1;
      kind = "accepted";
    } else {
      const category = line.craftable?.category;
      if (typeof category !== "string" || !Object.hasOwn(CATEGORIES, category))
        throw new Error(
          `At ${where}, the category ${JSON.stringify(category)} of ${refName} isn't known: decide whether it is added or refused (CATEGORIES in src/lib/items/table.ts).`,
        );
      kind = LEVELLED_NAMES.includes(refName)
        ? "levelled"
        : CATEGORIES[category];
      magic = !NEVER_MAGIC_CATEGORIES.includes(category);
    }

    // NeverSink's spelling wins: the game loads his files (`Fist of Kalguur`, not `Fist Of`).
    const neverSink = neverSinkByLowerCase.get(refName.toLowerCase());
    let name = refName;
    if (neverSink !== undefined && neverSink !== name) {
      spelled.set(name, neverSink);
      name = neverSink;
    }
    const entry = entries.get(name);
    if (entry) {
      entry.french.add(frenchName);
      // A base filed in two categories (`Expedition Logbook`) is refused when one of them is.
      if (kind === "levelled") entry.kind = "levelled";
      if (magic) entry.magic = true;
    } else {
      entries.set(name, { french: new Set([frenchName]), kind, magic });
    }
  });

  // NeverSink's names that Exiled Exchange 2 doesn't have exist in the game, since it loads his
  // files.
  const known = new Set([...entries.keys()].map((name) => name.toLowerCase()));
  const added = [...input.neverSinkNames]
    .filter((name) => !known.has(name.toLowerCase()))
    .sort(compare)
    .map((name) => ({
      name,
      kind: (LEVELLED_PATTERN.test(name) ? "levelled" : "accepted") as BaseKind,
    }));
  if (added.length > MAXIMUM_ADDED_FROM_NEVERSINK)
    throw new Error(
      `${added.length} of NeverSink's names aren't in the data, more than ${MAXIMUM_ADDED_FROM_NEVERSINK}: a file of Exiled Exchange 2 is cut short.`,
    );
  // Their category isn't known: checked against the affixes, as a base that may be magic.
  for (const { name, kind } of added)
    entries.set(name, { french: new Set(), kind, magic: true });

  // The export is read on the day of a patch, the items of Exiled Exchange 2 some days later.
  const knownOrAdded = new Set(
    [...entries.keys()].map((name) => name.toLowerCase()),
  );
  const addedFromGame = input.newBases.filter(
    (name) => !knownOrAdded.has(name.toLowerCase()),
  );
  for (const name of addedFromGame)
    entries.set(name, {
      french: new Set(),
      kind: "accepted",
      magic: !NEW_CURRENCIES.includes(name),
    });

  if (entries.size < MINIMUM_BASES)
    throw new Error(
      `The table holds ${entries.size} bases, fewer than ${MINIMUM_BASES}: a file of Exiled Exchange 2 is cut short.`,
    );

  // The French name is the game's, whatever Exiled Exchange 2 says: a name of before a patch is
  // refused at best, and may be another base's since (`Piège à mâchoires`, `Clamping Trap` before
  // the patch 1.0.1, `Jaw Trap` after it). A base the export doesn't have keeps its own, but one
  // the game gives to another base.
  const basesOfFrench = new Map<string, string[]>();
  for (const [name, names] of input.gameNames)
    for (const frenchName of names) {
      const key = keyOf(frenchName);
      basesOfFrench.set(key, [...(basesOfFrench.get(key) ?? []), name]);
    }
  const notInGame: string[] = [];
  const frenchChanged: { english: string; from: string[]; to: string[] }[] = [];
  for (const [name, entry] of entries) {
    const names = input.gameNames.get(name.toLowerCase());
    if (!names) {
      notInGame.push(name);
      entry.french = new Set(
        [...entry.french].filter((one) => !basesOfFrench.has(keyOf(one))),
      );
      continue;
    }
    // A name added from NeverSink has none in the items: nothing to compare.
    const [from, to] = [
      [...entry.french].sort(compare),
      [...names].sort(compare),
    ];
    if (
      from.length > 0 &&
      from.map(keyOf).join("|") !== to.map(keyOf).join("|")
    )
      frenchChanged.push({ english: name, from, to });
    entry.french = new Set(names);
  }
  if (notInGame.length > MAXIMUM_NOT_IN_GAME)
    throw new Error(
      `${notInGame.length} bases aren't in the RePoE fork, more than ${MAXIMUM_NOT_IN_GAME}: its export is cut short, or older than the items of Exiled Exchange 2.`,
    );
  if (frenchChanged.length > MAXIMUM_FRENCH_CHANGED)
    throw new Error(
      `${frenchChanged.length} bases have another French name in the RePoE fork than in Exiled Exchange 2, more than ${MAXIMUM_FRENCH_CHANGED}: one of the two isn't in French, or its names are those of other bases.`,
    );

  const rows: BaseRow[] = [];
  for (const [name, { french: names, kind }] of entries) {
    const frenchNames = names.size === 0 ? [null] : [...names];
    for (const frenchName of frenchNames)
      rows.push(
        kind === "levelled"
          ? [name, frenchName, "levelled"]
          : [name, frenchName],
      );
  }
  rows.sort((a, b) => compare(a[0], b[0]) || compare(a[1] ?? "", b[1] ?? ""));
  const frenchAsEnglish = rows.filter(
    ([name, french]) => french === name,
  ).length;
  if (frenchAsEnglish > MAXIMUM_FRENCH_AS_ENGLISH)
    throw new Error(
      `${frenchAsEnglish} French names are the English one, more than ${MAXIMUM_FRENCH_AS_ENGLISH}: the French base items of the RePoE fork are not translated.`,
    );

  const englishOfFrench = new Map<string, string[]>();
  for (const [name, frenchName] of rows) {
    if (frenchName === null) continue;
    englishOfFrench.set(frenchName, [
      ...(englishOfFrench.get(frenchName) ?? []),
      name,
    ]);
  }

  const inTable = new Set(
    [...entries.keys()].map((name) => name.toLowerCase()),
  );

  const magicBases = {
    en: [] as { english: string; name: string }[],
    fr: [] as { english: string; name: string }[],
  };
  for (const [name, { french: names, magic }] of entries) {
    if (!magic) continue;
    magicBases.en.push({ english: name, name });
    for (const frenchName of names)
      magicBases.fr.push({ english: name, name: frenchName });
  }

  return {
    magicBases,
    table: {
      source: input.source,
      neverSink: input.neverSinkVersion,
      license: input.license,
      french: input.gameSource,
      rights: RIGHTS,
      bases: rows,
    },
    report: {
      bases: entries.size,
      englishOnly: rows.filter(([, french]) => french === null).length,
      gems,
      addedFromNeverSink: added,
      addedFromGame,
      notInGame: notInGame.sort(compare),
      frenchChanged: frenchChanged.sort((a, b) =>
        compare(a.english, b.english),
      ),
      sharedWithUnknown: [...englishOfFrench.keys()]
        .map((frenchName) => ({
          french: frenchName,
          others: (basesOfFrench.get(keyOf(frenchName)) ?? []).filter(
            (name) => !inTable.has(name),
          ),
        }))
        .filter(({ others }) => others.length > 0)
        .sort((a, b) => compare(a.french, b.french)),
      severalFrench: [...entries]
        .filter(([, { french: names }]) => names.size > 1)
        .map(([name, { french: names }]) => ({
          english: name,
          french: [...names].sort(compare),
        }))
        .sort((a, b) => compare(a.english, b.english)),
      frenchAsEnglish,
      spelledAsNeverSink: [...spelled]
        .map(([from, to]) => ({ from, to }))
        .sort((a, b) => compare(a.from, b.from)),
      ambiguousFrench: [...englishOfFrench]
        .filter(([, names]) => names.length > 1)
        .map(([frenchName, names]) => ({ french: frenchName, english: names }))
        .sort((a, b) => compare(a.french, b.french)),
      uniqueBasesMissing: [...uniqueBases]
        .filter((base) => !entries.has(base))
        .sort(compare),
    },
  };
}

/**
 * The text of `bases.json`: one base per line, so that the changes of a patch read well in a
 * diff. Written by the update only, never by Prettier (`.prettierignore`).
 */
export function writeBaseTable(table: BaseTableData): string {
  const { bases, ...head } = table;
  const fields = Object.entries(head).map(
    ([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`,
  );
  const rows = bases.map(
    (row, index) =>
      `    ${JSON.stringify(row)}${index < bases.length - 1 ? "," : ""}`,
  );
  return `{\n${fields.join("\n")}\n  "bases": [\n${rows.join("\n")}\n  ]\n}\n`;
}
