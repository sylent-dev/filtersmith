// The seven severities, the files of the base they name, and the eight loot levels, moved by notches.
import { describe, expect, it } from "vitest";
import neversink from "./base/version.json";
import {
  baseFileOf,
  LOOT_LEVELS,
  notchesBetween,
  SEVERITIES,
  severityFor,
  shiftLevel,
  type LootLevel,
  type Severity,
} from "./severity";

/** The severities written a second time, from the softest: a word cut from the list shows. */
const EXPECTED: readonly Severity[] = [
  "soft",
  "regular",
  "semi-strict",
  "strict",
  "very-strict",
  "uber-strict",
  "uber-plus-strict",
];

const EXPECTED_LEVELS: readonly LootLevel[] = [...EXPECTED, "pinnacle-strict"];

describe("the loot levels", () => {
  it("are NeverSink's seven, then Filtersmith's own", () => {
    expect(LOOT_LEVELS).toEqual(EXPECTED_LEVELS);
  });

  it("start from the severity of their name, the last one from the strictest", () => {
    expect(EXPECTED_LEVELS.map(severityFor)).toEqual([
      ...EXPECTED,
      "uber-plus-strict",
    ]);
  });
});

describe("the severities", () => {
  it("are NeverSink's seven, from the softest to the strictest", () => {
    expect(SEVERITIES).toEqual(EXPECTED);
  });

  it("name the files of the base, in the order of version.json", () => {
    expect(EXPECTED.map(baseFileOf)).toEqual(Object.keys(neversink.files));
  });

  it("name the severity NeverSink gives each file", () => {
    const types = Object.values(neversink.files).map((name) =>
      /- \d-(.+)\.filter$/.exec(name)?.[1]?.toLowerCase(),
    );
    expect(types).toEqual(EXPECTED);
  });
});

describe("shiftLevel", () => {
  it("moves towards « Less loot » by a positive number of notches", () => {
    expect(shiftLevel("soft", 1)).toBe("regular");
    expect(shiftLevel("regular", 2)).toBe("strict");
    expect(shiftLevel("soft", 6)).toBe("uber-plus-strict");
    expect(shiftLevel("uber-plus-strict", 1)).toBe("pinnacle-strict");
  });

  it("moves towards « More loot » by a negative one", () => {
    expect(shiftLevel("strict", -1)).toBe("semi-strict");
    expect(shiftLevel("pinnacle-strict", -7)).toBe("soft");
  });

  it("leaves a level as it is for no notch", () => {
    for (const level of EXPECTED_LEVELS) {
      expect(shiftLevel(level, 0)).toBe(level);
    }
  });

  it("stops at the softest and at the strictest", () => {
    expect(shiftLevel("soft", -1)).toBe("soft");
    expect(shiftLevel("regular", -6)).toBe("soft");
    expect(shiftLevel("pinnacle-strict", 1)).toBe("pinnacle-strict");
    expect(shiftLevel("very-strict", 6)).toBe("pinnacle-strict");
    expect(shiftLevel("strict", 1000)).toBe("pinnacle-strict");
    expect(shiftLevel("strict", -1000)).toBe("soft");
  });

  it("refuses a move that isn't a whole number", () => {
    for (const notches of [0.5, -1.5, Number.NaN, Infinity, -Infinity]) {
      expect(() => shiftLevel("strict", notches)).toThrow(RangeError);
    }
  });
});

describe("a text that isn't a severity", () => {
  // The type refuses it: only a value forced past it gets to these functions.
  const forced = "extra-strict" as Severity;

  it("is refused rather than read as the softest severity or written in a file name", () => {
    expect(() => baseFileOf(forced)).toThrow(RangeError);
    // A loot level that is no file of NeverSink's: the message lists his seven.
    expect(() => baseFileOf("pinnacle-strict" as Severity)).toThrow(
      `pinnacle-strict is none of ${EXPECTED.join(", ")}.`,
    );
    expect(() => shiftLevel(forced, 0)).toThrow(RangeError);
    expect(() => notchesBetween(forced, "soft")).toThrow(RangeError);
    expect(() => notchesBetween("soft", forced)).toThrow(RangeError);
  });
});

describe("notchesBetween", () => {
  it("counts the notches from a level to another", () => {
    expect(notchesBetween("soft", "soft")).toBe(0);
    expect(notchesBetween("soft", "strict")).toBe(3);
    expect(notchesBetween("strict", "soft")).toBe(-3);
    expect(notchesBetween("soft", "pinnacle-strict")).toBe(7);
  });

  it("is the move shiftLevel makes, for every pair", () => {
    for (const from of EXPECTED_LEVELS) {
      for (const to of EXPECTED_LEVELS) {
        expect(shiftLevel(from, notchesBetween(from, to))).toBe(to);
      }
    }
  });
});
