// NeverSink's seven severities, one file of the base each (specs.md, The 7 severities), and the
// eight loot levels the player sets: his seven, and one of Filtersmith's own over them (specs.md,
// The loot levels). Their names and what each hides are texts of the site
// (src/content/<language>/home.json), not of the logic.
//
// This file imports nothing: `scripts/update-neversink.ts` reads it with Node.js alone, which
// doesn't find a module of src/lib/ by a name with no extension.

/** The seven severities, from the one that shows the most to the one that shows the least. */
export const SEVERITIES = [
  "soft",
  "regular",
  "semi-strict",
  "strict",
  "very-strict",
  "uber-strict",
  "uber-plus-strict",
] as const;

export type Severity = (typeof SEVERITIES)[number];

/** The eight loot levels, from the softest: his severities, then Filtersmith's own. */
export const LOOT_LEVELS = [...SEVERITIES, "pinnacle-strict"] as const;

export type LootLevel = (typeof LOOT_LEVELS)[number];

/**
 * The rank of a name in its list, from 0 for the softest. It throws for a text that isn't in it:
 * the types hold the names, so only a value forced past them gets here, and it must not become a
 * file name or the softest level quietly.
 */
function rankOf<Name extends string>(names: readonly Name[], name: Name) {
  const rank = names.indexOf(name);
  if (rank === -1)
    throw new RangeError(`${name} is none of ${names.join(", ")}.`);
  return rank;
}

/** The file of a severity in src/lib/base/: `2-semi-strict.filter`. */
export function baseFileOf(severity: Severity): string {
  return `${rankOf(SEVERITIES, severity)}-${severity}.filter`;
}

/**
 * The severity a loot level starts from: itself, and NeverSink's strictest for Pinnacle Strict,
 * whose rules (rules/pinnacle.ts) are then added to it.
 */
export function severityFor(level: LootLevel): Severity {
  return level === "pinnacle-strict" ? "uber-plus-strict" : level;
}

/**
 * A loot level moved by a number of notches, towards « Less loot » when it is positive, and
 * stopped at the softest and at the strictest. It throws for a move that isn't a whole number,
 * which only a bug can ask for: `readProfile` gives nothing else.
 */
export function shiftLevel(level: LootLevel, notches: number): LootLevel {
  if (!Number.isInteger(notches)) {
    throw new RangeError(
      `A loot level moves by whole notches, not ${notches}.`,
    );
  }
  const moved = rankOf(LOOT_LEVELS, level) + notches;
  return LOOT_LEVELS[Math.min(Math.max(moved, 0), LOOT_LEVELS.length - 1)]!;
}

/** The notches from a loot level to another: positive towards « Less loot ». */
export function notchesBetween(from: LootLevel, to: LootLevel): number {
  return rankOf(LOOT_LEVELS, to) - rankOf(LOOT_LEVELS, from);
}
