// The texts of the site are data (src/content/, src/i18n/), without code: a word that depends on
// an answer is written there as a name in braces, « suggested for {stage} ».

/** A piece of a text: what is written as it is, or what replaced a name in braces. */
export interface Piece {
  readonly text: string;
  readonly replaced: boolean;
}

/**
 * A text cut at its names in braces, each replaced, so that the page can draw what replaced them
 * apart. It throws for a name it isn't given.
 */
export function piecesOf(
  text: string,
  values: Readonly<Record<string, string>>,
): Piece[] {
  // A pattern with a group gives the names between the texts: one text, one name, and so on.
  const pieces = text.split(/\{(\w+)\}/).map((piece, index) => {
    if (index % 2 === 0) return { text: piece, replaced: false };
    const value = values[piece];
    if (value === undefined)
      throw new Error(`No value for {${piece}}: ${text}`);
    return { text: value, replaced: true };
  });
  return pieces.filter((piece) => piece.text !== "");
}

/** A text with its names in braces replaced. It throws for a name it isn't given. */
export function fill(
  text: string,
  values: Readonly<Record<string, string>>,
): string {
  return piecesOf(text, values)
    .map((piece) => piece.text)
    .join("");
}
