// Writes the filter of each theme on each severity of NeverSink's base to outputs/filters/
// (3 themes × 7 severities: 21 files), for the test in the game (docs/technical-choices.md,
// Generator):
//
//   npm run generate:filters
//
// The files are named `filtersmith-<theme>-<severity>.filter`, so that the list of the game
// sorts them by theme, then by severity. The files of that name already in the folder are
// removed first: after a theme is renamed, no file of an earlier run stays next to the new ones.
//
// The logic of src/lib/ is loaded through Vite, as the site and the tests load it: its imports
// have no extension, and the header reads NeverSink's LICENSE as a text (`?raw`), which Node.js
// alone doesn't do.

import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const ROOT = new URL("../", import.meta.url);
const BASE_DIRECTORY = new URL("src/lib/base/", ROOT);
const TARGET_DIRECTORY = new URL("outputs/filters/", ROOT);

/** A file this command wrote, now or in an earlier run. */
const GENERATED = /^filtersmith-.+\.filter$/;

/** The files of the base, by their name here (`0-soft.filter`). */
async function baseFiles(): Promise<string[]> {
  const version = JSON.parse(
    await readFile(new URL("version.json", BASE_DIRECTORY), "utf8"),
  ) as { files: Record<string, string> };
  return Object.keys(version.files);
}

async function main(): Promise<void> {
  // Vite only reads and runs the modules asked for: no page, no file watched, no port opened.
  const vite = await createServer({
    root: fileURLToPath(ROOT),
    configFile: false,
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { generateFilter } = (await vite.ssrLoadModule(
      "/src/lib/generate.ts",
    )) as typeof import("../src/lib/generate.ts");
    const { THEMES } = (await vite.ssrLoadModule(
      "/src/lib/themes/themes.ts",
    )) as typeof import("../src/lib/themes/themes.ts");
    // The suggested answers: the files of the test in the game are NeverSink's with a theme.
    const { DEFAULT_PROFILE } = (await vite.ssrLoadModule(
      "/src/lib/profile/profile.ts",
    )) as typeof import("../src/lib/profile/profile.ts");

    const date = new Date();
    const names = await baseFiles();
    // Every file is generated before any is written: a file the generator refuses stops the run
    // and leaves the folder as it was.
    const files: { name: string; text: string }[] = [];
    for (const name of names) {
      const base = await readFile(new URL(name, BASE_DIRECTORY), "utf8");
      for (const theme of THEMES) {
        const target = `filtersmith-${theme.id}-${name}`;
        try {
          const { text } = generateFilter({
            base,
            theme,
            profile: DEFAULT_PROFILE,
            date,
          });
          files.push({ name: target, text });
        } catch (error) {
          throw new Error(`${target}: ${messageOf(error)}`, { cause: error });
        }
      }
    }

    await mkdir(TARGET_DIRECTORY, { recursive: true });
    for (const name of await readdir(TARGET_DIRECTORY)) {
      if (GENERATED.test(name)) await rm(new URL(name, TARGET_DIRECTORY));
    }
    for (const { name, text } of files) {
      await writeFile(new URL(name, TARGET_DIRECTORY), text);
    }
    console.log(
      `${files.length} filters written to ${fileURLToPath(TARGET_DIRECTORY)}`,
    );
  } finally {
    await vite.close();
  }
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

main().catch((error: unknown) => {
  console.error(messageOf(error));
  process.exit(1);
});
