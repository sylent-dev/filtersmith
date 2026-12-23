// The items the player pastes (specs.md, Your items): the text of an item copied in the game
// (Ctrl+C over it) read into the English bases and the rarity a block of the filter names, or a
// refusal with its reason; and the list of the items, as the profile keeps it. The texts the
// player reads are the island's (src/i18n/en.json): here, the reasons are codes.

import {
  baseInName,
  basesNamed,
  normalise,
  type Base,
  type BaseTable,
  type Language,
} from "./bases";

/**
 * The rarity a pasted item stands out with: a normal and a magic item are one (a base to craft
 * on is one or the other); the rarity lines `Currency`, `Gem` and `Quest` aren't rarities a
 * filter reads, and every item of their base stands out, whatever its rarity.
 */
export const ITEM_RARITIES = [
  "normal-magic",
  "rare",
  "unique",
  "currency",
  "gem",
  "quest",
] as const;
export type ItemRarity = (typeof ITEM_RARITIES)[number];

/** An item of the list: what the profile keeps of it, never the text pasted. */
export interface PastedItem {
  /**
   * The English bases the copied name is, as the table writes them: one, or two for the seven
   * French names of two bases (`Habits en mailles`), which the text can't tell apart.
   */
  readonly bases: readonly string[];
  readonly rarity: ItemRarity;
}

/** The most items the list holds (decided by the owner on 2026-12-22). */
export const MAX_ITEMS = 20;

/**
 * Why a text isn't added, in the order the field says them, the first that holds: not the text
 * of an item; a client of another language; a skill gem that doesn't drop as it is; an item
 * whose level or tier matters; a base the table doesn't know.
 */
export type ReadRefusal =
  "not-an-item" | "language" | "gem" | "levelled" | "unknown";

/** Why an item read isn't added to the list: it is there already, or the list is full. */
export type AddRefusal = "duplicate" | "full";

export type ItemReading =
  { readonly item: PastedItem } | { readonly refusal: ReadRefusal };

/** The rarity line of a copy, as `readItem` sorts it. */
type CopiedRarity = "normal" | "magic" | ItemRarity;

/**
 * The lines of the name plate of a client, from the client strings of Exiled Exchange 2 at the
 * commit of the table (`renderer/public/data/<language>/client_strings.js`): `ITEM_CLASS`,
 * `RARITY` and the `RARITY_…` values; `CANNOT_USE_ITEM`, the line the game writes under the
 * rarity when the character can't use the item, which then moves the name to the next section;
 * and `ITEM_SUPERIOR` and `ITEM_EXCEPTIONAL`, the words of quality of a base written alone,
 * with the base they leave.
 * Written as `normalise` gives them; the rarity of a divination card, which Path of Exile 2
 * hasn't, is left out.
 */
const CLIENTS: Readonly<
  Record<
    Language,
    {
      readonly itemClass: string;
      readonly rarity: string;
      readonly rarities: Readonly<Record<string, CopiedRarity>>;
      readonly cannotUse: string;
      readonly quality: readonly RegExp[];
    }
  >
> = {
  en: {
    itemClass: "Item Class: ",
    rarity: "Rarity: ",
    rarities: {
      Normal: "normal",
      Magic: "magic",
      Rare: "rare",
      Unique: "unique",
      Currency: "currency",
      Gem: "gem",
      Quest: "quest",
    },
    cannotUse: "You cannot use this item",
    quality: [/^Superior (.+)$/i, /^Exceptional (.+)$/i],
  },
  fr: {
    itemClass: "Classe d'objet: ",
    rarity: "Rareté: ",
    rarities: {
      Normal: "normal",
      Magique: "magic",
      Rare: "rare",
      Unique: "unique",
      "Objet monétaire": "currency",
      Gemme: "gem",
      Quête: "quest",
    },
    cannotUse: "Vous ne pouvez pas utiliser cet objet",
    quality: [
      /^(.+) (?:supérieur|supérieure|supérieurs|supérieures)$/i,
      /^(?:Exceptionnel|Exceptionnelle|Exceptionnels|Exceptionnelles) (.+)$/i,
    ],
  },
};

/**
 * The first two lines of the clients of the other languages, from the same file (`ITEM_CLASS`
 * and `RARITY`, of `de`, `es`, `pt`, `ru`, `ja`, `ko`, `cmn-Hant`, `th`): a copy of one of them
 * is told apart from a text that isn't a copy (specs.md, Your items; the other languages are in
 * the backlog).
 */
const OTHER_CLIENTS: readonly string[] = [
  "Gegenstandsklasse: ",
  "Seltenheit: ",
  "Clase de objeto: ",
  "Rareza: ",
  "Classe do Item: ",
  "Raridade: ",
  "Класс предмета: ",
  "Редкость: ",
  "アイテムクラス: ",
  "レアリティ: ",
  "아이템 종류: ",
  "아이템 희귀도: ",
  "物品種類: ",
  "稀有度: ",
  "ชนิดไอเทม: ",
  "ความหายาก: ",
];

/** The line between two sections of a copy. */
const SEPARATOR = "--------";

/**
 * The lines of a copy, as the game writes them: the line ends of every system, without the
 * zero-width spaces of the icons of the gems nor the markup of the game (`<<set:MS>>`, and of
 * `<if:…>{…}<else>{…}` the first case, as Exiled Exchange 2 reads it), each line normalised and
 * the empty ones left out.
 */
function linesOf(text: string): string[] {
  return text
    .replace(/\u200b/g, "")
    .split(/\r\n|\r|\n|\u2028|\u2029/)
    .map((line) =>
      normalise(
        line
          .replace(/<<set:.+?>>/g, "")
          .replace(
            /<(if:.+?|elif:.+?|else)>\{(.+?)\}/g,
            (_, kind: string, body: string) =>
              kind.startsWith("if:") ? body : "",
          ),
      ),
    )
    .filter((line) => line !== "");
}

/** The sections of a copy, between its separators. */
function sectionsOf(lines: readonly string[]): string[][] {
  const sections: string[][] = [[]];
  for (const line of lines)
    if (line === SEPARATOR) sections.push([]);
    else sections[sections.length - 1].push(line);
  return sections.filter((section) => section.length > 0);
}

/** The name plate of a copy: its language, its rarity line and the lines of its name. */
interface NamePlate {
  readonly language: Language;
  readonly rarity: string;
  readonly names: readonly string[];
}

/**
 * The name plate of a copy in English or in French: the line of the item class, which the game
 * leaves out of some gems, then the rarity, then the name, in the first section, or in the
 * second when the game writes there that the character can't use the item. `language` when the
 * text is the copy of a client of another language, nothing when it isn't a copy.
 */
function namePlateOf(text: string): NamePlate | "language" | undefined {
  const sections = sectionsOf(linesOf(text));
  const first = sections[0] ?? [];
  for (const language of ["en", "fr"] as const) {
    const client = CLIENTS[language];
    const lines = first[0]?.startsWith(client.itemClass)
      ? first.slice(1)
      : first;
    if (!lines[0]?.startsWith(client.rarity)) continue;
    let names = lines.slice(1);
    if (names.length === 1 && names[0].startsWith(client.cannotUse))
      names = sections[1] ?? [];
    return {
      language,
      rarity: lines[0].slice(client.rarity.length),
      names,
    };
  }
  const isOther = first
    .slice(0, 2)
    .some((line) => OTHER_CLIENTS.some((label) => line.startsWith(label)));
  return isOther ? "language" : undefined;
}

/**
 * The bases of the name of an item, by its rarity (specs.md, Your items, What the field reads):
 *
 * - a rare or unique item writes its name, then its base on the next line, or its base alone
 *   while it is unidentified;
 * - a normal item writes its base alone;
 * - a base written alone, of a normal item or of a rare or unique one not identified yet, may
 *   have a word of quality (`Superior Iron Ring`, `Jambières de tisserand supérieures`), taken
 *   off: never a base found inside a longer name, which would read a base a patch brought
 *   (`Superior Patched Ring`) as a shorter one (`Ring`);
 * - a magic item writes its base inside its name, or alone while unidentified: read by
 *   `baseInName` alone, which `npm run update:bases` checks on every magic name of the game,
 *   with its capitals first (`Cotte de mailles Funeste` is a Chain Mail with a prefix, where the
 *   whole name in lower case would be a Death Mail: review of step 6d-3a);
 * - a stackable item, a gem and a quest item write their base alone.
 *
 * Nothing for a name of more lines than its rarity writes.
 */
function basesOf(
  table: BaseTable,
  language: Language,
  rarity: CopiedRarity,
  names: readonly string[],
): readonly Base[] | undefined {
  const twoLines = rarity === "rare" || rarity === "unique";
  if (names.length === 0 || names.length > (twoLines ? 2 : 1)) return undefined;
  const name = names[names.length - 1];
  if (rarity === "magic") return baseInName(table, language, name)?.bases ?? [];
  const whole = basesNamed(table, language, name);
  const mayWriteQuality =
    rarity === "normal" || (twoLines && names.length === 1);
  if (whole.length > 0 || !mayWriteQuality) return whole;
  for (const quality of CLIENTS[language].quality) {
    const base = quality.exec(name)?.[1];
    if (base !== undefined) return basesNamed(table, language, base);
  }
  return [];
}

/** The rarity a copied rarity stands out with. */
function rarityOf(copied: CopiedRarity): ItemRarity {
  return copied === "normal" || copied === "magic" ? "normal-magic" : copied;
}

/**
 * The item a text copied in the game is, or the first reason it isn't added (specs.md, Your
 * items): the English bases are those of the table, never a name of the text, so that a filter
 * never names a base that doesn't exist. A rarity line the clients don't write is read as a
 * base not known yet: a patch may have brought it.
 */
export function readItem(table: BaseTable, text: string): ItemReading {
  const plate = namePlateOf(text);
  if (plate === undefined) return { refusal: "not-an-item" };
  if (plate === "language") return { refusal: "language" };
  const { rarities } = CLIENTS[plate.language];
  // `Object.hasOwn`: a rarity line `constructor` isn't a rarity.
  if (!Object.hasOwn(rarities, plate.rarity)) return { refusal: "unknown" };
  const copied = rarities[plate.rarity];
  const bases = basesOf(table, plate.language, copied, plate.names);
  if (bases === undefined) return { refusal: "not-an-item" };
  // The table holds the skill gems NeverSink names alone, those that drop as they are.
  if (copied === "gem" && bases.length === 0) return { refusal: "gem" };
  if (bases.some((base) => base.kind === "levelled"))
    return { refusal: "levelled" };
  if (bases.length === 0) return { refusal: "unknown" };
  return {
    item: {
      bases: bases.map((base) => base.english),
      rarity: rarityOf(copied),
    },
  };
}

/** Whether two items make the same items stand out: the same bases, of the same rarity. */
export function sameItem(one: PastedItem, other: PastedItem): boolean {
  return (
    one.rarity === other.rarity &&
    one.bases.length === other.bases.length &&
    one.bases.every((base) => other.bases.includes(base))
  );
}

/** The list with the item added at its end, or why it isn't: it is there already, or full. */
export function addItem(
  items: readonly PastedItem[],
  item: PastedItem,
):
  { readonly items: readonly PastedItem[] } | { readonly refusal: AddRefusal } {
  if (items.some((known) => sameItem(known, item)))
    return { refusal: "duplicate" };
  if (items.length >= MAX_ITEMS) return { refusal: "full" };
  return { items: [...items, item] };
}

/** The list without its item at `index`; the same items when there is none there. */
export function removeItem(
  items: readonly PastedItem[],
  index: number,
): readonly PastedItem[] {
  return items.filter((_, at) => at !== index);
}

/**
 * The items of a value read back from JSON, whatever it holds (profile.ts, `readProfile`): each
 * item whose rarity is one of `ITEM_RARITIES` and whose bases are one or two distinct names, in
 * their order, the first `MAX_ITEMS`, each one once; nothing else. Whether a base is still in
 * the table is checked when the filter is generated, which loads it (specs.md, Your items).
 */
export function readItems(value: unknown): PastedItem[] {
  if (!Array.isArray(value)) return [];
  const items: PastedItem[] = [];
  for (const stored of value as unknown[]) {
    const item = readStoredItem(stored);
    if (item && !items.some((known) => sameItem(known, item))) items.push(item);
    if (items.length === MAX_ITEMS) break;
  }
  return items;
}

function readStoredItem(value: unknown): PastedItem | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { bases, rarity } = value as Record<string, unknown>;
  const known = ITEM_RARITIES.find((one) => one === rarity);
  if (
    known === undefined ||
    !Array.isArray(bases) ||
    bases.length < 1 ||
    bases.length > 2 ||
    !bases.every((base) => typeof base === "string" && base !== "") ||
    new Set(bases).size !== bases.length
  )
    return undefined;
  return { bases: [...(bases as string[])], rarity: known };
}
