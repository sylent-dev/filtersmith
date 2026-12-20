// The generation of a filter: NeverSink's file of the chosen severity and a theme → the text of
// the `.filter` the player downloads (specs.md, Generation pipeline). The rules of the profile
// join the pipeline at step 6 of the roadmap.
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
import { applyTheme } from "./themes/apply";
import type { Theme } from "./themes/theme";

export interface GenerateOptions {
  /** The text of NeverSink's file of the chosen severity (src/lib/base/). */
  readonly base: string;
  readonly theme: Theme;
  /** The day the file is generated, written in its header. */
  readonly date: Date;
}

/**
 * The text of the filter: Filtersmith's header, then NeverSink's file with the look of the theme.
 * It throws rather than give a file that doesn't read back as the tree it was written from
 * (parser/write.ts, `writeChecked`).
 */
export function generateFilter({ base, theme, date }: GenerateOptions): string {
  const themed = applyTheme(parseFilter(base), theme);
  return writeChecked({
    ...themed,
    entries: [...headerOf({ theme, date }), ...themed.entries],
  });
}
