// Writes the filter of each theme on each severity of NeverSink's base to outputs/filters/
// (3 themes × 7 severities: 21 files), for the test in the game (docs/technical-choices.md,
// Generator):
//
//   npm run generate:filters
//
// The files are named `filtersmith-<theme>-<severity>.filter`, so that the list of the game
// sorts them by theme, then by severity. Run again, it writes the same 21 names over.
//
// The logic of src/lib/ is loaded through Vite, as the site and the tests load it: its imports
// have no extension, and the header reads NeverSink's LICENSE as a text (`?raw`), which Node.js
// alone doesn't do.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const ROOT = new URL("../", import.meta.url);
const BASE_DIRECTORY = new URL("src/lib/base/", ROOT);
const TARGET_DIRECTORY = new URL("outputs/filters/", ROOT);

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

    const date = new Date();
    const names = await baseFiles();
    // Every file is generated before any is written: a file the generator refuses stops the run
    // and leaves the folder as it was.
    const files: { name: string; text: string }[] = [];
    for (const name of names) {
      const base = await readFile(new URL(name, BASE_DIRECTORY), "utf8");
      for (const theme of THEMES) {
        files.push({
          name: `filtersmith-${theme.id}-${name}`,
          text: generateFilter({ base, theme, date }),
        });
      }
    }

    await mkdir(TARGET_DIRECTORY, { recursive: true });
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

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
