// The check of the reading of a magic name against the prefixes and suffixes of the game
// (review of step 6d-2, decided by the owner on 2026-12-22): `npm run update:bases` reads the
// affixes and the bases of the game from the RePoE fork (MIT; read there, never redistributed),
// writes every name a magic item of the table can have with one affix, and those with two where
// the reading could differ, and reads each with `baseInName` itself, on the whole table. A name
// read as another base stops the update, so that a patch that brings one is seen before the table
// is written; and so do data of the fork that look degraded.

import {
  baseInName,
  keyOf,
  normalise,
  type BaseTable,
  type Language,
} from "./bases";

/** A modifier of the game, as far as the check reads it (`data/mods.json` of the RePoE fork). */
export interface Modifier {
  readonly name: string;
  readonly generation_type: string;
  readonly domain: string;
  readonly spawn_weights: readonly { tag: string; weight: number }[];
}

/** A prefix or a suffix as the game writes it on an item, and its modifiers. */
export interface Affix {
  readonly form: string;
  readonly mods: readonly Modifier[];
}

export interface Affixes {
  readonly prefix: readonly Affix[];
  readonly suffix: readonly Affix[];
}

/** A base of the game: its tags and its domains (`data/base_items.json` of the RePoE fork). */
export interface GameBase {
  readonly tags: ReadonlySet<string>;
  readonly domains: ReadonlySet<string>;
}

/**
 * What tells data of the fork cut short or degraded, measured at its commit 789d4e6 (the game
 * 1.0.0.5.3, 2026-12-22): 2,181 forms of prefixes and suffixes in English, 3,644 in French (one
 * for each gender and number), 334 French forms written as an English one, 1,590 of the 2,703
 * prefixes and suffixes of the equipment (the domain `item`) with a positive weight somewhere, no
 * base without tags; 259,731 magic names written in English and 442,923 in French, and every base
 * of the equipment or of a flask with a prefix and a suffix that roll on it, in each language (the
 * bases without are keys, fragments, the logbook and Prospero's Coin).
 */
export const MINIMUM_FORMS: Readonly<Record<Language, number>> = {
  en: 1800,
  fr: 3000,
};
export const MAXIMUM_FRENCH_FORMS_AS_ENGLISH = 500;
export const MINIMUM_SHARE_WITH_WEIGHT = 0.4;

export interface Limits {
  /** The fewest names the check must write in each language. */
  readonly names: Readonly<Record<Language, number>>;
  /** The domains whose every base must have a prefix and a suffix that roll on it. */
  readonly domainsWithAffixes: readonly string[];
  /** The most bases a magic item can have that the fork may not know. */
  readonly unknownBases: number;
}

/**
 * The fork and Exiled Exchange 2 are never at the same patch the same day. A base the fork doesn't
 * know is one it doesn't have yet, or one a patch renamed or removed that Exiled Exchange 2 still
 * has (`Runemastered Torment Jacket`, renamed by the patch 1.0.1). Five go on, printed by the
 * update, with their magic names unchecked; more is data cut short, or a patch to wait for.
 */
export const LIMITS: Limits = {
  names: { en: 200_000, fr: 350_000 },
  domainsWithAffixes: ["item", "flask"],
  unknownBases: 5,
};

/** `<if:MS>{Corsé}<elif:FS>{Corsée}<elif:MP>{Corsés}<elif:FP>{Corsées}`: the forms of each gender. */
const FORM = /\{([^}]*)\}/g;

/** The names an affix is written with, normalised: one, or one for each gender and number. */
export function formsOf(name: string): string[] {
  if (!name.includes("<if:")) return [normalise(name)];
  const forms = [...name.matchAll(FORM)].map((match) => normalise(match[1]));
  if (forms.length === 0)
    throw new Error(
      `The name of the affix ${name} has no form the check reads.`,
    );
  return [...new Set(forms)];
}

function isModifier(value: unknown): value is Modifier {
  if (typeof value !== "object" || value === null) return false;
  const mod = value as Record<string, unknown>;
  return (
    typeof mod.name === "string" &&
    typeof mod.generation_type === "string" &&
    typeof mod.domain === "string" &&
    Array.isArray(mod.spawn_weights) &&
    mod.spawn_weights.every(
      (one: unknown) =>
        typeof one === "object" &&
        one !== null &&
        typeof (one as Record<string, unknown>).tag === "string" &&
        typeof (one as Record<string, unknown>).weight === "number",
    )
  );
}

/**
 * The prefixes and suffixes of `mods.json` in a language, every domain, by the forms the game
 * writes. Throws on a file that isn't what the check reads, or that looks cut short or degraded.
 */
export function readAffixes(mods: unknown, language: Language): Affixes {
  if (typeof mods !== "object" || mods === null || Array.isArray(mods))
    throw new Error(`The ${language} modifiers aren't an object of modifiers.`);
  const sides = {
    prefix: new Map<string, Modifier[]>(),
    suffix: new Map<string, Modifier[]>(),
  };
  let affixes = 0;
  let withWeight = 0;
  for (const [id, mod] of Object.entries(mods)) {
    if (!isModifier(mod))
      throw new Error(
        `The ${language} modifier ${id} has no name, generation type, domain or spawn weights.`,
      );
    if (mod.generation_type !== "prefix" && mod.generation_type !== "suffix")
      continue;
    if (mod.domain === "item") {
      affixes += 1;
      if (mod.spawn_weights.some(({ weight }) => weight > 0)) withWeight += 1;
    }
    if (mod.name === "") continue;
    const map = sides[mod.generation_type];
    for (const form of formsOf(mod.name)) {
      if (form === "") continue;
      const list = map.get(form);
      if (list) list.push(mod);
      else map.set(form, [mod]);
    }
  }
  const forms = sides.prefix.size + sides.suffix.size;
  if (forms < MINIMUM_FORMS[language])
    throw new Error(
      `The ${language} modifiers have ${forms} forms of prefixes and suffixes, fewer than ${MINIMUM_FORMS[language]}: the file is cut short.`,
    );
  if (withWeight < affixes * MINIMUM_SHARE_WITH_WEIGHT)
    throw new Error(
      `Only ${withWeight} of the ${affixes} ${language} prefixes and suffixes of the equipment have a positive weight: the spawn weights are lost.`,
    );
  const list = (map: Map<string, Modifier[]>) =>
    [...map].map(([form, mods]) => ({ form, mods }));
  return { prefix: list(sides.prefix), suffix: list(sides.suffix) };
}

/** The bases of the game by their English name; throws on a base without its name or its tags. */
export function readGameBases(baseItems: unknown): Map<string, GameBase> {
  if (
    typeof baseItems !== "object" ||
    baseItems === null ||
    Array.isArray(baseItems)
  )
    throw new Error("The base items aren't an object of bases.");
  const bases = new Map<string, { tags: Set<string>; domains: Set<string> }>();
  for (const [id, base] of Object.entries(baseItems)) {
    const { name, tags, domain } = (base ?? {}) as Record<string, unknown>;
    if (
      typeof name !== "string" ||
      typeof domain !== "string" ||
      !Array.isArray(tags) ||
      tags.length === 0 ||
      !tags.every((tag) => typeof tag === "string")
    )
      throw new Error(`The base item ${id} has no name, domain or tags.`);
    // A name of several bases has the tags and domains of them all: an affix rolls on it if on
    // one of them.
    const known = bases.get(name) ?? { tags: new Set(), domains: new Set() };
    for (const tag of tags as string[]) known.tags.add(tag);
    known.domains.add(domain);
    bases.set(name, known);
  }
  return bases;
}

/**
 * Whether the modifier can roll on the base: of its domain, and the first of its spawn weights
 * whose tag the base has above zero, as the game reads them.
 */
export function rollsOn(mod: Modifier, base: GameBase): boolean {
  if (!base.domains.has(mod.domain)) return false;
  const first = mod.spawn_weights.find(({ tag }) => base.tags.has(tag));
  return first !== undefined && first.weight > 0;
}

/** A base a magic item can have: its English name, and its name in the language. */
export interface MagicBase {
  readonly english: string;
  readonly name: string;
}

/** A name a magic item can have that `baseInName` reads as another base, or as none. */
export interface Misread {
  readonly language: Language;
  readonly written: string;
  readonly base: string;
  readonly read: string | undefined;
}

export interface CheckInput {
  /** The table as the site reads it (`readBaseTable` of the table built). */
  readonly table: BaseTable;
  readonly magicBases: Readonly<Record<Language, readonly MagicBase[]>>;
  readonly affixes: Readonly<Record<Language, Affixes>>;
  readonly gameBases: ReadonlyMap<string, GameBase>;
}

export interface CheckResult {
  /** How many names were written and read, in each language. */
  readonly names: Readonly<Record<Language, number>>;
  readonly misread: readonly Misread[];
  /** The bases a magic item can have that the fork doesn't know: nothing checks their names. */
  readonly unknown: readonly string[];
  /** For each language, the bases with no prefix or no suffix that rolls on them. */
  readonly bare: Readonly<Record<Language, readonly GameBaseName[]>>;
}

/** A base with its domains, as the check names one. */
export interface GameBaseName {
  readonly english: string;
  readonly domains: readonly string[];
}

const hasOf = (text: string) => text.split(" ").includes("of");

/**
 * The names of a base with one affix, in the order of the language (in English, a prefix before
 * the base and a suffix after it; in French, both after it), and those with two where the reading
 * of the names with one doesn't tell that of the name with both:
 * - in English, `baseInName` reads the words before ` of `: with a suffix that starts with `of`,
 *   the name with both reads as the name with the prefix, unless the base or the prefix holds
 *   `of` itself;
 * - in French, it reads the longest name that opens the name: with both, it reads another base
 *   only if a longer base starts with this base and the prefix (`longer`).
 *
 * Both rest on the reading where the game writes the base finding it in every name with one
 * affix, with its capitals: a name with two it doesn't write then never falls back to the reading
 * anywhere. A change of `baseInName` that breaks this must write every name with two affixes.
 */
function namesOf(
  language: Language,
  name: string,
  prefixes: readonly string[],
  suffixes: readonly string[],
  frenchKeys: readonly string[],
): string[] {
  if (language === "en") {
    const names = [
      ...prefixes.map((prefix) => `${prefix} ${name}`),
      ...suffixes.map((suffix) => `${name} ${suffix}`),
    ];
    for (const prefix of prefixes)
      for (const suffix of suffixes)
        if (!suffix.startsWith("of ") || hasOf(name) || hasOf(prefix))
          names.push(`${prefix} ${name} ${suffix}`);
    return names;
  }
  const names = [...prefixes, ...suffixes].map((affix) => `${name} ${affix}`);
  const start = `${keyOf(name)} `;
  const longer = frenchKeys
    .filter((key) => key.startsWith(start))
    .map((key) => key.slice(start.length));
  for (const prefix of prefixes) {
    const key = `${prefix.toLowerCase()} `;
    if (longer.some((rest) => rest.startsWith(key)))
      for (const suffix of suffixes) names.push(`${name} ${prefix} ${suffix}`);
  }
  return names;
}

/** Every name the check writes, read with `baseInName`. */
export function simulate(input: CheckInput): CheckResult {
  const names = { en: 0, fr: 0 };
  const misread: Misread[] = [];
  const unknown = new Set<string>();
  const bare: Record<Language, GameBaseName[]> = { en: [], fr: [] };
  const frenchKeys = [...input.table.fr.keys()];
  for (const language of ["en", "fr"] as const) {
    for (const base of input.magicBases[language]) {
      const game = input.gameBases.get(base.english);
      if (!game) {
        unknown.add(base.english);
        continue;
      }
      const forms = (affixes: readonly Affix[]) =>
        affixes
          .filter(({ mods }) => mods.some((mod) => rollsOn(mod, game)))
          .map(({ form }) => form);
      const prefixes = forms(input.affixes[language].prefix);
      const suffixes = forms(input.affixes[language].suffix);
      if (prefixes.length === 0 || suffixes.length === 0)
        bare[language].push({
          english: base.english,
          domains: [...game.domains].sort(),
        });
      for (const written of namesOf(
        language,
        base.name,
        prefixes,
        suffixes,
        frenchKeys,
      )) {
        names[language] += 1;
        const read = baseInName(input.table, language, written);
        if (!read?.bases.some(({ english }) => english === base.english))
          misread.push({
            language,
            written,
            base: base.english,
            read: read?.name,
          });
      }
    }
  }
  return { names, misread, unknown: [...unknown].sort(), bare };
}

/**
 * The check `npm run update:bases` runs before it writes the table; throws on French affixes left
 * in English, on more bases a magic item can have that the fork doesn't know than the update goes
 * on with (their names go unchecked: `unknown` names them, for the update to print), on a name
 * read as another base (decide then how the field reads it, and write it in `baseInName`), and on
 * names too few, or a base of the equipment or a
 * flask with no prefix or no suffix: the domains, the tags or the weights of the fork are lost
 * (`limits`, the measured ones but in the tests of the check).
 */
export function checkAffixes(
  input: CheckInput,
  limits: Limits = LIMITS,
): CheckResult {
  const formsIn = (affixes: Affixes) =>
    new Set([...affixes.prefix, ...affixes.suffix].map(({ form }) => form));
  const english = formsIn(input.affixes.en);
  const asEnglish = [...formsIn(input.affixes.fr)].filter((form) =>
    english.has(form),
  ).length;
  if (asEnglish > MAXIMUM_FRENCH_FORMS_AS_ENGLISH)
    throw new Error(
      `${asEnglish} French forms of affixes are English ones, more than ${MAXIMUM_FRENCH_FORMS_AS_ENGLISH}: the French modifiers of the RePoE fork are not translated.`,
    );
  const result = simulate(input);
  if (result.unknown.length > limits.unknownBases)
    throw new Error(
      `The RePoE fork doesn't know these ${result.unknown.length} bases, more than ${limits.unknownBases}, whose magic names can't be checked: ${result.unknown.join(", ")}. Run the update again once the fork has them, or, if a patch renamed or removed them, once Exiled Exchange 2 has that patch.`,
    );
  if (result.misread.length > 0) {
    const shown = result.misread
      .slice(0, 20)
      .map(
        ({ language, written, base, read }) =>
          `${written} (${language}: ${base}, read ${read ?? "as none"})`,
      )
      .join("; ");
    const more =
      result.misread.length > 20
        ? ` and ${result.misread.length - 20} more`
        : "";
    throw new Error(
      `These names of magic items are read as another base: ${shown}${more}. Decide how the field reads them (baseInName in src/lib/items/bases.ts).`,
    );
  }
  for (const language of ["en", "fr"] as const) {
    if (result.names[language] < limits.names[language])
      throw new Error(
        `Only ${result.names[language]} ${language} names of magic items were written, fewer than ${limits.names[language]}: the domains, the tags or the spawn weights of the RePoE fork are lost.`,
      );
    const bare = result.bare[language].filter(({ domains }) =>
      domains.some((domain) => limits.domainsWithAffixes.includes(domain)),
    );
    if (bare.length > 0)
      throw new Error(
        `These bases have no ${language} prefix or no suffix that rolls on them: ${bare
          .slice(0, 20)
          .map(({ english }) => english)
          .join(
            ", ",
          )}${bare.length > 20 ? ` and ${bare.length - 20} more` : ""}. The domains or the tags of the RePoE fork are lost.`,
      );
  }
  return result;
}
