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

/** The bases by their name in each language, written as `keyOf` writes it. */
export interface BaseTable {
  readonly en: ReadonlyMap<string, readonly Base[]>;
  readonly fr: ReadonlyMap<string, readonly Base[]>;
}

/**
 * A name as the lookups compare it: the same Unicode form, in lower case, without the spaces
 * around it. A copied name writes its capitals as the game does (`Exceptionnelle Targe de
 * mammouth`, where the table writes `Targe de mammouth`); no two bases of the table differ by
 * their case alone (a test).
 */
export function keyOf(name: string): string {
  return name.normalize("NFC").trim().toLowerCase();
}

function add(map: Map<string, Base[]>, name: string, base: Base): void {
  const key = keyOf(name);
  const list = map.get(key);
  if (!list) map.set(key, [base]);
  else if (!list.some((known) => known.english === base.english))
    list.push(base);
}

/** The table indexed by name, from the data of `bases.json`. */
export function readBaseTable(data: BaseTableData): BaseTable {
  const en = new Map<string, Base[]>();
  const fr = new Map<string, Base[]>();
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
  return table[language].get(keyOf(name)) ?? [];
}

/** The longest base name a name holds, and its bases. */
export interface FoundBase {
  /** The base name as the table writes it, in lower case (`keyOf`). */
  readonly name: string;
  readonly bases: readonly Base[];
}

/**
 * The base inside the name of a magic item, or of a normal item with a word of quality: the
 * longest name of the table the name holds, between spaces or at its ends (`Crackling Temple Maul
 * of the Brute` holds `Temple Maul`; `Piège en plomb Poli of Calamity`, `Piège en plomb`). A name
 * found inside a word isn't one (`Ring` in `Ringing`). Of two names of the same
 * length, the first in the name.
 */
export function baseInName(
  table: BaseTable,
  language: Language,
  name: string,
): FoundBase | undefined {
  const text = keyOf(name);
  let found: { key: string; index: number } | undefined;
  for (const key of table[language].keys()) {
    if (found && key.length < found.key.length) continue;
    for (
      let index = text.indexOf(key);
      index !== -1;
      index = text.indexOf(key, index + 1)
    ) {
      const end = index + key.length;
      const whole =
        (index === 0 || text[index - 1] === " ") &&
        (end === text.length || text[end] === " ");
      if (!whole) continue;
      if (
        !found ||
        key.length > found.key.length ||
        (key.length === found.key.length && index < found.index)
      )
        found = { key, index };
      break;
    }
  }
  return found && { name: found.key, bases: table[language].get(found.key)! };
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
