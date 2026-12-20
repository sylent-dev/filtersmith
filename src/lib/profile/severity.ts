// NeverSink's seven severities, which the site calls loot levels: one file of the base each
// (specs.md, The 7 severities; The loot levels). Their names and what each hides are texts of
// the site (src/i18n/), not of the logic.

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

/** The file of a severity in src/lib/base/: `2-semi-strict.filter`. */
export function baseFileOf(severity: Severity): string {
  return `${SEVERITIES.indexOf(severity)}-${severity}.filter`;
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
  const moved = SEVERITIES.indexOf(severity) + notches;
  return SEVERITIES[Math.min(Math.max(moved, 0), MAX_SHIFT)]!;
}

/** The notches from a severity to another: positive towards « Show less ». */
export function notchesBetween(from: Severity, to: Severity): number {
  return SEVERITIES.indexOf(to) - SEVERITIES.indexOf(from);
}
