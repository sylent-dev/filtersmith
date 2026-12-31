// What the player downloads, the pack or the filter of their stage: their loot level, their theme
// and their items, and the two ways it can fail. What the file holds is the work of generate.test.ts.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { readZip } from "../../scripts/read-zip";
import { loadBaseFile } from "./base-files";
import {
  buildDownload,
  buildFilters,
  buildForAnswers,
  downloadNameOf,
  type Choice,
  type Loaders,
} from "./download";
import { generateFilter } from "./generate";
import { loadBaseTable } from "./items/bases";
import type { PastedItem } from "./items/list";
import { DEFAULT_PROFILE, type Profile } from "./profile/profile";
import { packOf, type StageId } from "./profile/stages";
import {
  baseFileOf,
  severityFor,
  type LootLevel,
  type Severity,
} from "./severity";
import { grimoire } from "./themes/grimoire";

const date = new Date(2026, 11, 24);

const BOW: PastedItem = { bases: ["Gemini Bow"], rarity: "rare" };
/** A base no version of the table holds. */
const GONE: PastedItem = { bases: ["Patched Ring"], rarity: "rare" };

const onDisk = (severity: Severity) =>
  readFileSync(new URL(`base/${baseFileOf(severity)}`, import.meta.url));

/** What the generator gives for a profile, from the file of the disk. */
const generated = async (profile: Profile, level: LootLevel) =>
  generateFilter({
    base: onDisk(severityFor(level)).toString(),
    level,
    profile,
    date,
    table: await loadBaseTable(),
  });

const profileOf = (answers: Partial<Profile>): Profile => ({
  ...DEFAULT_PROFILE,
  ...answers,
});

/** The file of a download; the test fails when it isn't built. */
async function fileOf(choice: Choice, profile: Profile, loaders?: Loaders) {
  const build = await buildDownload(choice, profile, date, loaders);
  if (build.status !== "built") throw build.cause;
  return build.file;
}

/** The loaders of the page, spied on, some of them replaced. */
const loadersWith = (changes: Partial<Loaders> = {}) => ({
  base: vi.fn(changes.base ?? loadBaseFile),
  table: vi.fn(changes.table ?? loadBaseTable),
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
      1,
      "uber-plus-strict",
      "filtersmith-6-maps-tier-15-up.filter",
    ],
    // Filtersmith's own level, on NeverSink's strictest file.
    [
      "maps-tier-15-up",
      2,
      "pinnacle-strict",
      "filtersmith-6-maps-tier-15-up.filter",
    ],
  ] as const)(
    "at %s, moved by %i, is the filter of %s, from its file alone",
    async (stage, lootShift, level, fileName) => {
      const loaders = loadersWith();
      const profile = profileOf({
        stage,
        lootShift,
        weapons: ["bow"],
        theme: grimoire.id,
      });
      const file = await fileOf("stage", profile, loaders);
      expect(loaders.base.mock.calls).toEqual([[severityFor(level)]]);
      expect(loaders.table).not.toHaveBeenCalled();
      const { text, ...rest } = await generated(profile, level);
      expect(file).toEqual({ ...rest, fileName, content: text });
      expect(downloadNameOf("stage", profile)).toBe(fileName);
      expect(file.leftOut).toEqual([]);
    },
  );

  it("holds the items of the player, and says the ones it leaves out", async () => {
    const loaders = loadersWith();
    const file = await fileOf(
      "stage",
      profileOf({ items: [BOW, GONE] }),
      loaders,
    );
    expect(loaders.table).toHaveBeenCalledOnce();
    expect(file.content).toContain('BaseType == "Gemini Bow"');
    expect(file.itemsLeftOut).toEqual([GONE]);
  });

  it("says the names of the rules the base no longer holds", async () => {
    const base = async (severity: Severity) =>
      (await loadBaseFile(severity)).replaceAll('"Bows"', '"Longbows"');
    const file = await fileOf(
      "stage",
      profileOf({ weapons: ["bow"] }),
      loadersWith({ base }),
    );
    expect(file.leftOut).toEqual([{ keyword: "Class", name: "Bows" }]);
  });
});

describe("the pack", () => {
  /** Written a second time: the names and the levels of specs.md, The pack of filters. */
  const PACK: [string, StageId, Severity][] = [
    ["filtersmith-1-acts-1-to-3.filter", "acts-1-to-3", "soft"],
    ["filtersmith-2-acts-4-to-6.filter", "acts-4-to-6", "regular"],
    [
      "filtersmith-3-maps-tier-1-to-5.filter",
      "maps-tier-1-to-5",
      "semi-strict",
    ],
    ["filtersmith-4-maps-tier-6-to-10.filter", "maps-tier-6-to-10", "strict"],
    [
      "filtersmith-5-maps-tier-11-to-14.filter",
      "maps-tier-11-to-14",
      "very-strict",
    ],
    ["filtersmith-6-maps-tier-15-up.filter", "maps-tier-15-up", "uber-strict"],
  ];

  /** The filters of an archive: their names and their texts. */
  const filtersIn = (content: string | Uint8Array) =>
    readZip(content as Uint8Array).map(({ name, bytes }) => [
      name,
      bytes.toString(),
    ]);

  it("holds the filter of each stage, with the answers of the player", async () => {
    const loaders = loadersWith();
    const profile = profileOf({
      stage: "maps-tier-6-to-10",
      weapons: ["bow"],
      theme: grimoire.id,
      items: [BOW],
    });
    const file = await fileOf("pack", profile, loaders);
    expect(file.fileName).toBe("filtersmith-filters.zip");
    expect(downloadNameOf("pack", profile)).toBe(file.fileName);
    const expected = PACK.map(async ([name, , severity]) => [
      name,
      (await generated(profile, severity)).text,
    ]);
    expect(filtersIn(file.content)).toEqual(await Promise.all(expected));
    expect(loaders.table).toHaveBeenCalledOnce();
    expect([file.leftOut, file.itemsLeftOut]).toEqual([[], []]);
  });

  it("holds the very filters written in the folder of the game", async () => {
    const profile = profileOf({ weapons: ["bow"], items: [BOW, GONE] });
    const build = await buildFilters("pack", profile, date);
    if (build.status !== "built") throw build.cause;
    const { filters, leftOut, itemsLeftOut } = build;
    const file = await fileOf("pack", profile);
    expect(filters.map(({ name, text }) => [name, text])).toEqual(
      filtersIn(file.content),
    );
    expect({ leftOut, itemsLeftOut }).toEqual({
      leftOut: file.leftOut,
      itemsLeftOut: file.itemsLeftOut,
    });
  });

  it("moves with the slider, and keeps its six files", async () => {
    const profile = profileOf({ lootShift: 3 });
    const { content } = await fileOf("pack", profile);
    const levels = [
      "strict",
      "very-strict",
      "uber-strict",
      "uber-plus-strict",
      "pinnacle-strict",
      "pinnacle-strict",
    ] as const;
    const expected = PACK.map(async ([name], index) => [
      name,
      (await generated(profile, levels[index]!)).text,
    ]);
    expect(filtersIn(content)).toEqual(await Promise.all(expected));
  });

  it("holds the very file a stage gives alone", async () => {
    const profile = profileOf({ weapons: ["bow"], lootShift: -1 });
    const pack = filtersIn((await fileOf("pack", profile)).content);
    const alone = PACK.map(async ([name, stage]) => {
      const { content } = await fileOf("stage", { ...profile, stage });
      return [name, content];
    });
    expect(pack).toEqual(await Promise.all(alone));
  });

  it("says a name left out of one file alone", async () => {
    const base = async (severity: Severity) => {
      const text = await loadBaseFile(severity);
      return severity === "strict"
        ? text.replaceAll('"Bows"', '"Longbows"')
        : text;
    };
    const file = await fileOf(
      "pack",
      profileOf({ weapons: ["bow"], items: [GONE] }),
      loadersWith({ base }),
    );
    expect(file.leftOut).toEqual([{ keyword: "Class", name: "Bows" }]);
    expect(file.itemsLeftOut).toEqual([GONE]);
  });

  it("says once a name left out of every file", async () => {
    const base = async (severity: Severity) =>
      (await loadBaseFile(severity)).replaceAll('"Bows"', '"Longbows"');
    const file = await fileOf(
      "pack",
      profileOf({ weapons: ["bow"] }),
      loadersWith({ base }),
    );
    expect(file.leftOut).toEqual([{ keyword: "Class", name: "Bows" }]);
  });

  it("says each of the names left out", async () => {
    const base = async (severity: Severity) =>
      (await loadBaseFile(severity))
        .replaceAll('"Bows"', '"Longbows"')
        .replaceAll('"Wands"', '"Rods"');
    const file = await fileOf(
      "pack",
      profileOf({ weapons: ["bow", "wand"] }),
      loadersWith({ base }),
    );
    expect(file.leftOut.map(({ name }) => name).sort()).toEqual([
      "Bows",
      "Wands",
    ]);
  });

  // The last one: the five others are built by then.
  const last = severityFor(packOf(0).at(-1)!.level);

  it("isn’t given when one of its files didn’t load", async () => {
    const cause = new TypeError("Failed to fetch");
    const base = (severity: Severity) =>
      severity === last ? Promise.reject(cause) : loadBaseFile(severity);
    expect(
      await buildDownload("pack", DEFAULT_PROFILE, date, loadersWith({ base })),
    ).toEqual({ status: "not-loaded", cause });
  });

  it("isn’t given when one of its files is refused", async () => {
    const base = async (severity: Severity) =>
      severity === last ? "# A comment\rShow\n" : loadBaseFile(severity);
    expect(
      await buildDownload("pack", DEFAULT_PROFILE, date, loadersWith({ base })),
    ).toMatchObject({ status: "not-built", cause: expect.any(Error) });
  });
});

describe("an answer changed while the filters are built", () => {
  const BOWS = profileOf({ weapons: ["bow"] });

  it("has them built again, until they are those on the screen", async () => {
    let shown = DEFAULT_PROFILE;
    const asked: Profile[] = [];
    const build = await buildForAnswers(
      () => shown,
      async (profile) => {
        asked.push(profile);
        shown = BOWS;
        return buildDownload("stage", profile, date);
      },
    );
    expect(asked).toEqual([DEFAULT_PROFILE, BOWS]);
    expect(build).toMatchObject({
      file: { content: expect.stringMatching(/^# Weapons: +bow/m) },
    });
  });

  it("doesn’t ask again for what failed", async () => {
    let shown = DEFAULT_PROFILE;
    const build = vi.fn(async () => {
      shown = BOWS;
      return { status: "not-loaded", cause: "cut" } as const;
    });
    expect(await buildForAnswers(() => shown, build)).toEqual({
      status: "not-loaded",
      cause: "cut",
    });
    expect(build).toHaveBeenCalledOnce();
  });
});

describe("a filter that can’t be given", () => {
  const cause = new TypeError("Failed to fetch");
  const fails = () => Promise.reject(cause);

  it("is one whose base file didn’t load", async () => {
    expect(
      await buildDownload(
        "stage",
        DEFAULT_PROFILE,
        date,
        loadersWith({ base: fails }),
      ),
    ).toEqual({ status: "not-loaded", cause });
  });

  it("is one whose table of the bases didn’t load", async () => {
    expect(
      await buildDownload(
        "stage",
        profileOf({ items: [BOW] }),
        date,
        loadersWith({ table: fails }),
      ),
    ).toEqual({ status: "not-loaded", cause });
  });

  it("is one whose answers hold what no question gives", async () => {
    const profile = profileOf({ lootShift: 0.5 });
    for (const choice of ["pack", "stage"] as const)
      expect(await buildDownload(choice, profile, date)).toEqual({
        status: "not-built",
        cause: expect.any(RangeError),
      });
  });

  it("is one that doesn’t read back as it was written", async () => {
    // A line end for the game, not for the parser (parser/write.ts).
    const base = async () => "# A comment\rShow\n";
    const build = await buildDownload(
      "stage",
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
