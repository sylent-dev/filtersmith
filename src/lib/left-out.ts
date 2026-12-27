// What the page says under a download written without something (specs.md, Home page, its states):
// the names of the rules that NeverSink's base no longer holds, and the items whose base is gone
// from the table. The words come from the texts of the page: here, which of them and in what order.
import type { LeftOutOfFilters } from "./download";
import type { NamesOf } from "./items/names";
import { fill, piecesOf, type Piece } from "./text";

/** The words of these lines, among the texts of the download (src/content/<language>/home.json). */
export interface LeftOutTexts {
  /** « Rule left out: {names}, … » and « Items left out: {names} ». */
  readonly leftOutRules: string;
  readonly leftOutItems: string;
  /** « {first} and {others} », then the two ways to count the others. */
  readonly andOthers: string;
  readonly oneOther: string;
  readonly others: string;
}

/** The line of these names, its names apart to be drawn in bold; none without a name. */
function lineOf(
  line: string,
  names: readonly string[],
  texts: LeftOutTexts,
): Piece[][] {
  const [first, ...others] = names;
  if (first === undefined) return [];
  const count =
    others.length === 1
      ? texts.oneOther
      : fill(texts.others, { count: String(others.length) });
  const said =
    others.length === 0
      ? [{ text: first, replaced: true }]
      : piecesOf(texts.andOthers, { first, others: count });
  return [
    piecesOf(line, { names: first }).flatMap((piece) =>
      piece.replaced ? said : [piece],
    ),
  ];
}

/**
 * One line for the rules and one for the items, however many there are: the first name, then how
 * many others. The list of the items names each of them with the reason, the header of each file
 * each of its rules. The names of the rules are NeverSink's, in English; the items have those of
 * the page (`namesOf`), as everywhere: only a base the table refuses is translated, since one it no
 * longer has keeps its English name.
 */
export function leftOutLines(
  { leftOut, itemsLeftOut }: LeftOutOfFilters,
  texts: LeftOutTexts,
  namesOf: NamesOf,
): Piece[][] {
  // The line names no keyword: a name both a class and a base would be read twice.
  const rules = [...new Set(leftOut.map(({ name }) => name))];
  // Two items of one base are two, by their rarity, as in the list of the items.
  const items = itemsLeftOut.map(({ bases }) => namesOf(bases).join(" / "));
  return [
    ...lineOf(texts.leftOutRules, rules, texts),
    ...lineOf(texts.leftOutItems, items, texts),
  ];
}
