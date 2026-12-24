// What the player downloads (specs.md, Generation pipeline, step 8): the filter of the stage where
// they play, from NeverSink's file of its loot level, loaded only then.
//
// Two failures, which the page tells apart: a file that didn't load, which the player can try
// again, and a filter the generator refused to give, a bug.
import { loadBaseFile } from "./base-files";
import { generateFilter, type GeneratedFilter } from "./generate";
import { loadBaseTable, type BaseTable } from "./items/bases";
import { themeOf, type Profile } from "./profile/profile";
import type { Severity } from "./profile/severity";
import { fileNameOf, lootLevelOf } from "./profile/stages";

/** A filter ready to be saved, and what its rules left out. */
export interface DownloadFile extends GeneratedFilter {
  readonly fileName: string;
}

export type Build =
  | { readonly status: "built"; readonly file: DownloadFile }
  | {
      readonly status: "not-loaded" | "not-built";
      /** What was thrown, for the console: the page never shows it. */
      readonly cause: unknown;
    };

/** What is loaded on demand; the tests give their own. */
export interface Loaders {
  readonly base: (severity: Severity) => Promise<string>;
  readonly table: () => Promise<BaseTable>;
}

const LOADERS: Loaders = { base: loadBaseFile, table: loadBaseTable };

/** The filter of the stage of the profile, dated `date`. It never rejects. */
export async function buildStageFilter(
  profile: Profile,
  date: Date,
  loaders: Loaders = LOADERS,
): Promise<Build> {
  const { stage, lootShift, items } = profile;
  let base: string;
  let table: BaseTable | undefined;
  try {
    [base, table] = await Promise.all([
      loaders.base(lootLevelOf(stage, lootShift)),
      items.length > 0 ? loaders.table() : undefined,
    ]);
  } catch (cause) {
    return { status: "not-loaded", cause };
  }
  try {
    const theme = themeOf(profile);
    const generated = generateFilter({ base, theme, profile, date, table });
    return {
      status: "built",
      file: { ...generated, fileName: fileNameOf(stage) },
    };
  } catch (cause) {
    return { status: "not-built", cause };
  }
}
