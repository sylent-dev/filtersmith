// The check of the table of the bases against the prefixes and suffixes of the game (review of
// step 6d-2): the base inside the name of a magic item is the longest name of the table the name
// holds, written with its capitals first (bases.ts, `baseInName`). That reading is wrong only
// when a base followed or preceded by an affix of the game writes the name of another base, the
// same capitals included, and the affix can roll on the shorter base. `npm run update:bases`
// reads the affixes of the RePoE fork (MIT; its data are read there, never redistributed) and
// stops on such a name, so that a patch that brings one is seen before the table is written.

import type { Language } from "./bases";

/** A modifier of the game, as far as the check reads it (`data/mods.json` of the RePoE fork). */
export interface Modifier {
  readonly name: string;
  readonly generation_type: string;
  readonly spawn_weights: readonly { tag: string; weight: number }[];
}

/** The modifiers of each prefix and suffix, by the name the game writes on an item. */
export interface Affixes {
  readonly prefix: ReadonlyMap<string, readonly Modifier[]>;
  readonly suffix: ReadonlyMap<string, readonly Modifier[]>;
}

/** `<if:MS>{Corsé}<elif:FS>{Corsée}<elif:MP>{Corsés}<elif:FP>{Corsées}`: the forms of each gender. */
const FORM = /\{([^}]*)\}/g;

/** The names an affix is written with: one, or one for each gender and number in French. */
export function formsOf(name: string): string[] {
  if (!name.includes("<if:")) return [name];
  const forms = [...name.matchAll(FORM)].map((match) => match[1]);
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

/** The fewest affixes a language may have: a file cut short stops the update. */
export const MINIMUM_AFFIXES = 1000;

/**
 * The prefixes and suffixes of `mods.json` in a language, every domain: what a magic item may
 * write around its base. Throws on a file that isn't what the check reads.
 */
export function readAffixes(mods: unknown, language: string): Affixes {
  if (typeof mods !== "object" || mods === null || Array.isArray(mods))
    throw new Error(`The ${language} modifiers aren't an object of modifiers.`);
  const prefix = new Map<string, Modifier[]>();
  const suffix = new Map<string, Modifier[]>();
  for (const [id, mod] of Object.entries(mods)) {
    if (!isModifier(mod))
      throw new Error(
        `The ${language} modifier ${id} has no name, generation type or spawn weights.`,
      );
    const map =
      mod.generation_type === "prefix"
        ? prefix
        : mod.generation_type === "suffix"
          ? suffix
          : undefined;
    if (!map || mod.name === "") continue;
    for (const form of formsOf(mod.name)) {
      const list = map.get(form);
      if (list) list.push(mod);
      else map.set(form, [mod]);
    }
  }
  if (prefix.size + suffix.size < MINIMUM_AFFIXES)
    throw new Error(
      `The ${language} modifiers have ${prefix.size + suffix.size} prefixes and suffixes, fewer than ${MINIMUM_AFFIXES}: the file is cut short.`,
    );
  return { prefix, suffix };
}

/** The tags of each base, by its English name (`data/base_items.json` of the RePoE fork). */
export function readBaseTags(baseItems: unknown): Map<string, Set<string>> {
  if (
    typeof baseItems !== "object" ||
    baseItems === null ||
    Array.isArray(baseItems)
  )
    throw new Error("The base items aren't an object of bases.");
  const tags = new Map<string, Set<string>>();
  for (const [id, base] of Object.entries(baseItems)) {
    const { name, tags: own } = (base ?? {}) as Record<string, unknown>;
    if (
      typeof name !== "string" ||
      !Array.isArray(own) ||
      !own.every((tag) => typeof tag === "string")
    )
      throw new Error(`The base item ${id} has no name or tags.`);
    // A name of several bases has the tags of them all: an affix rolls on it if on one of them.
    const known = tags.get(name) ?? new Set<string>();
    for (const tag of own) known.add(tag);
    tags.set(name, known);
  }
  return tags;
}

/**
 * Whether the modifier can roll on a base of these tags: the first of its spawn weights whose tag
 * the base has decides, as the game reads them.
 */
export function rollsOn(mod: Modifier, tags: ReadonlySet<string>): boolean {
  const first = mod.spawn_weights.find(({ tag }) => tags.has(tag));
  return first !== undefined && first.weight > 0;
}

/** A base a magic item can have: its English name, and its name in the language. */
export interface MagicBase {
  readonly english: string;
  readonly name: string;
}

/**
 * A name of a base that is another base with an affix of the game: `Prismatic Ring`, `Ring` after
 * the prefix `Prismatic`. Told apart when the game writes the affix with other capitals
 * (`Cotte de mailles funeste`, the base; `Cotte de mailles Funeste`, Chain Mail with the prefix),
 * or when the affix never rolls on the shorter base (`Prismatic` rolls on jewels alone).
 */
export interface Ambiguity {
  readonly language: Language;
  /** The longer base, the one `baseInName` reads. */
  readonly longer: string;
  /** The shorter base and the affix that would write the same name. */
  readonly shorter: string;
  readonly affix: string;
  readonly side: "prefix" | "suffix";
  readonly toldApart: "by the capitals" | "never rolls" | undefined;
}

/**
 * The names of a base that are another base with an affix, in a language: in English, a prefix
 * comes before the base and a suffix after it; in French, both after it. Compared in lower case,
 * as `baseInName` falls back to; told apart as `Ambiguity` says.
 */
export function findAmbiguities(
  language: Language,
  bases: readonly MagicBase[],
  affixes: Affixes,
  tags: ReadonlyMap<string, ReadonlySet<string>>,
): Ambiguity[] {
  const byLowerCase = new Map<string, MagicBase>();
  for (const base of bases) byLowerCase.set(base.name.toLowerCase(), base);
  const lowerForms = (map: ReadonlyMap<string, readonly Modifier[]>) => {
    const forms = new Map<
      string,
      { form: string; mods: readonly Modifier[] }[]
    >();
    for (const [form, mods] of map) {
      const key = form.toLowerCase();
      forms.set(key, [...(forms.get(key) ?? []), { form, mods }]);
    }
    return forms;
  };
  const sides = {
    prefix: lowerForms(affixes.prefix),
    suffix: lowerForms(affixes.suffix),
  };

  const found: Ambiguity[] = [];
  for (const longer of bases) {
    const words = longer.name.split(" ");
    for (let cut = 1; cut < words.length; cut += 1) {
      const head = words.slice(0, cut).join(" ");
      const tail = words.slice(cut).join(" ");
      const splits: {
        shorter: string;
        affix: string;
        side: "prefix" | "suffix";
        write: (form: string, base: string) => string;
      }[] =
        language === "en"
          ? [
              {
                shorter: tail,
                affix: head,
                side: "prefix",
                write: (form, base) => `${form} ${base}`,
              },
              {
                shorter: head,
                affix: tail,
                side: "suffix",
                write: (form, base) => `${base} ${form}`,
              },
            ]
          : (["prefix", "suffix"] as const).map((side) => ({
              shorter: head,
              affix: tail,
              side,
              write: (form, base) => `${base} ${form}`,
            }));
      for (const split of splits) {
        const shorter = byLowerCase.get(split.shorter.toLowerCase());
        if (!shorter || shorter.english === longer.english) continue;
        for (const { form, mods } of sides[split.side].get(
          split.affix.toLowerCase(),
        ) ?? []) {
          const baseTags = tags.get(shorter.english);
          const toldApart =
            split.write(form, shorter.name) !== longer.name
              ? "by the capitals"
              : baseTags && !mods.some((mod) => rollsOn(mod, baseTags))
                ? "never rolls"
                : undefined;
          found.push({
            language,
            longer: longer.name,
            shorter: shorter.name,
            affix: form,
            side: split.side,
            toldApart,
          });
        }
      }
    }
  }
  return found;
}

/**
 * Every ambiguity of the table in English and in French; throws, so that nothing is written, on
 * one that neither the capitals nor the spawn weights tell apart: `baseInName` would read such a
 * name as the longer base, where the game may have written the shorter one with its affix. Decide
 * then what the field does of it (both bases, as for a French name of two), and write it here.
 */
export function checkAffixes(input: {
  readonly magicBases: Readonly<Record<Language, readonly MagicBase[]>>;
  readonly affixes: Readonly<Record<Language, Affixes>>;
  readonly tags: ReadonlyMap<string, ReadonlySet<string>>;
}): Ambiguity[] {
  const found = (["en", "fr"] as const).flatMap((language) =>
    findAmbiguities(
      language,
      input.magicBases[language],
      input.affixes[language],
      input.tags,
    ),
  );
  const open = found.filter((one) => one.toldApart === undefined);
  if (open.length > 0)
    throw new Error(
      `A magic item may write these names either way, and nothing tells them apart: ${open
        .map(
          ({ language, longer, shorter, affix }) =>
            `${longer} (${language}: ${shorter} with the affix ${affix})`,
        )
        .join(
          "; ",
        )}. Decide what the field reads of them (src/lib/items/affixes.ts).`,
    );
  return found;
}
