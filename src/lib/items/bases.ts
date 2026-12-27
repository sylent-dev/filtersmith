// The lookups a pasted item needs in the table of the bases (specs.md, Your items): the English
// base of a name in the language of the client, the base inside the name of a magic item, the
// base a runeforged item is made from. The table is loaded only for a player who has items or goes
// to paste one (`loadBaseTable`), never with the page.

import { loadOnce } from "../load-once";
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
 * time this is called (about 156 KB, 31 KB compressed). One table for the whole page: the field,
 * the preview and the download read the same.
 */
export const loadBaseTable = loadOnce(async (): Promise<BaseTable> => {
  // TypeScript reads the rows of the JSON as arrays, not as the tuples `BaseRow` names: the file
  // is written by `npm run update:bases` alone, and its tests read it as the table.
  const data = (await import("./exiled-exchange-2/bases.json"))
    .default as unknown as BaseTableData;
  return readBaseTable(data);
});

/**
 * The bases of a whole name in the language: none for a name the table doesn't know; two for the
 * few French names of two English bases (`Habits en mailles`: `Chain Vestments` and `Mail
 * Vestments`), which the copied text can't tell apart.
 */
export function basesNamed(
  table: BaseTable,
  language: Language,
  name: string,
): readonly Base[] {
  return table[language].get(keyOf(name))?.bases ?? [];
}

/** The entry of the table a part of a name is, written as the pass compares it. */
function lookup(
  table: BaseTable,
  language: Language,
  part: string,
  withCase: boolean,
): TableName | undefined {
  const entry = table[language].get(withCase ? part.toLowerCase() : part);
  return entry && (!withCase || entry.name === part) ? entry : undefined;
}

/**
 * The base where the game writes it: in English, after the prefix, the words that end the name or
 * come before `of`, where every suffix of the equipment starts; in French, the words that open
 * the name. The longest such name of the table.
 */
function byPlace(
  table: BaseTable,
  language: Language,
  words: readonly string[],
  withCase: boolean,
): TableName | undefined {
  const of = words.indexOf("of");
  const before = language === "fr" || of === -1 ? words : words.slice(0, of);
  // The longest tail in English, the longest head in French.
  for (let length = before.length; length > 0; length -= 1) {
    const part =
      language === "en" ? before.slice(-length) : before.slice(0, length);
    const entry = lookup(table, language, part.join(" "), withCase);
    if (entry) return entry;
  }
  return undefined;
}

/**
 * The longest name of the table the name holds anywhere as whole words, between spaces (`Ring`
 * isn't in `Ringing`, nor `émeraude` in `d'émeraude`); of two of the same length, the first in
 * the name.
 */
function anywhere(
  table: BaseTable,
  language: Language,
  words: readonly string[],
  withCase: boolean,
): TableName | undefined {
  let found: TableName | undefined;
  for (let start = 0; start < words.length; start += 1)
    for (let end = words.length; end > start; end -= 1) {
      const entry = lookup(
        table,
        language,
        words.slice(start, end).join(" "),
        withCase,
      );
      if (entry) {
        if (!found || entry.name.length > found.name.length) found = entry;
        break;
      }
    }
  return found;
}

/**
 * The base inside the name of a magic item, or of a normal item with a word of quality (review of
 * step 6d-2, decided by the owner on 2026-12-22):
 *
 * 1. **Where the game writes it**: in English, the longest name of the table that ends the name
 *    or comes before ` of ` (`Sanguine Iron Ring of the Fox` holds `Iron Ring`, not the currency
 *    `Sanguine Iron`; `Heavy Crown Mace`, `Crown Mace`, not the helmet `Heavy Crown`); in French,
 *    the longest that opens it.
 * 2. Only when none is found there, **anywhere** in the name: two suffixes of the jewels don't
 *    start with `of` (`Emerald Deepening`), nor those of Prospero’s Coin (`Prospero's Coin -
 *    Reaper`), some bases hold `of` (`Mark of Silas`), and a normal item writes its word of
 *    quality before its base, with no affix (`Exceptionnelle Targe de mammouth`).
 *
 * Each written with its capitals first, then in lower case: a French prefix comes after the base,
 * where a base writes its adjectives, but the game writes the prefix with a capital and the
 * adjective without (`Cotte de mailles Funeste` is Chain Mail with a prefix, `Cotte de mailles
 * funeste` is Death Mail); the lower case is for a name typed by hand. `npm run update:bases`
 * writes every name a magic item can have with one affix, and those with two where a longer base
 * could start, and reads each with this function: a name read as another base stops it
 * (src/lib/items/affixes.ts).
 */
export function baseInName(
  table: BaseTable,
  language: Language,
  name: string,
): TableName | undefined {
  const exact = normalise(name);
  const words = exact === "" ? [] : exact.split(" ");
  const lower = words.map((word) => word.toLowerCase());
  return (
    byPlace(table, language, words, true) ??
    byPlace(table, language, lower, false) ??
    anywhere(table, language, words, true) ??
    anywhere(table, language, lower, false)
  );
}

/** The words before the name of a base that runeforging gives it, in English. */
export const RUNE_WORDS = ["Runeforged ", "Runemastered "] as const;

/**
 * The base a runeforged item is made from: `Runeforged Divine Crown` → `Divine Crown`, when the
 * table has it (763 of the 769 names of the table that start with these words at commits
 * 66029a3 and a81cb43; the others are five bases and a skill gem, `Runeforged Blades`). The owner
 * never saw one drop, and NeverSink names none: a pasted one makes both stand out (decided by the
 * owner on 2026-12-22).
 */
export function plainBase(table: BaseTable, english: string): Base | undefined {
  const word = RUNE_WORDS.find((one) => english.startsWith(one));
  if (word === undefined) return undefined;
  return basesNamed(table, "en", english.slice(word.length))[0];
}
