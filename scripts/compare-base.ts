// Compares two versions of NeverSink's base, for the pull request of an update
// (docs/technical-choices.md, NeverSink's base):
//
//   npm run compare:base -- main                    the base of main with the one on the disk
//   npm run compare:base -- d74df2d --to 02bcae8    two versions of the history
//   npm run compare:base -- main --profile '{"weapons":["bow","quiver"]}'
//
// It writes a report in Markdown to outputs/: what changed in the blocks of his 7 files, then what
// every item of the game sees change in the files of Filtersmith at the 8 loot levels, with the
// suggested answers or the profile given (`…-profile.md`). A day's second run on the same versions
// replaces it.
//
// Both versions go through the rules and the themes of the code on the disk: what the report says
// comes from NeverSink. The items and their classes are downloaded from the RePoE fork (9 MB), at
// the commit of the table of the bases: after an update of the base, run `npm run update:bases`
// first, or the new items of the game have no class.

import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { download } from "./github.ts";
import { messageOf, profileOf } from "./profile-argument.ts";
import { withVite } from "./vite.ts";

const ROOT = new URL("../", import.meta.url);
const BASE_DIRECTORY = "src/lib/base/";
const TARGET_DIRECTORY = new URL("outputs/", ROOT);
/** The longest text GitHub takes for a pull request. */
const LONGEST_BODY = 65_536;
const TABLE = "src/lib/items/exiled-exchange-2/bases.json";
const USAGE =
  "Usage: npm run compare:base -- <Git reference of the former base> [--to <Git reference>] [--profile <JSON>]";

/** Reads a file of the base at a Git reference, or on the disk without one. */
function readerOf(ref: string | undefined): (name: string) => Promise<string> {
  if (ref === undefined)
    return (name) => readFile(new URL(BASE_DIRECTORY + name, ROOT), "utf8");
  let commit: string;
  try {
    commit = git(
      "rev-parse",
      "--verify",
      "--end-of-options",
      `${ref}^{commit}`,
    );
  } catch {
    throw new Error(`${ref} is not a commit, a branch or a tag here.`);
  }
  return async (name) =>
    git("show", `${commit.trim()}:${BASE_DIRECTORY}${name}`);
}

function git(...command: string[]): string {
  return execFileSync("git", command, {
    cwd: fileURLToPath(ROOT),
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"],
  });
}

const versionOf = async (read: (name: string) => Promise<string>) =>
  (JSON.parse(await read("version.json")) as { version: string }).version;

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { to: { type: "string" }, profile: { type: "string" } },
  });
  if (positionals.length !== 1) {
    console.error(USAGE);
    process.exit(2);
  }
  const readers = [readerOf(positionals[0]), readerOf(values.to)] as const;
  const [former, latter] = await Promise.all(readers.map(versionOf));

  const { french } = JSON.parse(
    await readFile(new URL(TABLE, ROOT), "utf8"),
  ) as {
    french: { repository: string; commit: string };
  };
  const repository = new URL(french.repository).pathname.slice(1);
  const [exported, classes] = await Promise.all(
    ["data/base_items.json", "data/item_classes.json"].map(
      async (path): Promise<unknown> =>
        JSON.parse(
          (await download(repository, french.commit, path)).toString("utf8"),
        ),
    ),
  );

  await withVite(async (vite) => {
    const load = <Module>(path: string) =>
      vite.ssrLoadModule(`/src/lib/${path}.ts`) as Promise<Module>;
    const { generateFilter } =
      await load<typeof import("../src/lib/generate.ts")>("generate");
    const { DEFAULT_PROFILE, readProfile } =
      await load<typeof import("../src/lib/profile/profile.ts")>(
        "profile/profile",
      );
    const { baseFileOf, LOOT_LEVELS, SEVERITIES, severityFor } =
      await load<typeof import("../src/lib/severity.ts")>("severity");
    const { parseFilter } =
      await load<typeof import("../src/lib/parser/parse.ts")>("parser/parse");
    const { loadBaseTable } =
      await load<typeof import("../src/lib/items/bases.ts")>("items/bases");
    const { compareBlocks } = await load<
      typeof import("../src/lib/testing/compare-blocks.ts")
    >("testing/compare-blocks");
    const { compareItems } = await load<
      typeof import("../src/lib/testing/compare-items.ts")
    >("testing/compare-items");
    const { namesNotIn, readGameItems } =
      await load<typeof import("../src/lib/testing/game-items.ts")>(
        "testing/game-items",
      );
    const { writeReport } = await load<
      typeof import("../src/lib/testing/compare-report.ts")
    >("testing/compare-report");

    const given = profileOf(values.profile, readProfile);
    const profile = given ?? DEFAULT_PROFILE;
    const table = profile.items.length > 0 ? await loadBaseTable() : undefined;
    const items = readGameItems(exported, classes);
    const date = new Date();

    const texts = await Promise.all(
      SEVERITIES.map(async (severity) => {
        const name = baseFileOf(severity);
        const [before, after] = await Promise.all(
          readers.map((read) => read(name)),
        );
        return { severity, before, after };
      }),
    );
    const trees = texts.map(({ severity, before, after }) => ({
      name: severity,
      before: parseFilter(before),
      after: parseFilter(after),
    }));
    const leftOut = new Set<string>();
    const levels = LOOT_LEVELS.map((level) => {
      const base = texts.find(
        ({ severity }) => severity === severityFor(level),
      )!;
      const [before, after] = (
        [
          [former, base.before],
          [latter, base.after],
        ] as const
      ).map(([version, text]) => {
        const made = generateFilter({
          base: text,
          level,
          profile,
          date,
          table,
        });
        for (const { name } of made.leftOut)
          leftOut.add(`${name} (${version})`);
        for (const { bases } of made.itemsLeftOut)
          leftOut.add(`${bases.join(" / ")} (${version})`);
        return parseFilter(made.text);
      });
      return { name: level, ...compareItems(before, after, items) };
    });

    const report = writeReport({
      title: `${former} → ${latter}`,
      profile: `theme ${profile.theme}, ${values.profile ?? "the suggested answers"}`,
      files: trees.map(({ name, before, after }) => ({
        name,
        changes: compareBlocks(before, after),
      })),
      levels,
      notInExport: namesNotIn(
        items,
        trees.flatMap(({ before, after }) => [before, after]),
      ),
      leftOut: [...leftOut],
    });
    await mkdir(TARGET_DIRECTORY, { recursive: true });
    const target = new URL(
      `${date.toISOString().slice(0, 10)}-base-${former}-to-${latter}${given ? "-profile" : ""}.md`,
      TARGET_DIRECTORY,
    );
    await writeFile(target, report);
    console.log(`NeverSink ${former} → ${latter}: ${fileURLToPath(target)}`);
    console.log(
      `  ${report.length.toLocaleString("en-GB")} characters${report.length > LONGEST_BODY ? `, more than a pull request holds (${LONGEST_BODY.toLocaleString("en-GB")}): put there what goes from shown to hidden and back, and give the owner the file` : ""}`,
    );
  });
}

main().catch((error: unknown) => {
  console.error(messageOf(error));
  process.exit(1);
});
