// The seven severities: the files of the base they name, and a severity moved by notches.
import { describe, expect, it } from "vitest";
import neversink from "../base/version.json";
import {
  baseFileOf,
  MAX_SHIFT,
  notchesBetween,
  SEVERITIES,
  shiftSeverity,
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

describe("the severities", () => {
  it("are NeverSink's seven, from the softest to the strictest", () => {
    expect(SEVERITIES).toEqual(EXPECTED);
    expect(MAX_SHIFT).toBe(6);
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

describe("shiftSeverity", () => {
  it("moves towards « Show less » by a positive number of notches", () => {
    expect(shiftSeverity("soft", 1)).toBe("regular");
    expect(shiftSeverity("regular", 2)).toBe("strict");
    expect(shiftSeverity("soft", 6)).toBe("uber-plus-strict");
  });

  it("moves towards « Show more » by a negative one", () => {
    expect(shiftSeverity("strict", -1)).toBe("semi-strict");
    expect(shiftSeverity("uber-plus-strict", -6)).toBe("soft");
  });

  it("leaves a severity as it is for no notch", () => {
    for (const severity of EXPECTED) {
      expect(shiftSeverity(severity, 0)).toBe(severity);
    }
  });

  it("stops at the softest and at the strictest", () => {
    expect(shiftSeverity("soft", -1)).toBe("soft");
    expect(shiftSeverity("regular", -6)).toBe("soft");
    expect(shiftSeverity("uber-plus-strict", 1)).toBe("uber-plus-strict");
    expect(shiftSeverity("very-strict", 6)).toBe("uber-plus-strict");
    expect(shiftSeverity("strict", 1000)).toBe("uber-plus-strict");
    expect(shiftSeverity("strict", -1000)).toBe("soft");
  });

  it("refuses a move that isn't a whole number", () => {
    for (const notches of [0.5, -1.5, Number.NaN, Infinity, -Infinity]) {
      expect(() => shiftSeverity("strict", notches)).toThrow(RangeError);
    }
  });
});

describe("a text that isn't a severity", () => {
  // The type refuses it: only a value forced past it gets to these functions.
  const forced = "extra-strict" as Severity;

  it("is refused rather than read as the softest severity or written in a file name", () => {
    expect(() => baseFileOf(forced)).toThrow(RangeError);
    expect(() => shiftSeverity(forced, 0)).toThrow(RangeError);
    expect(() => notchesBetween(forced, "soft")).toThrow(RangeError);
    expect(() => notchesBetween("soft", forced)).toThrow(RangeError);
  });
});

describe("notchesBetween", () => {
  it("counts the notches from a severity to another", () => {
    expect(notchesBetween("soft", "soft")).toBe(0);
    expect(notchesBetween("soft", "strict")).toBe(3);
    expect(notchesBetween("strict", "soft")).toBe(-3);
    expect(notchesBetween("soft", "uber-plus-strict")).toBe(6);
  });

  it("is the move shiftSeverity makes, for every pair", () => {
    for (const from of EXPECTED) {
      for (const to of EXPECTED) {
        expect(shiftSeverity(from, notchesBetween(from, to))).toBe(to);
      }
    }
  });
});
