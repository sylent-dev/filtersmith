// The table of the bases, built from the items of Exiled Exchange 2 in English and in French and
// from the names of NeverSink's base (specs.md, Your items, The table of the bases). Run by
// `npm run update:bases` (scripts/update-bases.ts), which downloads the data and writes the
// table; here, no network and no file: the tests build it from rows they write.

/** The kind of a base: added when it is pasted, or refused because its level or tier matters. */
export type BaseKind = "accepted" | "levelled";

/**
 * One base: its English name, the one the filter reads; its French name, `null` for a name of
 * NeverSink's that Exiled Exchange 2 doesn't have; and `"levelled"` for a base whose level or tier
 * matters, refused when it is pasted (an uncut gem, a waystone).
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
 * Bases refused although their category is added: their area level matters, as a waystone's
 * (decided by the owner on 2026-12-22), and Exiled Exchange 2 files them with the Barya.
 */
export const LEVELLED_NAMES: readonly string[] = ["Inscribed Ultimatum"];

/** The fewest bases a table may hold: a file of Exiled Exchange 2 cut short stops the update. */
export const MINIMUM_BASES = 2000;

export const RIGHTS =
  "The names of the items are those of Path of Exile 2, which belong to Grinding Gear Games. Filtersmith is not affiliated with Grinding Gear Games.";

/** What the update prints, to read after a patch of the game. */
export interface BaseTableReport {
  /** The bases of the table, and how many of them have no French name. */
  readonly bases: number;
  readonly englishOnly: number;
  /** The skill gems kept: those NeverSink names, which drop. */
  readonly gems: number;
  /** NeverSink's names that Exiled Exchange 2 doesn't have, added in English alone. */
  readonly addedFromNeverSink: readonly string[];
  /** Exiled Exchange 2's names written as NeverSink writes them: `Fist Of Kalguur` → `of`. */
  readonly spelledAsNeverSink: readonly { from: string; to: string }[];
  /** The French names of several English bases: the copied text can't tell them apart. */
  readonly ambiguousFrench: readonly { french: string; english: string[] }[];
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
  /** The exact base types of NeverSink's 7 files (`listNames` of src/lib/parser/names.ts). */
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

function isMitLicense(text: string): boolean {
  return (
    text.startsWith("MIT License") &&
    text.includes("Permission is hereby granted, free of charge")
  );
}

/** Code-point order: the same whatever the locale of the machine that runs the update. */
function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * The table, and what to read in it. Throws, so that nothing is written, when the data aren't
 * what the table reads: a licence that is no longer the MIT licence, a line that isn't JSON, the
 * two languages not line for line the same items, an item without its names, a category the
 * table doesn't know, too few bases.
 */
export function buildBaseTable(input: BaseTableInput): {
  table: BaseTableData;
  report: BaseTableReport;
} {
  if (!isMitLicense(input.license))
    throw new Error(
      "The LICENSE of Exiled Exchange 2 is no longer the MIT licence: read it before updating the table.",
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
  const entries = new Map<string, { french: Set<string>; kind: BaseKind }>();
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
    if (
      typeof line.refName !== "string" ||
      line.refName === "" ||
      typeof other.name !== "string" ||
      other.name === ""
    )
      throw new Error(`At ${where}, an item has no English or French name.`);

    let kind: BaseKind;
    if (line.namespace === "GEM") {
      // The skill gems NeverSink names are those that drop (decided by the owner on 2026-12-22):
      // the others are refused by their rarity, `Gem`, without the table.
      if (!neverSinkByLowerCase.has(line.refName.toLowerCase())) return;
      gems += 1;
      kind = "accepted";
    } else {
      const category = line.craftable?.category;
      if (typeof category !== "string" || !Object.hasOwn(CATEGORIES, category))
        throw new Error(
          `At ${where}, the category ${JSON.stringify(category)} of ${line.refName} isn't known: decide whether it is added or refused (CATEGORIES in src/lib/items/table.ts).`,
        );
      kind = LEVELLED_NAMES.includes(line.refName)
        ? "levelled"
        : CATEGORIES[category];
    }

    // NeverSink's spelling wins: the game loads his files (`Fist of Kalguur`, not `Fist Of`).
    const neverSink = neverSinkByLowerCase.get(line.refName.toLowerCase());
    let name = line.refName;
    if (neverSink !== undefined && neverSink !== name) {
      spelled.set(name, neverSink);
      name = neverSink;
    }
    const entry = entries.get(name);
    if (entry) {
      entry.french.add(other.name);
      // A base filed in two categories (`Expedition Logbook`) is refused when one of them is.
      if (kind === "levelled") entry.kind = "levelled";
    } else {
      entries.set(name, { french: new Set([other.name]), kind });
    }
  });

  // NeverSink's names that Exiled Exchange 2 doesn't have exist in the game, since it loads his
  // files: added in English alone, a French client can't paste them.
  const known = new Set([...entries.keys()].map((name) => name.toLowerCase()));
  const added = [...input.neverSinkNames]
    .filter((name) => !known.has(name.toLowerCase()))
    .sort(compare);
  for (const name of added)
    entries.set(name, { french: new Set(), kind: "accepted" });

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
  if (rows.length < MINIMUM_BASES)
    throw new Error(
      `The table holds ${rows.length} bases, fewer than ${MINIMUM_BASES}: a file of Exiled Exchange 2 is cut short.`,
    );

  const englishOfFrench = new Map<string, string[]>();
  for (const [name, frenchName] of rows) {
    if (frenchName === null) continue;
    englishOfFrench.set(frenchName, [
      ...(englishOfFrench.get(frenchName) ?? []),
      name,
    ]);
  }

  return {
    table: {
      source: input.source,
      neverSink: input.neverSinkVersion,
      license: input.license,
      rights: RIGHTS,
      bases: rows,
    },
    report: {
      bases: entries.size,
      englishOnly: added.length,
      gems,
      addedFromNeverSink: added,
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
