// The markers NeverSink writes in the comment of a block header, read from the `tail` of the
// block (syntax.ts):
//
//   Show # %H8 $type->currency $tier->a !currency_a
//
// The theme relies on them (specs.md, Structure of a block), never on the colours of the block.
//
// A marker is one word of the comment, in the exact shape NeverSink writes. A word of another
// shape is free text (three headers of the base hold `class == "body armours" …` between the
// tier and the style), and so is `!=`, or a marker with a capital. A marker written twice is
// read as absent: nothing here chooses between two values. The test of the base counts the
// markers on the text, without this reader: a new shape shows there.

/** The markers of a block header. Each one is absent (`undefined`) or written exactly once. */
export interface Markers {
  /** `%H8` → `H8`: NeverSink's internal marker. */
  readonly internal: string | undefined;
  /**
   * `$type->currency->omen` → `["currency", "omen"]`: the category, a path of one or more names.
   * In names, not in one text: `waystone` and `waystones`, `exotic` and `exoticbases` are
   * different categories of the base, which a text compared by its start would confuse.
   */
  readonly type: readonly string[] | undefined;
  /** `$tier->a` → `a`: the tier within the category. */
  readonly tier: string | undefined;
  /** `!currency_a` → `currency_a`: NeverSink's style. */
  readonly style: string | undefined;
}

const INTERNAL = /^%([A-Z]+\d+)$/;
const TYPE = /^\$type->([a-z0-9_]+(?:->[a-z0-9_]+)*)$/;
const TIER = /^\$tier->([a-z0-9_]+)$/;
const STYLE = /^!([a-z0-9_]+)$/;

/** The markers of a block, from the tail of its header: `readMarkers(block.tail)`. */
export function readMarkers(tail: string): Markers {
  // Only the comment holds markers: what is written before the `#` is for the game.
  const comment = tail.indexOf("#");
  const words = comment === -1 ? [] : tail.slice(comment + 1).split(/[ \t\r]+/);
  const read = (pattern: RegExp): string | undefined => {
    const found = words.flatMap((word) => pattern.exec(word)?.[1] ?? []);
    return found.length === 1 ? found[0] : undefined;
  };
  return {
    internal: read(INTERNAL),
    type: read(TYPE)?.split("->"),
    tier: read(TIER),
    style: read(STYLE),
  };
}

/** Whether a `$type` is this category, whole: `rr`, not `rr->jewellery`. */
export function isType(
  type: readonly string[] | undefined,
  path: readonly string[],
): boolean {
  return (
    path.length === type?.length &&
    path.every((name, index) => name === type[index])
  );
}
