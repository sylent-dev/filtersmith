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

/** A name of the table, and every English base it names. */
interface Named {
  readonly name: string;
  readonly of: readonly string[];
}

/**
 * The names of the table in a language. A French name of two bases (`Habits en mailles`) is written
 * alone for both, and with the English one beside it for one of them, which an English client
 * copied. A base of two French names has both: the two helmets of the game named `Runeforged
 * Gladiatorial Helm` stand out together. One the table doesn't have keeps its English name.
 */
export function namesIn(table: BaseTable, language: Language): NamesOf {
  const byBase = new Map<string, Named[]>();
  for (const { name, bases } of table[language].values()) {
    const of = bases.map((base) => base.english);
    for (const english of of) {
      const known = byBase.get(english);
      if (known) known.push({ name, of });
      else byBase.set(english, [{ name, of }]);
    }
  }
  return (stored) => {
    // Whatever their capitals, as the rules read them (rules/items.ts).
    const bases = stored.map(
      (name) => basesNamed(table, "en", name)[0]?.english ?? name,
    );
    const names = bases.flatMap((english) => {
      const named = byBase.get(english) ?? [{ name: english, of: [english] }];
      return named.map(({ name, of }) =>
        of.every((one) => bases.includes(one)) ? name : `${name} (${english})`,
      );
    });
    return [...new Set(names)];
  };
}
