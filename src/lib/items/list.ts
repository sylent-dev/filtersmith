// The list of the items the player pasted (specs.md, Your items), as the profile keeps it: what an
// item is, how one is added and removed, and the list read back from the browser. The text of a
// copy is read by pasted.ts.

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

/** Why an item read isn't added to the list: it is there already, or the list is full. */
export type AddRefusal = "duplicate" | "full";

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
