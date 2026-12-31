// The six stages of the pack: their loot levels, their file names, and the slider that moves
// them together (specs.md, The pack of filters).
import { describe, expect, it } from "vitest";
import { LOOT_LEVELS, type LootLevel } from "../severity";
import {
  DEFAULT_STAGE,
  fileNameOf,
  filterNameOf,
  lootLevelOf,
  MAX_SHIFT,
  PACK_ARCHIVE,
  packOf,
  placeOf,
  STAGES,
  type StageId,
} from "./stages";

/**
 * The table of specs.md (The pack of filters), written a second time: the stage, where it is
 * played, its suggested loot level, its file.
 */
const SPECIFIED = `
  acts-1-to-3 campaign soft filtersmith-1-acts-1-to-3.filter
  acts-4-to-6 campaign regular filtersmith-2-acts-4-to-6.filter
  maps-tier-1-to-5 maps semi-strict filtersmith-3-maps-tier-1-to-5.filter
  maps-tier-6-to-10 maps strict filtersmith-4-maps-tier-6-to-10.filter
  maps-tier-11-to-14 maps very-strict filtersmith-5-maps-tier-11-to-14.filter
  maps-tier-15-up maps uber-strict filtersmith-6-maps-tier-15-up.filter
`
  .trim()
  .split("\n")
  .map((row) => {
    const [id, place, suggested, fileName] = row.trim().split(" ");
    return { id, place, suggested, fileName };
  });

const IDS = SPECIFIED.map((row) => row.id as StageId);
/** Every notch of the slider. */
const SHIFTS = [-3, -2, -1, 0, 1, 2, 3];
const rank = (level: LootLevel): number => LOOT_LEVELS.indexOf(level);

describe("the stages", () => {
  it("are the six of the specifications, in the order of the progression", () => {
    expect(
      STAGES.map(({ id, place, suggested }) => ({
        id,
        place,
        suggested,
        fileName: fileNameOf(id),
      })),
    ).toEqual(SPECIFIED);
  });

  it("start with the stage of a beginner", () => {
    expect(DEFAULT_STAGE).toBe("acts-1-to-3");
    expect(STAGES[0]?.id).toBe(DEFAULT_STAGE);
  });

  it("each suggest a stricter loot level than the stage before", () => {
    const ranks = IDS.map((id) => rank(lootLevelOf(id, 0)));
    expect(ranks).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("never suggest Very Strict or above in the campaign, nor the two strictest", () => {
    for (const stage of STAGES) {
      expect(rank(stage.suggested)).toBeLessThan(rank("uber-plus-strict"));
      if (stage.place === "campaign") {
        expect(rank(stage.suggested)).toBeLessThan(rank("very-strict"));
      }
    }
  });
});

it("tells where a stage is played", () => {
  expect(IDS.map(placeOf)).toEqual(SPECIFIED.map((row) => row.place));
});

describe("the file names", () => {
  const names = IDS.map(fileNameOf);

  it("are those the game lists, with their extension", () => {
    expect(filterNameOf("maps-tier-1-to-5")).toBe(
      "filtersmith-3-maps-tier-1-to-5",
    );
    expect(names).toEqual(IDS.map((id) => `${filterNameOf(id)}.filter`));
  });

  it("hold small letters, digits and hyphens only", () => {
    for (const name of names) {
      expect(name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.filter$/);
    }
    expect(PACK_ARCHIVE).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.zip$/);
    expect(PACK_ARCHIVE).toBe("filtersmith-filters.zip");
  });

  it("sort in the order of the stages, whatever sorts them", () => {
    expect([...names].sort()).toEqual(names);
    expect(
      [...names].sort((one, other) =>
        one.localeCompare(other, "en", { numeric: true }),
      ),
    ).toEqual(names);
  });

  it("are all different, capitals aside", () => {
    expect(new Set(names.map((name) => name.toLowerCase())).size).toBe(6);
  });
});

describe("the slider", () => {
  it("has three notches on each side of the suggestion", () => {
    expect(MAX_SHIFT).toBe(3);
  });

  it("gives each stage its suggestion when it isn't moved", () => {
    for (const { id, suggested } of STAGES) {
      expect(lootLevelOf(id, 0)).toBe(suggested);
    }
  });

  it("moves a stage by its notches, within the eight levels", () => {
    expect(lootLevelOf("acts-4-to-6", 1)).toBe("semi-strict");
    expect(lootLevelOf("acts-4-to-6", -1)).toBe("soft");
    expect(lootLevelOf("acts-4-to-6", -2)).toBe("soft");
    expect(lootLevelOf("maps-tier-15-up", 1)).toBe("uber-plus-strict");
    expect(lootLevelOf("maps-tier-15-up", 2)).toBe("pinnacle-strict");
    expect(lootLevelOf("maps-tier-15-up", 3)).toBe("pinnacle-strict");
  });

  it("goes no further than Strict in the first acts and Semi-Strict in the last maps", () => {
    expect(lootLevelOf("acts-1-to-3", MAX_SHIFT)).toBe("strict");
    expect(lootLevelOf("maps-tier-15-up", -MAX_SHIFT)).toBe("semi-strict");
  });

  it("reaches Pinnacle Strict in the last two stages alone", () => {
    const reach = SHIFTS.map((shift) =>
      IDS.filter((id) => lootLevelOf(id, shift) === "pinnacle-strict"),
    );
    expect(reach).toEqual([
      ...[[], [], [], [], []],
      ["maps-tier-15-up"],
      ["maps-tier-11-to-14", "maps-tier-15-up"],
    ]);
  });

  it("still moves the other files where an end of the scale holds a stage", () => {
    expect(lootLevelOf("acts-1-to-3", -3)).toBe("soft");
    expect(packOf(-3).map((file) => file.level)).toEqual([
      "soft",
      "soft",
      "soft",
      "soft",
      "regular",
      "semi-strict",
    ]);
  });
});

describe("a value forced past the types", () => {
  const forced = "acts-7-to-9" as StageId;

  it("is refused rather than read as the first stage", () => {
    expect(() => fileNameOf(forced)).toThrow(RangeError);
    expect(() => placeOf(forced)).toThrow(RangeError);
    expect(() => lootLevelOf(forced, 0)).toThrow(RangeError);
  });

  it("is refused when the shift isn't a whole number", () => {
    expect(() => packOf(0.5)).toThrow(RangeError);
    expect(() => lootLevelOf("acts-1-to-3", Number.NaN)).toThrow(RangeError);
  });
});

describe("the pack", () => {
  it("holds the six files of the specifications when the slider isn't moved", () => {
    expect(packOf(0)).toEqual(
      SPECIFIED.map(({ id, suggested, fileName }) => ({
        stage: id,
        level: suggested,
        fileName,
      })),
    );
  });

  it("moves every file by one notch towards « Less loot »", () => {
    expect(packOf(1).map((file) => file.level)).toEqual([
      "regular",
      "semi-strict",
      "strict",
      "very-strict",
      "uber-strict",
      "uber-plus-strict",
    ]);
  });

  it("shares the softest level between the files it stops, towards « More loot »", () => {
    expect(packOf(-1).map((file) => file.level)).toEqual([
      "soft",
      "soft",
      "regular",
      "semi-strict",
      "strict",
      "very-strict",
    ]);
  });

  it("keeps its six files, their names and their order, whatever the shift", () => {
    for (const shift of SHIFTS) {
      const pack = packOf(shift);
      expect(pack.map((file) => file.stage)).toEqual(IDS);
      expect(pack.map((file) => file.fileName)).toEqual(
        SPECIFIED.map((row) => row.fileName),
      );
    }
  });

  it("never gives a stage a softer level than the stage before", () => {
    for (const shift of SHIFTS) {
      const ranks = packOf(shift).map((file) => rank(file.level));
      expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
    }
  });

  it("only shares a level between two files at an end of the scale", () => {
    for (const shift of SHIFTS) {
      const levels = packOf(shift).map((file) => file.level);
      const shared = levels.filter(
        (level, index) => levels.indexOf(level) !== index,
      );
      for (const level of shared) {
        expect(["soft", "pinnacle-strict"]).toContain(level);
      }
    }
  });
});
