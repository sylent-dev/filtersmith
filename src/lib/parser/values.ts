// The values of a rule line, read from its `tail` (syntax.ts): what follows the keyword, cut at
// the white space, without the comment that may end the line. The readers of the typed values
// (style.ts, names.ts) start here, so that they all cut a line the same way.
//
// A tail that isn't a plain list of values gives nothing (`undefined`) rather than a guess: a
// quote that never closes, a quote glued to another value (`"Bows""Quivers"`), a `#` between
// quotes, which the official reference doesn't say is a comment or a part of the name.

/** One value of a line: `45`, `Red`, `==`, `"Stackable Currency"`. */
export interface Value {
  /** The value as written, without its quotes. */
  readonly text: string;
  /** Written between double quotes: a name, never a number or an operator. */
  readonly quoted: boolean;
}

/** The values, each after some white space, then what may end the line: a comment. */
const TAIL = /^((?:[ \t\r]+(?:"[^"#]*"|[^ \t\r"#]+))*)[ \t\r]*(?:#.*)?$/s;
/** One value: between quotes, or up to the next white space, quote or `#`. */
const VALUE = /"([^"#]*)"|([^ \t\r"#]+)/g;

/** The values of a tail, in order, or nothing when the tail isn't a plain list of values. */
export function readValues(tail: string): readonly Value[] | undefined {
  const values = TAIL.exec(tail)?.[1];
  if (values === undefined) return undefined;
  return Array.from(values.matchAll(VALUE), ([, quoted, bare]) =>
    quoted === undefined
      ? { text: bare, quoted: false }
      : { text: quoted, quoted: true },
  );
}
