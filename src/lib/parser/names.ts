// The names of the `Class` and `BaseType` conditions, read from the `tail` of their line
// (syntax.ts), and the list of the names of a whole file: what the rules of the profile are
// validated against (specs.md, Generation pipeline: every `Class` / `BaseType` of Filtersmith's
// rules exists in the base).
import type { FilterFile } from "./syntax";
import { readValues } from "./values";

/**
 * The operators a `Class` or `BaseType` condition takes, among those of the official reference
 * (https://www.pathofexile.com/item-filter/about, read on 2026-12-19). `==` is its « exact
 * match »; the others compare numbers (`<`, `>=`…) and make no sense for a name.
 */
export const NAME_OPERATORS = ["=", "==", "!", "!="] as const;

export type NameOperator = (typeof NAME_OPERATORS)[number];

/** `Class == "Bows" "Quivers"`: the operator and the names of a condition. */
export interface Names {
  /** Absent when the line has none: `BaseType "Uncut Skill Gem"`. */
  readonly operator: NameOperator | undefined;
  /** The names without their quotes, in order, one at least. */
  readonly names: readonly string[];
}

/** A value made of operator signs alone: `==`, `>=`, `!`. */
const OPERATOR = /^[=!<>]+$/;
/** An operator sign anywhere in a value: `==Bows`, where the game reads an operator and a name. */
const OPERATOR_SIGN = /[=!<>]/;

function isNameOperator(text: string): text is NameOperator {
  return (NAME_OPERATORS as readonly string[]).includes(text);
}

/**
 * The names of a `Class` or `BaseType` condition, or nothing when the line isn't an optional
 * operator followed by one name or more: an operator for numbers, an operator after a name or
 * glued to it (`==Bows`), an empty name, a line with no name. A name between quotes is a name,
 * whatever it holds.
 */
export function readNames(tail: string): Names | undefined {
  const values = readValues(tail);
  if (!values) return undefined;
  const [first, ...rest] = values;
  const hasOperator = first && !first.quoted && OPERATOR.test(first.text);
  const operator = hasOperator ? first.text : undefined;
  if (operator !== undefined && !isNameOperator(operator)) return undefined;
  const names = hasOperator ? rest : values;
  if (names.length === 0) return undefined;
  for (const name of names) {
    if (name.text === "") return undefined;
    if (!name.quoted && OPERATOR_SIGN.test(name.text)) return undefined;
  }
  return { operator, names: names.map((name) => name.text) };
}

/** The exact names of a file. */
export interface FileNames {
  /** The item classes: `Bows`, `Stackable Currency`. */
  readonly classes: ReadonlySet<string>;
  /** The base types: `Orb of Annulment`, `Mórrigan's Insight`. */
  readonly baseTypes: ReadonlySet<string>;
}

/**
 * The names a file gives as exact: those of its `Class ==` and `BaseType ==` conditions. A name
 * written without `==` is a piece of a name that the game looks for in the names (`"Omen "`,
 * `"Liquid "`, `"Legacy of"`), which may or may not be a whole name (`"Uncut Skill Gem"`): the
 * file doesn't say, so it isn't listed.
 *
 * The blocks turned off are read too: the severities of NeverSink differ by them, and a name
 * turned off in a strict file is turned on in a softer one.
 */
export function listNames(file: FilterFile): FileNames {
  const classes = new Set<string>();
  const baseTypes = new Set<string>();
  for (const entry of file.entries) {
    if (entry.kind !== "block") continue;
    for (const line of entry.lines) {
      if (line.keyword !== "Class" && line.keyword !== "BaseType") continue;
      const read = readNames(line.tail);
      if (read?.operator !== "==") continue;
      const list = line.keyword === "Class" ? classes : baseTypes;
      for (const name of read.names) list.add(name);
    }
  }
  return { classes, baseTypes };
}

/**
 * The exact names the game reads in a file: those of its blocks turned on. A block turned off is a
 * comment to it, where a name the game dropped could stay without the file failing to load: only a
 * line the game reads proves that it accepts a name.
 */
export function listNamesRead(file: FilterFile): FileNames {
  return listNames({
    ...file,
    entries: file.entries.filter(
      (entry) => entry.kind !== "block" || !entry.disabled,
    ),
  });
}
