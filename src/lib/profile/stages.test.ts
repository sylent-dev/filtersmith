// The six stages of the pack: their loot levels, their file names, and the slider that moves
// them together (specs.md, The pack of filters).
import { describe, expect, it } from "vitest";
import { SEVERITIES, type Severity } from "../severity";
import {
  DEFAULT_STAGE,
  fileNameOf,
  filterNameOf,
  lootLevelOf,
  PACK_ARCHIVE,
  packOf,
  placeOf,
  PLACES,
  shiftTo,
  sliderOf,
  STAGES,
  stagesOf,
  suggestedLootLevel,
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
const SHIFTS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
const rank = (severity: Severity): number => SEVERITIES.indexOf(severity);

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
    const ranks = IDS.map((id) => rank(suggestedLootLevel(id)));
    expect(ranks).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("never suggest Very Strict or above in the campaign, nor Uber Plus Strict", () => {
    for (const stage of STAGES) {
      expect(stage.suggested).not.toBe("uber-plus-strict");
      if (stage.place === "campaign") {
        expect(rank(stage.suggested)).toBeLessThan(rank("very-strict"));
      }
    }
  });
});

describe("the places of question 1", () => {
  it("share the stages between them, in their order", () => {
    expect(PLACES).toEqual(["campaign", "maps"]);
    expect(stagesOf("campaign")).toEqual(["acts-1-to-3", "acts-4-to-6"]);
    expect(stagesOf("maps")).toEqual([
      "maps-tier-1-to-5",
      "maps-tier-6-to-10",
      "maps-tier-11-to-14",
      "maps-tier-15-up",
    ]);
  });

  it("are told from a stage", () => {
    for (const place of PLACES)
      for (const id of stagesOf(place)) expect(placeOf(id)).toBe(place);
  });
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
  it("gives each stage its suggestion when it isn't moved", () => {
    for (const id of IDS) {
      expect(lootLevelOf(id, 0)).toBe(suggestedLootLevel(id));
    }
  });

  it("moves a stage by its notches, within the seven severities", () => {
    expect(lootLevelOf("acts-4-to-6", 1)).toBe("semi-strict");
    expect(lootLevelOf("acts-4-to-6", -1)).toBe("soft");
    expect(lootLevelOf("acts-4-to-6", -2)).toBe("soft");
    expect(lootLevelOf("maps-tier-15-up", 1)).toBe("uber-plus-strict");
    expect(lootLevelOf("maps-tier-15-up", 2)).toBe("uber-plus-strict");
    expect(lootLevelOf("maps-tier-15-up", -5)).toBe("soft");
  });

  it("reaches every severity from every stage, by the shift shiftTo gives", () => {
    for (const id of IDS) {
      for (const severity of SEVERITIES) {
        const shift = shiftTo(id, severity);
        expect(SHIFTS).toContain(shift);
        expect(lootLevelOf(id, shift)).toBe(severity);
      }
    }
    expect(shiftTo("acts-1-to-3", "soft")).toBe(0);
    expect(shiftTo("maps-tier-1-to-5", "strict")).toBe(1);
    expect(shiftTo("maps-tier-1-to-5", "soft")).toBe(-2);
  });
});

describe("the card of the slider", () => {
  it("says « suggested » only when the slider wasn't moved", () => {
    for (const id of IDS) {
      for (const shift of SHIFTS) {
        expect(sliderOf(id, shift).changed).toBe(shift !== 0);
      }
    }
  });

  it("stands on the loot level of the file of the stage", () => {
    for (const id of IDS) {
      for (const shift of SHIFTS) {
        expect(sliderOf(id, shift).level).toBe(lootLevelOf(id, shift));
      }
    }
  });

  it("says « changed by you » at the suggestion of a stage an end of the scale holds", () => {
    // A player who softened their filter in the maps, back at the first acts: the slider
    // stands on Soft, the suggestion, and the other files are still moved.
    expect(sliderOf("acts-1-to-3", -3)).toEqual({
      level: "soft",
      changed: true,
      stopped: true,
    });
    expect(packOf(-3).map((file) => file.severity)).toEqual([
      "soft",
      "soft",
      "soft",
      "soft",
      "regular",
      "semi-strict",
    ]);
  });

  it("is stopped when the shift asks for more than the scale holds, and only then", () => {
    const stopped = IDS.flatMap((id) =>
      SHIFTS.filter((shift) => sliderOf(id, shift).stopped).map(
        (shift) => `${id} ${shift}`,
      ),
    );
    // A stage of rank r (0 to 5) shows a shift from -r to 6 - r: 7 of the 13, so 6 are stopped.
    expect(stopped).toHaveLength(36);
    IDS.forEach((id, index) => {
      for (const shift of SHIFTS) {
        expect(sliderOf(id, shift).stopped, `${id} ${shift}`).toBe(
          shift < -index || shift > 6 - index,
        );
      }
    });
    expect(sliderOf("acts-1-to-3", 6).stopped).toBe(false);
    expect(sliderOf("maps-tier-15-up", 1).stopped).toBe(false);
    expect(sliderOf("maps-tier-15-up", 2)).toEqual({
      level: "uber-plus-strict",
      changed: true,
      stopped: true,
    });
  });

  it("forgets what an end held back when the player moves it from there", () => {
    // At the first acts with three notches towards « Show more », one notch towards « Show
    // less » is Regular: one notch over the suggestion, for every file.
    expect(sliderOf("acts-1-to-3", -3).level).toBe("soft");
    expect(shiftTo("acts-1-to-3", "regular")).toBe(1);
    expect(packOf(1).map((file) => file.severity)[3]).toBe("very-strict");
  });
});

describe("a value forced past the types", () => {
  const forced = "acts-7-to-9" as StageId;

  it("is refused rather than read as the first stage", () => {
    expect(() => fileNameOf(forced)).toThrow(RangeError);
    expect(() => placeOf(forced)).toThrow(RangeError);
    expect(() => suggestedLootLevel(forced)).toThrow(RangeError);
    expect(() => lootLevelOf(forced, 0)).toThrow(RangeError);
    expect(() => shiftTo(forced, "soft")).toThrow(RangeError);
    expect(() => sliderOf(forced, 0)).toThrow(RangeError);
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
        severity: suggested,
        fileName,
      })),
    );
  });

  it("moves every file by one notch towards « Show less »", () => {
    expect(packOf(1).map((file) => file.severity)).toEqual([
      "regular",
      "semi-strict",
      "strict",
      "very-strict",
      "uber-strict",
      "uber-plus-strict",
    ]);
  });

  it("shares the softest level between the files it stops, towards « Show more »", () => {
    expect(packOf(-1).map((file) => file.severity)).toEqual([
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
      const ranks = packOf(shift).map((file) => rank(file.severity));
      expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
    }
  });

  it("only shares a level between two files at an end of the scale", () => {
    for (const shift of SHIFTS) {
      const levels = packOf(shift).map((file) => file.severity);
      const shared = levels.filter(
        (level, index) => levels.indexOf(level) !== index,
      );
      for (const level of shared) {
        expect(["soft", "uber-plus-strict"]).toContain(level);
      }
    }
  });
});
