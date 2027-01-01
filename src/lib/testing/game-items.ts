// The items of the game as the RePoE fork exports them, with their class, their size and their
// defences, for `npm run compare:base`: NeverSink's base doesn't say which class a base type belongs
// to, nor does the table of the bases (items/table.ts).
import { listNames } from "../parser/names";
import type { FilterFile } from "../parser/syntax";
import type { Item } from "./evaluator";

/** An item of the game that hasn't dropped yet: no rarity, no area, no state. */
export type GameItem = Pick<
  Item,
  | "class"
  | "baseType"
  | "dropLevel"
  | "width"
  | "height"
  | "armour"
  | "evasion"
  | "energyShield"
  | "gemLevel"
  | "waystoneTier"
> & {
  /** A piece of gear, which has rarities and doesn't stack; anything else is a stack. */
  readonly gear: boolean;
};

/** An item of `base_items.json`, as far as it is read here. */
interface ExportedItem {
  readonly name?: unknown;
  readonly item_class?: unknown;
  readonly domain?: unknown;
  readonly drop_level?: unknown;
  readonly inventory_width?: unknown;
  readonly inventory_height?: unknown;
  readonly properties?: Readonly<
    Record<string, { readonly min?: unknown } | null | undefined>
  >;
}

/** The domains of the export whose items have a rarity: gear, flasks, jewels, maps, relics. */
const GEAR_DOMAINS: readonly unknown[] = [
  "item",
  "flask",
  "misc",
  "area",
  "tablet",
  "sanctum_relic",
];

/**
 * The other domains, whose items are tried as stacks: the currencies, the gems and the keys, most of
 * them under `undefined`, the word the export writes, and what is left of the first game.
 */
const STACK_DOMAINS: readonly unknown[] = [
  "undefined",
  "map_device",
  "vault_key",
  "dummy",
  "heist_area",
  "heist_npc",
  "watchstone",
  "sanctified_relic",
  "memory_line",
  "ultimatum_key",
  "incursion_limb",
  "sentinel",
  "assassin_coin",
];

/** Fewer items than this is an export cut short: 5,957 in the one of the game 1.0.1.2.2. */
export const MINIMUM_ITEMS = 4000;

/** The number in the name of an item: `Uncut Skill Gem (Level 19)`, `Waystone (Tier 15)`. */
function numberIn(name: string, word: string): number | undefined {
  const found = new RegExp(`\\(${word} (\\d+)\\)`).exec(name);
  return found ? Number(found[1]) : undefined;
}

/**
 * The items of the game, from `base_items.json` and `item_classes.json`, which gives the name the
 * filter writes of each class (`Warstaff`: `Quarterstaves`). Without a name or a class with one, an
 * item is one no filter can name: left out. It throws on a class the second file doesn't hold, on a
 * domain neither list above holds, since its items may have rarities, and on an export cut short.
 */
export function readGameItems(items: unknown, classes: unknown): GameItem[] {
  const names = classes as Readonly<
    Record<string, { readonly name?: unknown } | undefined>
  >;
  const exported = Object.values(items as Record<string, ExportedItem>);
  if (exported.length < MINIMUM_ITEMS)
    throw new Error(
      `The export holds ${exported.length} items, fewer than ${MINIMUM_ITEMS}: it is cut short.`,
    );
  const read = new Map<string, GameItem>();
  for (const one of exported) {
    const known = names[String(one.item_class)];
    if (!known)
      throw new Error(`The export has no class ${String(one.item_class)}.`);
    if (!one.name || !known.name) continue;
    const baseType = String(one.name);
    const gear = GEAR_DOMAINS.includes(one.domain);
    if (!gear && !STACK_DOMAINS.includes(one.domain))
      throw new Error(
        `The export has a domain not known here, ${String(one.domain)} (${baseType}): add it to the gear or to the stacks in game-items.ts.`,
      );
    const defence = (name: string) => Number(one.properties?.[name]?.min ?? 0);
    const item: GameItem = {
      class: String(known.name),
      baseType,
      dropLevel: Number(one.drop_level ?? 1),
      width: Number(one.inventory_width ?? 1),
      height: Number(one.inventory_height ?? 1),
      armour: defence("armour"),
      evasion: defence("evasion"),
      energyShield: defence("energy_shield"),
      gemLevel: numberIn(baseType, "Level"),
      waystoneTier: numberIn(baseType, "Tier"),
      gear,
    };
    read.set(JSON.stringify(item), item);
  }
  return [...read.values()];
}

/**
 * The names the files write exactly and no item has, sorted: the base types, then the classes, told
 * as such. What a block says of them is tried on nothing.
 */
export function namesNotIn(
  items: readonly GameItem[],
  files: readonly FilterFile[],
): string[] {
  const names = files.map(listNames);
  const missing = (
    written: readonly ReadonlySet<string>[],
    held: ReadonlySet<string>,
  ) =>
    [...new Set(written.flatMap((some) => [...some]))]
      .filter((name) => !held.has(name))
      .sort();
  return [
    ...missing(
      names.map(({ baseTypes }) => baseTypes),
      new Set(items.map(({ baseType }) => baseType)),
    ),
    ...missing(
      names.map(({ classes }) => classes),
      new Set(items.map((item) => item.class)),
    ).map((name) => `${name} (a class)`),
  ];
}
