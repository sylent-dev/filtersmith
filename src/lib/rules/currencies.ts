// The scrolls and the currency of quality, as the player asked for them (specs.md, Scrolls and
// quality): six currencies, each hidden, discreet, shown or imposing, in every area.
//
// Filtersmith adds one block for each, in front of the first block of NeverSink's that names it,
// turned on or off: the currency no longer reaches his blocks, and none of his lines changes. The
// block takes its currency alone: what his blocks name with it (the four shards beside the scroll)
// keeps its block.
//
// The suggested answers write these blocks too: the file of a visitor who downloads at once is
// NeverSink's with a theme, but for the six.
import { bare, buildRule, EMPTY_LINE, quoted } from "../parser/build";
import { readNames, type FileNames } from "../parser/names";
import {
  colourValues,
  fontSizeValues,
  minimapIconValues,
  playEffectValues,
} from "../parser/style";
import type { Block, FilterFile, RuleLine } from "../parser/syntax";
import {
  CURRENCIES,
  CURRENCY_BASES,
  type Currency,
  type CurrencyLevel,
} from "../profile/currencies";
import { withRowColours } from "../themes/apply";
import { colourOf, type Theme } from "../themes/theme";
import { HIDDEN_LOOK, NO_BORDER } from "./look";
import { checkBaseTypes, checkClasses, type RuledFilter } from "./names";
import { isOwnBlock, ownTail } from "./own";

/** The item class of the six, as NeverSink names it. */
export const CURRENCY_CLASS = "Stackable Currency";

/**
 * The size of each level that shows, on the font scale of the themes. Discreet: the smallest over
 * the size of what is hidden (18). Shown: the one the theme gives NeverSink's scrolls of the
 * campaign (35). Imposing: the one it gives his tier `c` of the currency (42).
 */
export const LEVEL_SIZES: Readonly<
  Record<Exclude<CurrencyLevel, "hidden">, number>
> = { discreet: 26, shown: 32, imposing: 40 };

/**
 * What an imposing currency has of NeverSink's tier `c` beside the colours of the theme: its
 * background opaque (the game draws one with no alpha at 240), its sound, its icon, and its beam,
 * one that flashes, as the theme writes it.
 */
const IMPOSING: readonly RuleLine[] = [
  // The alpha alone: the theme gives the colour (`withRowColours`).
  buildRule(
    "SetBackgroundColor",
    colourValues({ red: 0, green: 0, blue: 0, alpha: 255 }),
  ),
  buildRule("PlayAlertSound", [bare("2"), bare("300")]),
  buildRule(
    "PlayEffect",
    playEffectValues({ colour: "White", temporary: true }),
  ),
  buildRule(
    "MinimapIcon",
    minimapIconValues({ size: 1, colour: "Yellow", shape: "Circle" }),
  ),
];

/** The look of a currency at its level, in the colours of the theme. */
function lookOf(level: CurrencyLevel, { rows }: Theme): readonly RuleLine[] {
  if (level === "hidden") return HIDDEN_LOOK;
  const size = buildRule("SetFontSize", fontSizeValues(LEVEL_SIZES[level]));
  if (level === "imposing")
    return withRowColours([size, ...IMPOSING], rows.usefulCurrency);
  const row = rows.commonCurrency;
  if (level === "shown") return withRowColours([size], row);
  return [
    size,
    buildRule("SetTextColor", colourValues(colourOf(row.text))),
    NO_BORDER,
    buildRule("SetBackgroundColor", colourValues(colourOf(row.background))),
  ];
}

/**
 * Whether a block names a base type: exactly, or by a part of its name, which the game looks for in
 * the names. The rule goes in front of the first one: a block that takes the currency by a part of
 * its name would take it before a block placed after it.
 */
function namesBase(block: Block, base: string): boolean {
  return block.lines.some((line) => {
    if (line.keyword !== "BaseType") return false;
    const read = readNames(line.tail);
    if (read?.operator === "==") return read.names.includes(base);
    if (read?.operator === undefined || read.operator === "=")
      return read?.names.some((part) => base.includes(part)) ?? false;
    return false;
  });
}

/**
 * The same filter with the six currencies at their level, drawn in the colours of the theme. The
 * file it is given is left as it was.
 *
 * `names` are the names the game reads in the file (rules.ts). A currency the file doesn't name gets
 * no block, and its name is reported: his blocks then decide, and nothing more is hidden. The item
 * class is a second condition, as he writes it: left out when the file doesn't name it, the block
 * takes the same items, so nothing is reported: a rule that is whole gives no warning.
 */
export function showCurrencies(
  file: FilterFile,
  levelFor: (currency: Currency) => CurrencyLevel,
  theme: Theme,
  names: FileNames,
): RuledFilter {
  const classes = checkClasses([CURRENCY_CLASS], names);
  const { known, leftOut } = checkBaseTypes(
    CURRENCIES.map((currency) => CURRENCY_BASES[currency]),
    names,
  );
  if (known.length === 0) return { file, leftOut };
  const exactly = (keyword: "Class" | "BaseType", values: readonly string[]) =>
    values.length > 0
      ? [buildRule(keyword, [bare("=="), ...values.map(quoted)])]
      : [];
  const blockOf = (currency: Currency): Block => {
    const level = levelFor(currency);
    return {
      kind: "block",
      keyword: level === "hidden" ? "Hide" : "Show",
      disabled: false,
      tail: ownTail(currency, level),
      lines: [
        ...exactly("Class", classes.known),
        ...exactly("BaseType", [CURRENCY_BASES[currency]]),
        ...lookOf(level, theme),
      ],
    };
  };
  // Those that have no block yet. Each one gets its own: a block turned on names it, being known.
  let waiting = CURRENCIES.filter((currency) =>
    known.includes(CURRENCY_BASES[currency]),
  );
  const entries = file.entries.flatMap((entry) => {
    if (waiting.length === 0 || entry.kind !== "block" || isOwnBlock(entry))
      return [entry];
    const named = waiting.filter((currency) =>
      namesBase(entry, CURRENCY_BASES[currency]),
    );
    waiting = waiting.filter((currency) => !named.includes(currency));
    return [
      ...named.flatMap((currency) => [blockOf(currency), EMPTY_LINE]),
      entry,
    ];
  });
  return { file: { ...file, entries }, leftOut };
}
