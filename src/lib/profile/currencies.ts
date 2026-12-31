// « Scrolls and quality », question 7 (specs.md, Scrolls and quality): six currencies, each on one
// of four levels. Until the player touches a line, its level follows the loot level of each filter;
// once touched, it holds in the six. The profile keeps the lines touched alone.
import { notchesBetween, type LootLevel } from "../severity";

/** The six currencies, in the order of the page: the scroll, then the five of quality. */
export const CURRENCIES = [
  "scroll-of-wisdom",
  "arcanists-etcher",
  "armourers-scrap",
  "blacksmiths-whetstone",
  "glassblowers-bauble",
  "gemcutters-prism",
] as const;
export type Currency = (typeof CURRENCIES)[number];

/** The base type of each currency, as the game and NeverSink name it. */
export const CURRENCY_BASES: Readonly<Record<Currency, string>> = {
  "scroll-of-wisdom": "Scroll of Wisdom",
  "arcanists-etcher": "Arcanist's Etcher",
  "armourers-scrap": "Armourer's Scrap",
  "blacksmiths-whetstone": "Blacksmith's Whetstone",
  "glassblowers-bauble": "Glassblower's Bauble",
  "gemcutters-prism": "Gemcutter's Prism",
};

/** The four levels, from the least to the most seen. */
export const CURRENCY_LEVELS = [
  "hidden",
  "discreet",
  "shown",
  "imposing",
] as const;
export type CurrencyLevel = (typeof CURRENCY_LEVELS)[number];

/** The levels of some of the six: the lines the player touched, or those a file holds. */
export type CurrencyLevels = Readonly<Partial<Record<Currency, CurrencyLevel>>>;

/** The first loot level where each currency is suggested discreet: shown before it. */
const DISCREET_FROM: Readonly<Record<Currency, LootLevel>> = {
  "scroll-of-wisdom": "semi-strict",
  "arcanists-etcher": "very-strict",
  "armourers-scrap": "very-strict",
  "blacksmiths-whetstone": "very-strict",
  "glassblowers-bauble": "very-strict",
  "gemcutters-prism": "very-strict",
};

/** The level suggested for a currency in a filter of a loot level: it never hides. */
export function suggestedLevelOf(
  currency: Currency,
  lootLevel: LootLevel,
): CurrencyLevel {
  return notchesBetween(DISCREET_FROM[currency], lootLevel) < 0
    ? "shown"
    : "discreet";
}

/**
 * The level of a currency in a filter of a loot level: the one the player chose, or its suggestion.
 * A level the questionnaire doesn't have is no choice.
 */
export function levelOf(
  chosen: CurrencyLevels,
  currency: Currency,
  lootLevel: LootLevel,
): CurrencyLevel {
  return (
    CURRENCY_LEVELS.find((level) => level === chosen[currency]) ??
    suggestedLevelOf(currency, lootLevel)
  );
}

/** The levels chosen, once a line is set, or given back to its suggestion with no level. */
export function withLevel(
  chosen: CurrencyLevels,
  currency: Currency,
  level: CurrencyLevel | undefined,
): CurrencyLevels {
  return pick((one) => (one === currency ? level : chosen[one]));
}

/**
 * The levels a stored value holds, whatever it is: a currency or a level that is none is left out.
 * A new object, in the order of the page.
 */
export function readLevels(value: object): CurrencyLevels {
  const stored = value as Readonly<Record<string, unknown>>;
  return pick((currency) =>
    CURRENCY_LEVELS.find(
      // `Object.hasOwn`: what the value inherits is no answer.
      (level) => Object.hasOwn(stored, currency) && level === stored[currency],
    ),
  );
}

/**
 * The answer about the Scrolls of Wisdom alone, as the site kept it until version 1.0.0: « show »
 * and « hide » were chosen; « discreet » was the suggestion, kept with any other answer.
 */
export function levelsFromScrolls(answer: unknown): CurrencyLevels {
  if (answer === "show") return { "scroll-of-wisdom": "shown" };
  if (answer === "hide") return { "scroll-of-wisdom": "hidden" };
  return {};
}

/** The levels of the currencies that have one, in the order of the page. */
function pick(
  levelFor: (currency: Currency) => CurrencyLevel | undefined,
): CurrencyLevels {
  const levels: Partial<Record<Currency, CurrencyLevel>> = {};
  for (const currency of CURRENCIES) {
    const level = levelFor(currency);
    if (level !== undefined) levels[currency] = level;
  }
  return levels;
}
