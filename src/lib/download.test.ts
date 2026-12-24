// The file the player downloads: the one of their stage, their loot level, their theme and their
// items, and the two ways it can fail. What the file holds is the work of generate.test.ts.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { loadBaseFile } from "./base-files";
import { buildStageFilter, type Loaders } from "./download";
import { generateFilter } from "./generate";
import { loadBaseTable } from "./items/bases";
import type { PastedItem } from "./items/pasted";
import { DEFAULT_PROFILE, themeOf, type Profile } from "./profile/profile";
import { baseFileOf, SEVERITIES, type Severity } from "./profile/severity";
import { grimoire } from "./themes/grimoire";
import { THEMES } from "./themes/themes";

const date = new Date(2026, 11, 24);

const BOW: PastedItem = { bases: ["Gemini Bow"], rarity: "rare" };
/** A base no version of the table holds. */
const GONE: PastedItem = { bases: ["Patched Ring"], rarity: "rare" };

const onDisk = (severity: Severity) =>
  readFileSync(new URL(`base/${baseFileOf(severity)}`, import.meta.url));

const profileOf = (answers: Partial<Profile>): Profile => ({
  ...DEFAULT_PROFILE,
  ...answers,
});

/** The file of a profile; the test fails when it isn't built. */
async function fileOf(profile: Profile, loaders?: Loaders) {
  const build = await buildStageFilter(profile, date, loaders);
  if (build.status !== "built") throw build.cause;
  return build.file;
}

/** The loaders of the page, spied on, some of them replaced. */
const loadersWith = (changes: Partial<Loaders> = {}) => ({
  base: vi.fn(changes.base ?? loadBaseFile),
  table: vi.fn(changes.table ?? loadBaseTable),
});

describe("the files of the base", () => {
  it.each(SEVERITIES)("%s is loaded byte for byte", async (severity) => {
    const text = await loadBaseFile(severity);
    expect(Buffer.from(text).equals(onDisk(severity))).toBe(true);
  });

  it("reject for a severity that has no file", async () => {
    await expect(loadBaseFile("none" as Severity)).rejects.toThrow("none");
  });
});

describe("the theme of a profile", () => {
  it.each(THEMES)("is the one it names: $id", (theme) => {
    expect(themeOf({ theme: theme.id })).toBe(theme);
  });

  it("is the suggested one for a name no theme has", () => {
    expect(themeOf({ theme: "none" }).id).toBe(DEFAULT_PROFILE.theme);
  });
});

describe("the filter of the stage", () => {
  it.each([
    ["acts-1-to-3", 0, "soft", "filtersmith-1-acts-1-to-3.filter"],
    [
      "maps-tier-1-to-5",
      0,
      "semi-strict",
      "filtersmith-3-maps-tier-1-to-5.filter",
    ],
    [
      "maps-tier-1-to-5",
      -1,
      "regular",
      "filtersmith-3-maps-tier-1-to-5.filter",
    ],
    [
      "maps-tier-15-up",
      3,
      "uber-plus-strict",
      "filtersmith-6-maps-tier-15-up.filter",
    ],
  ] as const)(
    "at %s, moved by %i, starts from %s alone",
    async (stage, lootShift, severity, fileName) => {
      const loaders = loadersWith();
      const profile = profileOf({
        stage,
        lootShift,
        weapons: ["bow"],
        theme: grimoire.id,
      });
      const file = await fileOf(profile, loaders);
      expect(loaders.base.mock.calls).toEqual([[severity]]);
      expect(loaders.table).not.toHaveBeenCalled();
      expect(file).toEqual({
        ...generateFilter({
          base: onDisk(severity).toString(),
          theme: grimoire,
          profile,
          date,
          table: undefined,
        }),
        fileName,
      });
      expect(file.leftOut).toEqual([]);
    },
  );

  it("holds the items of the player, and says the ones it leaves out", async () => {
    const loaders = loadersWith();
    const file = await fileOf(profileOf({ items: [BOW, GONE] }), loaders);
    expect(loaders.table).toHaveBeenCalledOnce();
    expect(file.text).toContain('BaseType == "Gemini Bow"');
    expect(file.itemsLeftOut).toEqual([GONE]);
  });

  it("says the names of the rules the base no longer holds", async () => {
    const base = async (severity: Severity) =>
      (await loadBaseFile(severity)).replaceAll('"Bows"', '"Longbows"');
    const file = await fileOf(
      profileOf({ weapons: ["bow"] }),
      loadersWith({ base }),
    );
    expect(file.leftOut).toEqual([{ keyword: "Class", name: "Bows" }]);
  });
});

describe("a filter that can’t be given", () => {
  const cause = new TypeError("Failed to fetch");
  const fails = () => Promise.reject(cause);

  it("is one whose base file didn’t load", async () => {
    expect(
      await buildStageFilter(
        DEFAULT_PROFILE,
        date,
        loadersWith({ base: fails }),
      ),
    ).toEqual({ status: "not-loaded", cause });
  });

  it("is one whose table of the bases didn’t load", async () => {
    expect(
      await buildStageFilter(
        profileOf({ items: [BOW] }),
        date,
        loadersWith({ table: fails }),
      ),
    ).toEqual({ status: "not-loaded", cause });
  });

  it("is one that doesn’t read back as it was written", async () => {
    // A line end for the game, not for the parser (parser/write.ts).
    const base = async () => "# A comment\rShow\n";
    const build = await buildStageFilter(
      DEFAULT_PROFILE,
      date,
      loadersWith({ base }),
    );
    expect(build).toMatchObject({
      status: "not-built",
      cause: expect.any(Error),
    });
  });
});
