// The look of what Filtersmith hides, shared by its rules that hide (hide.ts, currencies.ts).
import { bare, buildRule } from "../parser/build";
import type { RuleLine } from "../parser/syntax";

const rule = (
  keyword: Parameters<typeof buildRule>[0],
  ...values: string[]
): RuleLine => buildRule(keyword, values.map(bare));

/** No border: the line of NeverSink's layers that hide, which the game reads in his 7 files. */
export const NO_BORDER: RuleLine = rule("SetBorderColor", "0", "0", "0", "0");

/**
 * What a hidden item looks like while the player holds the key that shows every item: the lines
 * of NeverSink's own layers that hide (`$type->hidelayer`), which the theme leaves as they are.
 */
export const HIDDEN_LOOK: readonly RuleLine[] = [
  rule("SetFontSize", "18"),
  NO_BORDER,
  rule("SetBackgroundColor", "20", "20", "0", "0"),
  rule("DisableDropSound", "True"),
];
