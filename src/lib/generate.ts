// The generation of a filter: NeverSink's file for the loot level and the answers of the
// player, their theme among them → the text of the `.filter` they download (specs.md, Generation
// pipeline).
//
// The generator always starts from NeverSink's file, never from a generated one: a theme
// applied twice doesn't write the same sizes (themes/apply.ts).
//
// Loading the base is the caller's work (the island loads the file of each loot level of the
// pack, the local command reads the seven from the disk): here, a text comes in and a text goes
// out, for one file of the pack at a time.
import { headerOf } from "./header";
import type { BaseTable } from "./items/bases";
import type { PastedItem } from "./items/list";
import { parseFilter } from "./parser/parse";
import { writeChecked } from "./parser/write";
import { themeOf, type Profile } from "./profile/profile";
import { showItems } from "./rules/items";
import type { LeftOut } from "./rules/names";
import { ownRulesOf } from "./rules/own";
import { applyRules } from "./rules/rules";
import type { LootLevel } from "./severity";
import { applyTheme } from "./themes/apply";

export interface GenerateOptions {
  /** The text of NeverSink's file the loot level starts from (severity.ts, `severityFor`). */
  readonly base: string;
  /** The loot level of the file: some suggestions follow it, and one has rules of its own. */
  readonly level: LootLevel;
  /** The answers of the player: the theme the file is drawn in, and the rules added to it. */
  readonly profile: Profile;
  /** The day the file is generated, written in its header. */
  readonly date: Date;
  /**
   * The table of the bases (items/bases.ts, `loadBaseTable`), which the player's items are
   * checked against: needed only when the profile holds some, so that the page loads it only
   * then (specs.md, Your items). Asked for all the same, `undefined` without items, so that no
   * caller forgets it.
   */
  readonly table: BaseTable | undefined;
}

export interface GeneratedFilter {
  /** The text of the `.filter` file. */
  readonly text: string;
  /**
   * The names the rules of the profile had to leave out, since the base doesn't hold them: the
   * page says so next to the download. Empty for a base the rules were tested on (rules/names.ts).
   */
  readonly leftOut: readonly LeftOut[];
  /**
   * The player's items left out of the file, since the table of the bases no longer holds their
   * base (a patch took it away): the page says so next to the download.
   */
  readonly itemsLeftOut: readonly PastedItem[];
}

/**
 * The filter: Filtersmith's header, then NeverSink's file with the look of the theme and the
 * rules of the profile, the player's items at the top. It throws rather than give a file that
 * doesn't read back as the tree it was written from (parser/write.ts, `writeChecked`), and for a
 * profile with items and no table: the items would be left out without a reason.
 */
export function generateFilter({
  base,
  level,
  profile,
  date,
  table,
}: GenerateOptions): GeneratedFilter {
  if (profile.items.length > 0 && table === undefined)
    throw new TypeError(
      "The table of the bases is needed to write the items of the player.",
    );
  const theme = themeOf(profile);
  const themed = applyTheme(parseFilter(base), theme);
  const ruled = applyRules(themed, profile, theme, level);
  // The items last, at the top: no rule places a block in front of them.
  const {
    file,
    written: items,
    leftOut: itemsLeftOut,
  } = table === undefined
    ? { file: ruled.file, written: [], leftOut: [] }
    : showItems(ruled.file, profile.items, table, theme.rows.majorCurrency);
  const { leftOut } = ruled;
  const text = writeChecked({
    ...file,
    entries: [
      ...headerOf({
        theme,
        date,
        profile,
        rules: ownRulesOf(file),
        leftOut,
        items,
        itemsLeftOut,
      }),
      ...file.entries,
    ],
  });
  return { text, leftOut, itemsLeftOut };
}
