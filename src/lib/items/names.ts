// The names of the bases as the page writes them, in its language (specs.md, Content): the player
// reads them so on the ground. The profile, the rules and the filter keep the English ones.
import { basesNamed, type BaseTable, type Language } from "./bases";

/**
 * The names to write for the English bases of one thing: an item of the list, a drop of the
 * preview. Two bases of the same name are written once.
 */
export type NamesOf = (bases: readonly string[]) => readonly string[];

/** Each base under its English name. */
export const inEnglish: NamesOf = (bases) => bases;

/**
 * The names given one by one, by their English base: those the page is built with, before the table
 * is loaded. A base without one keeps its English name.
 */
export function namesAmong(names: Readonly<Record<string, string>>): NamesOf {
  return (bases) =>
    // `Object.hasOwn`: a base kept in the browser may hold any word, `constructor` too.
    bases.map((base) => (Object.hasOwn(names, base) ? names[base]! : base));
}

/**
 * The names of the table in a language. A French name of two bases (`Habits en mailles`) is written
 * alone for both, and with the English one beside it for one of them, which an English client
 * copied: the other base doesn't stand out. A base of two French names has the first of the table;
 * one the table doesn't have keeps its English name.
 */
export function namesIn(table: BaseTable, language: Language): NamesOf {
  const byBase = new Map<string, { name: string; named: readonly string[] }>();
  for (const { name, bases } of table[language].values()) {
    const named = bases.map((base) => base.english);
    for (const english of named)
      if (!byBase.has(english)) byBase.set(english, { name, named });
  }
  return (stored) => {
    // Whatever their capitals, as the rules read them (rules/items.ts).
    const bases = stored.map(
      (name) => basesNamed(table, "en", name)[0]?.english ?? name,
    );
    const names = bases.map((english) => {
      const entry = byBase.get(english);
      if (!entry) return english;
      const isWhole = entry.named.every((one) => bases.includes(one));
      return isWhole ? entry.name : `${entry.name} (${english})`;
    });
    return [...new Set(names)];
  };
}
