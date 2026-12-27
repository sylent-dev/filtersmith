// Generates the table of the bases, English and French, into src/lib/items/exiled-exchange-2/:
// `bases.json` and the LICENSE of Exiled Exchange 2 (docs/technical-choices.md, The table of the
// bases; specs.md, Your items), and `preview-bases.json`, what the bases of the live preview are,
// which its test reads (src/lib/preview/real-bases.ts). The licence of the RePoE fork, whose French
// names are in the table, goes into src/lib/items/repoe-fork/.
//
//   npm run update:bases -- 66029a3            a commit of Exiled Exchange 2
//   npm run update:bases -- latest             the latest commit of its default branch
//   npm run update:bases -- 66029a3 a81cb43    and a commit of the RePoE fork (latest otherwise)
//
// It reads the items of each language there, and the base types of NeverSink's 7 files of
// src/lib/base/: run it again after `npm run update:neversink`, since the skill gems the table
// keeps are those NeverSink names, and his names the data don't have are added. The French names
// are those of the game, from the RePoE fork, which exports its files on the day of a patch. It
// checks the reading of the magic names against the prefixes and suffixes of the game, from the
// fork too (about 50 MB in all, of which the table keeps the names of the bases alone:
// src/lib/items/affixes.ts). Everything is downloaded and
// checked before anything is written (src/lib/items/table.ts); run again on the same commit and
// the same base, it rewrites nothing.

import { mkdir, readFile } from "node:fs/promises";
import { download, resolveCommit, writeIfChanged } from "./github.ts";
import { withVite } from "./vite.ts";

const REPOSITORY = "Kvan7/Exiled-Exchange-2";
const REPOE = "repoe-fork/poe2";
const REPOE_FILES = {
  english: "data/mods.json",
  french: "data/French/mods.json",
  bases: "data/base_items.json",
  frenchBases: "data/French/base_items.json",
  license: "LICENSE.txt",
  version: "exported-version.txt",
};
const ROOT = new URL("../", import.meta.url);
const BASE_DIRECTORY = new URL("src/lib/base/", ROOT);
const TARGET_DIRECTORY = new URL("src/lib/items/exiled-exchange-2/", ROOT);
const REPOE_DIRECTORY = new URL("src/lib/items/repoe-fork/", ROOT);
const FILES = {
  english: "renderer/public/data/en/items.ndjson",
  french: "renderer/public/data/fr/items.ndjson",
};

async function main(): Promise<void> {
  const argument = process.argv[2];
  if (!argument || argument.startsWith("-")) {
    console.error(
      "Usage: npm run update:bases -- <commit | latest> [<commit of the RePoE fork>]",
    );
    process.exit(2);
  }
  const commit = await resolveCommit(
    REPOSITORY,
    argument === "latest" ? "HEAD" : argument,
  );
  console.log(`Exiled Exchange 2 at ${argument} (commit ${commit})`);

  const english = await download(REPOSITORY, commit, FILES.english);
  const french = await download(REPOSITORY, commit, FILES.french);
  const license = await download(REPOSITORY, commit, "LICENSE");

  const repoeArgument = process.argv[3] ?? "latest";
  const repoeCommit = await resolveCommit(
    REPOE,
    repoeArgument === "latest" ? "HEAD" : repoeArgument,
  );
  const repoe = async (path: string) =>
    (await download(REPOE, repoeCommit, path)).toString("utf8");
  const gameVersion = (await repoe(REPOE_FILES.version)).trim();
  console.log(
    `RePoE fork at ${repoeArgument} (commit ${repoeCommit}), the game ${gameVersion}`,
  );
  await stopOnFormerExport(repoeCommit, gameVersion);
  const json = async (path: string): Promise<unknown> => {
    const text = await repoe(path);
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`${path} of the RePoE fork isn't JSON.`);
    }
  };
  const modifiers = {
    en: await json(REPOE_FILES.english),
    fr: await json(REPOE_FILES.french),
  };
  const baseItems = await json(REPOE_FILES.bases);
  const frenchBaseItems = await json(REPOE_FILES.frenchBases);
  const repoeLicense = await download(REPOE, repoeCommit, REPOE_FILES.license);
  // Its names are redistributed under the text the owner accepted.
  const acceptedLicense = await readFile(
    new URL(REPOE_FILES.license, REPOE_DIRECTORY),
  ).catch(() => undefined);
  if (acceptedLicense && !acceptedLicense.equals(repoeLicense))
    throw new Error(
      `The licence of the RePoE fork has changed: read it, then delete src/lib/items/repoe-fork/${REPOE_FILES.license} to accept it.`,
    );

  const version = JSON.parse(
    await readFile(new URL("version.json", BASE_DIRECTORY), "utf8"),
  ) as { version: string; files: Record<string, string> };

  const built = await withVite(async (vite) => {
    const { parseFilter } = (await vite.ssrLoadModule(
      "/src/lib/parser/parse.ts",
    )) as typeof import("../src/lib/parser/parse.ts");
    const { listNamesRead } = (await vite.ssrLoadModule(
      "/src/lib/parser/names.ts",
    )) as typeof import("../src/lib/parser/names.ts");
    const { buildBaseTable, readGameNames, readNewBases, writeBaseTable } =
      (await vite.ssrLoadModule(
        "/src/lib/items/table.ts",
      )) as typeof import("../src/lib/items/table.ts");
    const { checkAffixes, readAffixes, readGameBases } =
      (await vite.ssrLoadModule(
        "/src/lib/items/affixes.ts",
      )) as typeof import("../src/lib/items/affixes.ts");
    const { readBaseTable } = (await vite.ssrLoadModule(
      "/src/lib/items/bases.ts",
    )) as typeof import("../src/lib/items/bases.ts");

    const { writeRealBases } = (await vite.ssrLoadModule(
      "/src/lib/preview/real-bases.ts",
    )) as typeof import("../src/lib/preview/real-bases.ts");

    const neverSinkNames = new Set<string>();
    for (const name of Object.keys(version.files)) {
      const base = await readFile(new URL(name, BASE_DIRECTORY), "utf8");
      for (const baseType of listNamesRead(parseFilter(base)).baseTypes)
        neverSinkNames.add(baseType);
    }
    const { table, report, magicBases } = buildBaseTable({
      english: english.toString("utf8"),
      french: french.toString("utf8"),
      source: {
        repository: `https://github.com/${REPOSITORY}`,
        commit,
        files: [FILES.english, FILES.french],
      },
      license: license.toString("utf8"),
      gameNames: readGameNames(baseItems, frenchBaseItems),
      newBases: readNewBases(baseItems),
      gameSource: {
        repository: `https://github.com/${REPOE}`,
        commit: repoeCommit,
        files: [REPOE_FILES.bases, REPOE_FILES.frenchBases],
        game: gameVersion,
        license: repoeLicense.toString("utf8"),
      },
      neverSinkNames,
      neverSinkVersion: version.version,
    });
    // Read as the site reads it: the table written, the lookups of src/lib/items/bases.ts.
    const checked = checkAffixes({
      table: readBaseTable(table),
      magicBases,
      affixes: {
        en: readAffixes(modifiers.en, "en"),
        fr: readAffixes(modifiers.fr, "fr"),
      },
      gameBases: readGameBases(baseItems),
    });
    const previewText = writeRealBases(english.toString("utf8"), {
      repository: table.source.repository,
      commit,
      file: FILES.english,
    });
    return { table, report, checked, text: writeBaseTable(table), previewText };
  });
  const { table, report, checked, text, previewText } = built;

  for (const [directory, name, bytes] of [
    [TARGET_DIRECTORY, "bases.json", Buffer.from(text)],
    [TARGET_DIRECTORY, "preview-bases.json", Buffer.from(previewText)],
    [TARGET_DIRECTORY, "LICENSE", license],
    [REPOE_DIRECTORY, REPOE_FILES.license, repoeLicense],
  ] as const) {
    await mkdir(directory, { recursive: true });
    const file = new URL(name, directory);
    const written = await writeIfChanged(file, bytes);
    console.log(
      `  ${written ? "updated  " : "unchanged"} ${file.href.slice(ROOT.href.length)}`,
    );
  }

  console.log(
    `${report.bases} bases (${report.gems} skill gems NeverSink names, ${report.englishOnly} in English alone, ${report.frenchAsEnglish} French names written as the English one), ${table.bases.length} lines, with NeverSink's ${table.neverSink}.`,
  );
  const list = (title: string, lines: readonly string[]) => {
    console.log(lines.length === 0 ? `${title}: none` : `${title}:`);
    for (const line of lines) console.log(`  ${line}`);
  };
  list(
    "NeverSink's names Exiled Exchange 2 doesn't have, added to the table",
    report.addedFromNeverSink.map(({ name, kind }) => `${name} (${kind})`),
  );
  list(
    `Bases of the game ${gameVersion} Exiled Exchange 2 doesn't have, added to the table`,
    report.addedFromGame,
  );
  list(
    `Bases the game ${gameVersion} doesn't have, with the French name of Exiled Exchange 2 if any`,
    report.notInGame,
  );
  list(
    "Bases Exiled Exchange 2 names otherwise in French, with the name of the game kept",
    report.frenchChanged.map(
      ({ english: name, from, to }) =>
        `${name}: ${from.join(", ")} → ${to.join(", ")}`,
    ),
  );
  list(
    "French names of the table the game also gives to a base the table doesn't have, whose French copy is read as the one of the table",
    report.sharedWithUnknown.map(
      ({ french: name, others }) => `${name}: ${others.join(", ")}`,
    ),
  );
  list(
    "Names written as NeverSink writes them",
    report.spelledAsNeverSink.map(({ from, to }) => `${from} → ${to}`),
  );
  list(
    "French names of several English bases",
    report.ambiguousFrench.map(
      ({ french: name, english: names }) => `${name}: ${names.join(", ")}`,
    ),
  );
  list(
    "Bases of several French names",
    report.severalFrench.map(
      ({ english: name, french: names }) => `${name}: ${names.join(", ")}`,
    ),
  );
  list("Bases of uniques not in the table", report.uniqueBasesMissing);
  list(
    `Bases the RePoE fork doesn't know at the game ${gameVersion}, whose magic names nothing checked (new in Exiled Exchange 2: run the update again once the fork has them; renamed or removed by a patch: once Exiled Exchange 2 has it)`,
    checked.unknown,
  );
  console.log(
    `Names of magic items written with the affixes of the game ${gameVersion} and read back: ${checked.names.en} in English, ${checked.names.fr} in French, each read as its base.`,
  );
}

/**
 * Stops on an export of the game older than the one of the table: its French names would go back
 * to those of before a patch, which a French client no longer writes.
 */
async function stopOnFormerExport(
  commit: string,
  gameVersion: string,
): Promise<void> {
  const text = await readFile(
    new URL("bases.json", TARGET_DIRECTORY),
    "utf8",
  ).catch(() => undefined);
  if (text === undefined) return;
  const { french } = JSON.parse(text) as { french?: { game: string } };
  const isOlder = await withVite(async (vite) => {
    const { isOlderVersion } = (await vite.ssrLoadModule(
      "/src/lib/items/table.ts",
    )) as typeof import("../src/lib/items/table.ts");
    return french !== undefined && isOlderVersion(gameVersion, french.game);
  });
  if (isOlder)
    throw new Error(
      `The RePoE fork at ${commit} exported the game ${gameVersion}, older than the ${french!.game} of the table: its French names would go back.`,
    );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
