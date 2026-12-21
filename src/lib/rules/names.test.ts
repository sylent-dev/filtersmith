// The names of a rule checked against the base: what is kept, what is left out and reported.
import { describe, expect, it } from "vitest";
import { listNames } from "../parser/names";
import { parseFilter } from "../parser/parse";
import { checkBaseTypes, checkClasses } from "./names";

const names = listNames(
  parseFilter(
    [
      "Show",
      '\tClass == "Bows" "Quivers"',
      '\tBaseType == "Wands"',
      "",
      "#Show",
      '#\tClass == "Spears"',
      "",
      "Show",
      '\tClass "Staves"',
    ].join("\n"),
  ),
);

describe("checkClasses", () => {
  it("keeps the classes the file names exactly, in the order of the rule", () => {
    expect(checkClasses(["Quivers", "Bows"], names)).toEqual({
      known: ["Quivers", "Bows"],
      leftOut: [],
    });
    // A block turned off names its classes too: the severities differ by them.
    expect(checkClasses(["Spears"], names).known).toEqual(["Spears"]);
  });

  it("leaves out and reports a class the file doesn't name exactly", () => {
    expect(
      checkClasses(["Bows", "Crossbows", "Quivers", "bows"], names),
    ).toEqual({
      known: ["Bows", "Quivers"],
      leftOut: [
        { keyword: "Class", name: "Crossbows" },
        { keyword: "Class", name: "bows" },
      ],
    });
  });

  it("doesn't take a base type, nor a text written without `==`, for a class", () => {
    expect(checkClasses(["Wands", "Staves"], names)).toEqual({
      known: [],
      leftOut: [
        { keyword: "Class", name: "Wands" },
        { keyword: "Class", name: "Staves" },
      ],
    });
  });

  it("has nothing to say of a rule with no name", () => {
    expect(checkClasses([], names)).toEqual({ known: [], leftOut: [] });
  });
});

describe("checkBaseTypes", () => {
  it("keeps the base types the file names exactly, and reports the others as base types", () => {
    expect(checkBaseTypes(["Wands", "Scroll of Wisdom"], names)).toEqual({
      known: ["Wands"],
      leftOut: [{ keyword: "BaseType", name: "Scroll of Wisdom" }],
    });
  });

  it("doesn't take a class for a base type", () => {
    expect(checkBaseTypes(["Bows"], names)).toEqual({
      known: [],
      leftOut: [{ keyword: "BaseType", name: "Bows" }],
    });
  });
});
