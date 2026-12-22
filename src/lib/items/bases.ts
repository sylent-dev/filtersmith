// The lookups a pasted item needs in the table of the bases (specs.md, Your items): the English
// base of a name in the language of the client, the base inside the name of a magic item, the
// base a runeforged item is made from. The table is loaded only when the player pastes an item
// (`loadBaseTable`), never with the page.

import type { BaseKind, BaseTableData } from "./table";

/** The languages of the clients read (decided by the owner on 2026-12-22). */
export type Language = "en" | "fr";

/** A base the filter can name: its English name, and whether it is added or refused. */
export interface Base {
  readonly english: string;
  readonly kind: BaseKind;
}

/** A name of the table, as the table writes it (`normalise`), and the bases it names. */
export interface TableName {
  readonly name: string;
  readonly bases: readonly Base[];
}

/** The names of the table in each language, by their key (`keyOf`). */
export interface BaseTable {
  readonly en: ReadonlyMap<string, TableName>;
  readonly fr: ReadonlyMap<string, TableName>;
}

/**
 * A name as the game writes it, without what a copy may change on its way: the same Unicode form,
 * the straight apostrophe (the data write `Médaille d’Arjun` alone with the curly one), one space
 * between words (a no-break space, two spaces), none around it.
 */
export function normalise(name: string): string {
  return name
    .normalize("NFC")
    .replace(/\u2019/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * A name as the lookups of a whole name compare it: normalised, in lower case. A copied name
 * writes its capitals as the game does, but a name typed by hand may not; no two names of the
 * table differ by their case alone (a test).
 */
export function keyOf(name: string): string {
  return normalise(name).toLowerCase();
}

/** A name of the table while it is read, its bases still growing. */
interface Reading {
  readonly name: string;
  readonly bases: Base[];
}

function add(map: Map<string, Reading>, name: string, base: Base): void {
  const key = keyOf(name);
  const known = map.get(key);
  if (!known) map.set(key, { name: normalise(name), bases: [base] });
  else if (!known.bases.some((one) => one.english === base.english))
    known.bases.push(base);
}

/** The table indexed by name, from the data of `bases.json`. */
export function readBaseTable(data: BaseTableData): BaseTable {
  const en = new Map<string, Reading>();
  const fr = new Map<string, Reading>();
  for (const [english, french, kind] of data.bases) {
    const base: Base = { english, kind: kind ?? "accepted" };
    add(en, english, base);
    if (french !== null) add(fr, french, base);
  }
  return { en, fr };
}

/**
 * The table, loaded on demand: Vite writes `bases.json` as a script of its own, fetched the first
 * time this is called (about 150 KB, 30 KB compressed).
 */
export async function loadBaseTable(): Promise<BaseTable> {
  // TypeScript reads the rows of the JSON as arrays, not as the tuples `BaseRow` names: the file
  // is written by `npm run update:bases` alone, and its tests read it as the table.
  const data = (await import("./exiled-exchange-2/bases.json"))
    .default as unknown as BaseTableData;
  return readBaseTable(data);
}

/**
 * The bases of a whole name in the language: none for a name the table doesn't know; two for the
 * seven French names of two English bases (`Habits en mailles`: `Chain Vestments` and `Mail
 * Vestments`), which the copied text can't tell apart.
 */
export function basesNamed(
  table: BaseTable,
  language: Language,
  name: string,
): readonly Base[] {
  return table[language].get(keyOf(name))?.bases ?? [];
}

/**
 * Where a name holds a part as whole words, between spaces or at its ends, the first time: `Ring`
 * isn't in `Ringing`, nor `émeraude` in `d'émeraude`; -1 when it doesn't.
 */
function wholeIndex(text: string, part: string): number {
  for (
    let index = text.indexOf(part);
    index !== -1;
    index = text.indexOf(part, index + 1)
  ) {
    const end = index + part.length;
    if (
      (index === 0 || text[index - 1] === " ") &&
      (end === text.length || text[end] === " ")
    )
      return index;
  }
  return -1;
}

/** The longest part found so far, and where: of two of the same length, the first in the name. */
interface Found {
  readonly entry: TableName;
  readonly length: number;
  readonly index: number;
}

function better(found: Found | undefined, next: Found): Found {
  if (!found || next.length > found.length) return next;
  if (next.length === found.length && next.index < found.index) return next;
  return found;
}

/**
 * The base inside the name of a magic item, or of a normal item with a word of quality: the
 * longest name of the table the name holds as whole words (`Crackling Temple Maul of the Brute`
 * holds `Temple Maul`; `Piège en plomb Poli of Calamity`, `Piège en plomb`); of two names of the
 * same length, the first in the name.
 *
 * **Written as the game writes it first** (review of step 6d-2): a French prefix comes after the
 * base, where a base writes its own adjectives, but the game writes the prefix with a capital and
 * the adjective without, so `Cotte de mailles Funeste du Renard` holds `Cotte de mailles` (Chain
 * Mail with the prefix Funeste) and not `Cotte de mailles funeste`, another base. Only when no name
 * of the table is in it with its capitals is the case left aside, for a name typed by hand. In
 * English, where a prefix comes before the base, the 5 bases whose name is another base after a
 * prefix of the game (`Prismatic Ring`, `Runic Shortsword`…) are the longer name: that prefix
 * never rolls on that base (measured on the data of the game 1.0.0.5.3, 2026-12-22).
 */
export function baseInName(
  table: BaseTable,
  language: Language,
  name: string,
): TableName | undefined {
  const exact = normalise(name);
  const lower = exact.toLowerCase();
  let withCase: Found | undefined;
  let withoutCase: Found | undefined;
  for (const [key, entry] of table[language]) {
    const index = wholeIndex(exact, entry.name);
    if (index !== -1)
      withCase = better(withCase, { entry, length: key.length, index });
    else if (!withCase) {
      const other = wholeIndex(lower, key);
      if (other !== -1)
        withoutCase = better(withoutCase, {
          entry,
          length: key.length,
          index: other,
        });
    }
  }
  return (withCase ?? withoutCase)?.entry;
}

/** The words before the name of a base that runeforging gives it, in English. */
const RUNE_WORDS = ["Runeforged ", "Runemastered "];

/**
 * The base a runeforged item is made from: `Runeforged Divine Crown` → `Divine Crown`, when the
 * table has it (727 of the 732 names of the table that start with these words at commit
 * 66029a3; the others are four bases and a skill gem, `Runeforged Blades`). The owner
 * never saw one drop, and NeverSink names none: a pasted one makes both stand out (decided by the
 * owner on 2026-12-22).
 */
export function plainBase(table: BaseTable, english: string): Base | undefined {
  const word = RUNE_WORDS.find((one) => english.startsWith(one));
  if (word === undefined) return undefined;
  return basesNamed(table, "en", english.slice(word.length))[0];
}
