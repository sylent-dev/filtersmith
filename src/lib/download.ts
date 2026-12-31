// What the player downloads (specs.md, Generation pipeline, step 8): the pack, one filter for each
// stage of the progression in one archive, or the filter of the stage where they play alone; and the
// filters of the pack as they are, for the folder of the game (game-folder.ts). Each starts from
// NeverSink's file of its loot level, loaded only then.
//
// Two failures, which the page tells apart: a file that didn't load, which the player can try
// again, and a filter the generator refused to give, a bug. The pack is given whole or not at all.
import { loadBaseFile } from "./base-files";
import { generateFilter, type GeneratedFilter } from "./generate";
import { loadBaseTable, type BaseTable } from "./items/bases";
import type { Profile } from "./profile/profile";
import {
  fileNameOf,
  PACK_ARCHIVE,
  packOf,
  type PackFile,
} from "./profile/stages";
import { severityFor, type Severity } from "./severity";
import { zip } from "./zip";

/** The two downloads of the page: the pack, or the filter of the stage alone. */
export type Choice = "pack" | "stage";

/** What the filters of a download were written without, each name and each item once. */
export type LeftOutOfFilters = Pick<
  GeneratedFilter,
  "leftOut" | "itemsLeftOut"
>;

/** A filter and the name of its file. */
export interface NamedFilter {
  readonly name: string;
  readonly text: string;
}

/** A file ready to be saved, and what the rules of its filters left out. */
export interface DownloadFile extends LeftOutOfFilters {
  readonly fileName: string;
  /** The text of a filter, or the bytes of the archive. */
  readonly content: string | Uint8Array<ArrayBuffer>;
}

/** The name of the file of a download, known before it is built. */
export function downloadNameOf(
  choice: Choice,
  { stage }: Pick<Profile, "stage">,
): string {
  return choice === "pack" ? PACK_ARCHIVE : fileNameOf(stage);
}

export interface BuildFailure {
  readonly status: "not-loaded" | "not-built";
  /** What was thrown, for the console: the page never shows it. */
  readonly cause: unknown;
}

export type Build =
  { readonly status: "built"; readonly file: DownloadFile } | BuildFailure;

/** The filters of a download, each with its name, before any archive. */
export type FiltersBuild =
  | (LeftOutOfFilters & {
      readonly status: "built";
      readonly filters: readonly NamedFilter[];
    })
  | BuildFailure;

/** What is loaded on demand; the page gives its own table, and the tests both. */
export interface Loaders {
  readonly base: (severity: Severity) => Promise<string>;
  readonly table: () => Promise<BaseTable>;
}

const LOADERS: Loaders = { base: loadBaseFile, table: loadBaseTable };

/** The filters of a download, in the order of the stages. */
function filesOf(
  choice: Choice,
  { stage, lootShift }: Profile,
): readonly PackFile[] {
  const pack = packOf(lootShift);
  return choice === "pack" ? pack : pack.filter((file) => file.stage === stage);
}

/** Lets the browser draw the page and answer the player between two filters. */
const breathe = () => new Promise((resolve) => setTimeout(resolve));

/** The filters of a download for the answers of the player, dated `date`. It never rejects. */
export async function buildFilters(
  choice: Choice,
  profile: Profile,
  date: Date,
  loaders: Partial<Loaders> = {},
): Promise<FiltersBuild> {
  const load = { ...LOADERS, ...loaders };
  let files: readonly PackFile[];
  let bases: string[];
  let table: BaseTable | undefined;
  try {
    files = filesOf(choice, profile);
  } catch (cause) {
    return { status: "not-built", cause };
  }
  try {
    [bases, table] = await Promise.all([
      Promise.all(files.map(({ level }) => load.base(severityFor(level)))),
      profile.items.length > 0 ? load.table() : undefined,
    ]);
  } catch (cause) {
    return { status: "not-loaded", cause };
  }
  try {
    const filters: GeneratedFilter[] = [];
    for (const [index, { level }] of files.entries()) {
      await breathe();
      const base = bases[index]!;
      filters.push(generateFilter({ base, level, profile, date, table }));
    }
    // Each name once: the six filters of the pack leave out much the same.
    const names = new Map(
      filters
        .flatMap(({ leftOut }) => leftOut)
        .map((one) => [`${one.keyword} ${one.name}`, one]),
    );
    return {
      status: "built",
      filters: filters.map(({ text }, index) => ({
        name: files[index]!.fileName,
        text,
      })),
      leftOut: [...names.values()],
      // Read in one table for every file: the items it no longer holds are the same in each.
      itemsLeftOut: filters[0]!.itemsLeftOut,
    };
  } catch (cause) {
    return { status: "not-built", cause };
  }
}

/** The file of a download for the answers of the player, dated `date`. It never rejects. */
export async function buildDownload(
  choice: Choice,
  profile: Profile,
  date: Date,
  loaders: Partial<Loaders> = {},
): Promise<Build> {
  const build = await buildFilters(choice, profile, date, loaders);
  if (build.status !== "built") return build;
  const { filters, leftOut, itemsLeftOut } = build;
  try {
    return {
      status: "built",
      file: {
        fileName: downloadNameOf(choice, profile),
        content:
          choice === "pack" ? await zip(filters, date) : filters[0]!.text,
        leftOut,
        itemsLeftOut,
      },
    };
  } catch (cause) {
    return { status: "not-built", cause };
  }
}

/**
 * Builds with the answers on the screen, and again when one changed meanwhile: the player gets
 * the filters of what they see. `answers` gives the profile of the moment, and `build` its build.
 */
export async function buildForAnswers<B extends Build | FiltersBuild>(
  answers: () => Profile,
  build: (profile: Profile) => Promise<B>,
): Promise<B> {
  let asked: Profile;
  let built: B;
  do {
    asked = answers();
    built = await build(asked);
  } while (built.status === "built" && asked !== answers());
  return built;
}
