// The names of the examples of the preview in the language of a page, which gives them to the
// island when it is built: the table they come from weighs more than the preview, and is loaded
// only for a player who has items.
import type { BaseTable, Language } from "../items/bases";
import { namesIn } from "../items/names";
import { CURRENCY_BASES } from "../profile/currencies";
import { SHARD, TOP_TIER_CURRENCY, USEFUL_CURRENCY } from "./bases";
import { GEM_LEVELS, gemOf, WAYSTONE_TIERS, waystoneOf } from "./drops";
import { GEAR_DRAWN } from "./real-bases";

/** Every base an example or a line of question 7 is drawn with, by its English name. */
const NAMES_DRAWN: readonly string[] = [
  ...GEAR_DRAWN,
  TOP_TIER_CURRENCY,
  USEFUL_CURRENCY,
  SHARD,
  ...Object.values(CURRENCY_BASES),
  ...Object.values(WAYSTONE_TIERS).map(waystoneOf),
  ...Object.values(GEM_LEVELS).map(gemOf),
];

/** The name of each example, by its English base; none for one written the same, as in English. */
export function exampleNames(
  table: BaseTable,
  language: Language,
): Record<string, string> {
  const namesOf = namesIn(table, language);
  return Object.fromEntries(
    NAMES_DRAWN.map((base) => [base, namesOf([base])[0]!] as const).filter(
      ([base, name]) => name !== base,
    ),
  );
}
