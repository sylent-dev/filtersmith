// The generation of a filter: NeverSink's file of the chosen severity, a theme and the answers
// of the player → the text of the `.filter` they download (specs.md, Generation pipeline).
//
// The generator always starts from NeverSink's file, never from a generated one: a theme
// applied twice doesn't write the same sizes (themes/apply.ts).
//
// Loading the base is the caller's work (the island loads the file of each loot level of the
// pack, the local command reads the seven from the disk): here, a text comes in and a text goes
// out, for one file of the pack at a time.
import { headerOf } from "./header";
import { parseFilter } from "./parser/parse";
import { writeChecked } from "./parser/write";
import type { Profile } from "./profile/profile";
import type { LeftOut } from "./rules/names";
import { ownRulesOf } from "./rules/own";
import { applyRules } from "./rules/rules";
import { applyTheme } from "./themes/apply";
import type { Theme } from "./themes/theme";

export interface GenerateOptions {
  /** The text of NeverSink's file of the chosen severity (src/lib/base/). */
  readonly base: string;
  /**
   * The theme the file is drawn in. It decides alone: `profile.theme`, its name among the
   * answers, isn't read here, and the caller gives the two in agreement.
   */
  readonly theme: Theme;
  /** The answers of the player, whose rules are added to the file. */
  readonly profile: Profile;
  /** The day the file is generated, written in its header. */
  readonly date: Date;
}

export interface GeneratedFilter {
  /** The text of the `.filter` file. */
  readonly text: string;
  /**
   * The names the rules of the profile had to leave out, since the base doesn't hold them: the
   * page says so next to the download. Empty for a base the rules were tested on (rules/names.ts).
   */
  readonly leftOut: readonly LeftOut[];
}

/**
 * The filter: Filtersmith's header, then NeverSink's file with the look of the theme and the
 * rules of the profile. It throws rather than give a file that doesn't read back as the tree it
 * was written from (parser/write.ts, `writeChecked`).
 */
export function generateFilter({
  base,
  theme,
  profile,
  date,
}: GenerateOptions): GeneratedFilter {
  const themed = applyTheme(parseFilter(base), theme);
  const { file, leftOut } = applyRules(themed, profile, theme);
  const text = writeChecked({
    ...file,
    entries: [
      ...headerOf({ theme, date, profile, rules: ownRulesOf(file), leftOut }),
      ...file.entries,
    ],
  });
  return { text, leftOut };
}
