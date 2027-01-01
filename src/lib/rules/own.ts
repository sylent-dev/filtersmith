// The blocks Filtersmith adds to NeverSink's file, told from his by their header (specs.md, Where
// the rules go): every rule marks its blocks the same way, and names itself after the mark, so
// that the header of the file can say what its own blocks do (header.ts).
import type { Entry, FilterFile } from "../parser/syntax";
import {
  CURRENCIES,
  CURRENCY_BASES,
  CURRENCY_LEVELS,
  type Currency,
  type CurrencyLevel,
  type CurrencyLevels,
} from "../profile/currencies";

/** What starts the header of every block Filtersmith adds: `Show # Filtersmith: …`. */
export const OWN_BLOCK = " # Filtersmith: ";

/**
 * The rules that add blocks, each with the words its blocks carry after the mark: a rule for each of
 * the six currencies, whose detail is its level.
 */
const RULE_NAMES = {
  highlight: "rare of the build",
  hide: "gear the build doesn't use",
  craft: "bases worth crafting on",
  ssf: "SSF",
  pinnacle: "Pinnacle Strict",
  bestTier: "tier 5 of the build",
  verisium: "Verisium",
  ...CURRENCY_BASES,
  items: "your item",
} as const;

/** The detail of the block of SSF that shows the currency shards. */
export const SSF_SHARDS = "currency shards";

/** How the detail of a block of SSF that shows rares of the build starts: `…, weapons`. */
export const SSF_RARES = "rares of the build, ";

/** A rule of the profile that adds blocks. */
export type OwnRule = keyof typeof RULE_NAMES;

/**
 * The header of a block of a rule, after its keyword: ` # Filtersmith: rare of the build
 * (weapons)`. The detail says which block of the rule it is: the gear it takes, an answer.
 */
export function ownTail(rule: OwnRule, detail: string): string {
  return `${OWN_BLOCK}${RULE_NAMES[rule]} (${detail})`;
}

/** Whether an entry is a block Filtersmith added, not one of NeverSink's. */
export function isOwnBlock(entry: Entry): boolean {
  return entry.kind === "block" && entry.tail.startsWith(OWN_BLOCK);
}

/** The rule and the detail of a block Filtersmith added, read back from its header. */
function readOwnTail(
  tail: string,
): { readonly rule: OwnRule; readonly detail: string } | undefined {
  for (const rule of Object.keys(RULE_NAMES) as OwnRule[]) {
    const start = `${OWN_BLOCK}${RULE_NAMES[rule]} (`;
    if (tail.startsWith(start) && tail.endsWith(")"))
      return { rule, detail: tail.slice(start.length, -1) };
  }
  return undefined;
}

/** What Filtersmith's blocks do in a file: the header of the file says it (header.ts). */
export interface OwnRules {
  /** The rares of the build are highlighted. */
  readonly highlight: boolean;
  /** The gear the build doesn't use is hidden. */
  readonly hide: boolean;
  /** The bases worth crafting on of a high item level are hidden: the craft answered « No ». */
  readonly craft: boolean;
  /** SSF: the currency shards are shown where NeverSink's level hides them. */
  readonly ssfShards: boolean;
  /** SSF: the rares of the build are shown in the maps where his level hides them. */
  readonly ssfRares: boolean;
  /** Pinnacle Strict: the magic and rare gear of the lower tiers is hidden in the maps. */
  readonly pinnacle: boolean;
  /** Pinnacle Strict: the pieces of tier 5 of the build are shown on every base. */
  readonly bestTier: boolean;
  /** The small stacks of Verisium are shown where NeverSink's level hides them. */
  readonly verisium: boolean;
  /** The level of each of the six currencies; none for one the file leaves to NeverSink. */
  readonly currencies: CurrencyLevels;
  /** How many of the player's items stand out: one block each. */
  readonly items: number;
}

/**
 * What Filtersmith's blocks do in a file, read from the blocks themselves: the header then
 * never names a rule the file doesn't hold, whatever the profile asked for. A block turned off
 * does nothing: no rule writes one.
 *
 * It throws on a block of Filtersmith's it can't name: the header would leave to NeverSink
 * what this block shows or hides.
 */
export function ownRulesOf(file: FilterFile): OwnRules {
  let highlight = false;
  let hide = false;
  let craft = false;
  let ssfShards = false;
  let ssfRares = false;
  let pinnacle = false;
  let bestTier = false;
  let verisium = false;
  const currencies: Partial<Record<Currency, CurrencyLevel>> = {};
  let items = 0;
  for (const entry of file.entries) {
    if (entry.kind !== "block" || entry.disabled || !isOwnBlock(entry))
      continue;
    const read = readOwnTail(entry.tail);
    const currency = CURRENCIES.find((one) => one === read?.rule);
    const level = CURRENCY_LEVELS.find((one) => one === read?.detail);
    if (read?.rule === "highlight") highlight = true;
    else if (read?.rule === "hide") hide = true;
    else if (read?.rule === "craft") craft = true;
    else if (read?.rule === "ssf" && read.detail === SSF_SHARDS)
      ssfShards = true;
    else if (read?.rule === "ssf" && read.detail.startsWith(SSF_RARES))
      ssfRares = true;
    else if (read?.rule === "pinnacle") pinnacle = true;
    else if (read?.rule === "bestTier") bestTier = true;
    else if (read?.rule === "verisium") verisium = true;
    else if (currency && level) currencies[currency] = level;
    else if (read?.rule === "items" && read.detail !== "") items++;
    else
      throw new RangeError(
        `Not a block of a rule of Filtersmith: ${entry.keyword}${entry.tail}`,
      );
  }
  return {
    highlight,
    hide,
    craft,
    ssfShards,
    ssfRares,
    pinnacle,
    bestTier,
    verisium,
    currencies,
    items,
  };
}
