// NeverSink's seven severities, which the site calls loot levels: one file of the base each
// (specs.md, The 7 severities; The loot levels). Their names and what each hides are texts of
// the site (src/content/<language>/home.json), not of the logic.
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

/** The widest move between two severities: from the softest to the strictest. */
export const MAX_SHIFT = SEVERITIES.length - 1;

/**
 * The rank of a severity, from 0 for the softest. It throws for a text that isn't one: the type
 * holds the seven, so only a value forced past it gets here, and it must not become a file name
 * or the softest severity quietly.
 */
function rankOf(severity: Severity): number {
  const rank = SEVERITIES.indexOf(severity);
  if (rank === -1) throw new RangeError(`No severity is named ${severity}.`);
  return rank;
}

/** The file of a severity in src/lib/base/: `2-semi-strict.filter`. */
export function baseFileOf(severity: Severity): string {
  return `${rankOf(severity)}-${severity}.filter`;
}

/**
 * A severity moved by a number of notches, towards « Show less » when it is positive, and
 * stopped at the softest and at the strictest. It throws for a move that isn't a whole number,
 * which only a bug can ask for: `readProfile` gives nothing else.
 */
export function shiftSeverity(severity: Severity, notches: number): Severity {
  if (!Number.isInteger(notches)) {
    throw new RangeError(`A severity moves by whole notches, not ${notches}.`);
  }
  const moved = rankOf(severity) + notches;
  return SEVERITIES[Math.min(Math.max(moved, 0), MAX_SHIFT)]!;
}

/** The notches from a severity to another: positive towards « Show less ». */
export function notchesBetween(from: Severity, to: Severity): number {
  return rankOf(to) - rankOf(from);
}
