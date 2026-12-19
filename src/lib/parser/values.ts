// The values of a rule line, read from its `tail` (syntax.ts): what follows the keyword, cut at
// the white space, without the comment that may end the line. The readers of the typed values
// (style.ts, names.ts) start here, so that they all cut a line the same way.
//
// The layout is read widely, the values strictly. The white space is spaces, tabs and a stray
// `\r`, in any number; a `#` outside quotes starts a comment, as on a block header, though the
// official reference says nothing of comments and no rule line of the base has one. A tail that
// isn't a plain list of values gives nothing (`undefined`) rather than a guess: a quote that
// never closes, a quote glued to another value (`"Bows""Quivers"`), a `#` between quotes.
//
// The values are cut at the white space only: `>=1` is one value, where the game reads an
// operator and a number (the base writes `HasExplicitMod >=1 "Hellion's"`). A reader of such a
// condition has to cut it itself; `readNames` refuses a name that holds an operator sign.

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
