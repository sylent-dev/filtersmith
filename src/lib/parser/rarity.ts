// The rarities a block names, read from the `tail` of its `Rarity` condition (syntax.ts): the
// theme writes the text of a piece of gear in the colour of its rarity (specs.md, What the theme
// writes).
//
// Only the shape NeverSink writes is read: a plain list of rarities, `Rarity Normal Magic`. The
// official reference (https://www.pathofexile.com/item-filter/about, read on 2026-12-19) also
// allows an operator (`Rarity <= Magic`), which the base never writes: such a line gives nothing
// (`undefined`) rather than a list worked out here, and the test of the base shows it if
// NeverSink starts writing one.
import { readValues } from "./values";

/** The rarities of the reference, from the most common. */
export const RARITIES = ["Normal", "Magic", "Rare", "Unique"] as const;

export type Rarity = (typeof RARITIES)[number];

/** `Rarity Normal Magic` → `["Normal", "Magic"]`: one or more rarities, in their exact case. */
export function readRarities(tail: string): readonly Rarity[] | undefined {
  const values = readValues(tail);
  if (!values || values.length === 0) return undefined;
  const rarities = values.flatMap((value) =>
    value.quoted ? [] : RARITIES.filter((rarity) => rarity === value.text),
  );
  return rarities.length === values.length ? rarities : undefined;
}
