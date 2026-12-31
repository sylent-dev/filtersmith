// Writes the filter of each theme at each loot level to outputs/filters/ (3 themes × 8 levels, on
// NeverSink's 7 files: 24 files), for the test in the game (docs/technical-choices.md,
// Generator):
//
//   npm run generate:filters
//   npm run generate:filters -- '{"weapons":["bow","quiver"],"defences":["evasion"]}'
//   npm run generate:filters -- '{"items":[{"bases":["Gothic Quarterstaff"],"rarity":"rare"}]}'
//
// With no argument, the files are those of the suggested answers: NeverSink's with a theme, but
// for the scrolls and the currency of quality, at their suggested level, and for what Pinnacle
// Strict hides at that level. The argument is a
// profile in JSON (src/lib/profile/profile.ts), whose rules are added to the 24 files; an answer
// left out takes its suggestion, and one the questionnaire doesn't have stops the run, as does an item the
// table of the bases doesn't hold. Its theme isn't read: each file is written in its own.
//
// The files are named `filtersmith-<theme>-<rank>-<level>.filter`, so that the list of the
// game sorts them by theme, then by loot level. The files of that name already in the folder are
// removed first: after a theme is renamed, no file of an earlier run stays next to the new ones.
//
// The logic of src/lib/ is loaded through Vite (scripts/vite.ts).

import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { withVite } from "./vite.ts";

const ROOT = new URL("../", import.meta.url);
const BASE_DIRECTORY = new URL("src/lib/base/", ROOT);
const TARGET_DIRECTORY = new URL("outputs/filters/", ROOT);

/** A file this command wrote, now or in an earlier run. */
const GENERATED = /^filtersmith-.+\.filter$/;

type Profile = import("../src/lib/profile/profile.ts").Profile;

/**
 * The profile the command is given, or nothing without an argument. `readProfile` never throws
 * and leaves out what it doesn't know, for the storage of a browser; here, an answer left out
 * would write files without a rule the owner asked for, so it stops the run.
 */
function profileOf(
  argument: string | undefined,
  readProfile: (value: unknown) => Profile,
): Profile | undefined {
  if (argument === undefined) return undefined;
  let given: unknown;
  try {
    given = JSON.parse(argument);
  } catch (error) {
    throw new Error(`The profile isn't JSON: ${messageOf(error)}`, {
      cause: error,
    });
  }
  if (typeof given !== "object" || given === null || Array.isArray(given))
    throw new Error("The profile isn't an object of answers");
  const profile = readProfile(given);
  const read = profile as unknown as Record<string, unknown>;
  for (const [question, answer] of Object.entries(given)) {
    const kept = read[question];
    // Objects: compared as JSON, the items in the order of the list, the currencies in any.
    const same =
      question === "items"
        ? JSON.stringify(kept) === JSON.stringify(answer)
        : question === "currencies"
          ? sorted(kept) === sorted(answer)
          : Array.isArray(answer)
            ? Array.isArray(kept) &&
              answer.every((one: unknown) => kept.includes(one))
            : kept === answer;
    if (!same)
      throw new Error(
        `Not an answer of the questionnaire: ${JSON.stringify({ [question]: answer })}`,
      );
  }
  return profile;
}

/** The answers of an object as one text, whatever their order. */
function sorted(answers: unknown): string {
  return JSON.stringify(Object.entries(answers ?? {}).sort());
}

async function main(): Promise<void> {
  await withVite(async (vite) => {
    const { generateFilter } = (await vite.ssrLoadModule(
      "/src/lib/generate.ts",
    )) as typeof import("../src/lib/generate.ts");
    const { THEMES } = (await vite.ssrLoadModule(
      "/src/lib/themes/themes.ts",
    )) as typeof import("../src/lib/themes/themes.ts");
    const { DEFAULT_PROFILE, readProfile } = (await vite.ssrLoadModule(
      "/src/lib/profile/profile.ts",
    )) as typeof import("../src/lib/profile/profile.ts");
    const { baseFileOf, LOOT_LEVELS, severityFor } = (await vite.ssrLoadModule(
      "/src/lib/severity.ts",
    )) as typeof import("../src/lib/severity.ts");
    const { parseFilter } = (await vite.ssrLoadModule(
      "/src/lib/parser/parse.ts",
    )) as typeof import("../src/lib/parser/parse.ts");
    const { loadBaseTable } = (await vite.ssrLoadModule(
      "/src/lib/items/bases.ts",
    )) as typeof import("../src/lib/items/bases.ts");
    const { countPlaces, PLACE_COUNT } = (await vite.ssrLoadModule(
      "/src/lib/rules/hide.ts",
    )) as typeof import("../src/lib/rules/hide.ts");
    // Without an argument, the suggested answers: no rule of a build, the six currencies as suggested.
    const build = profileOf(process.argv[2], readProfile);
    const profile = build ?? DEFAULT_PROFILE;
    // Loaded only for a profile with items, as the page does.
    const table = profile.items.length > 0 ? await loadBaseTable() : undefined;

    const date = new Date();
    // Every file is generated before any is written: a file the generator refuses stops the run
    // and leaves the folder as it was.
    const files: { name: string; text: string }[] = [];
    // The names the rules had to leave out, with the files that don't hold them.
    const leftOut = new Map<string, string[]>();
    // The files of the base that don't hold every place of the rule that hides: nothing in a
    // generated file says that a place is missing (src/lib/rules/hide.ts).
    const placesMissing: string[] = [];
    for (const [rank, level] of LOOT_LEVELS.entries()) {
      const severity = severityFor(level);
      const name = baseFileOf(severity);
      const base = await readFile(new URL(name, BASE_DIRECTORY), "utf8");
      const places = countPlaces(parseFilter(base));
      // Each file of the base once: the last one serves two levels.
      if (places !== PLACE_COUNT && level === severity)
        placesMissing.push(`${name} (${places} of ${PLACE_COUNT})`);
      for (const theme of THEMES) {
        const target = `filtersmith-${theme.id}-${rank}-${level}.filter`;
        try {
          const generated = generateFilter({
            base,
            level,
            profile: { ...profile, theme: theme.id },
            date,
            table,
          });
          if (generated.itemsLeftOut.length > 0)
            throw new Error(
              `Not in the table of the bases: ${JSON.stringify(generated.itemsLeftOut)}`,
            );
          files.push({ name: target, text: generated.text });
          for (const { keyword, name: missing } of generated.leftOut) {
            const key = `${keyword} "${missing}"`;
            leftOut.set(key, [...(leftOut.get(key) ?? []), target]);
          }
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
    if (build) {
      const list = (answers: readonly string[]) => answers.join(", ") || "none";
      console.log(`With the profile given:`);
      console.log(`  weapons: ${list(build.weapons)}`);
      console.log(`  families of armour: ${list(build.defences)}`);
      console.log(
        placesMissing.length === 0
          ? `  the ${PLACE_COUNT} places of the rule that hides found in each file of the base`
          : "  places of the rule that hides not found, where nothing more is hidden:",
      );
      for (const missing of placesMissing) console.log(`    ${missing}`);
    } else console.log("With the suggested answers: no rule of a build.");
    console.log(`  trade or SSF: ${profile.economy}`);
    console.log(
      `  crafting: ${profile.economy === "ssf" ? "yes (always in SSF)" : profile.craft ? "yes" : "no"}`,
    );
    console.log(
      `  scrolls and quality: ${
        Object.entries(profile.currencies)
          .map(([currency, level]) => `${currency} ${level}`)
          .join(", ") || "as suggested"
      }`,
    );
    console.log(
      `  your items: ${profile.items.map((item) => `${item.rarity} ${item.bases.join(" or ")}`).join(", ") || "none"}`,
    );
    // With or without a build: the rule of the scrolls and the quality is one of the suggested
    // answers, and trade or SSF and the craft are answered too.
    console.log(
      leftOut.size === 0
        ? "  no name left out of a rule"
        : "  names left out of a rule, which NeverSink's base doesn't hold:",
    );
    for (const [name, targets] of leftOut)
      console.log(`    ${name} (${targets.length} files)`);
  });
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

main().catch((error: unknown) => {
  console.error(messageOf(error));
  process.exit(1);
});
