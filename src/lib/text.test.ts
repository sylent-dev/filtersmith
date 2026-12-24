import { describe, expect, it } from "vitest";
import { fill, piecesOf } from "./text";

describe("fill", () => {
  it("replaces every name in braces", () => {
    expect(fill("{a} for {b}, {a}", { a: "One", b: "two" })).toBe(
      "One for two, One",
    );
    expect(fill("Plain", {})).toBe("Plain");
    expect(fill("a{b}c", { b: "" })).toBe("ac");
  });

  it("writes the value as it is", () => {
    expect(fill("to {level}", { level: "$& {level}" })).toBe("to $& {level}");
  });

  it("refuses a name it has no value for", () => {
    expect(() => fill("for {stage}", { level: "Soft" })).toThrow("{stage}");
  });
});

describe("piecesOf", () => {
  it("cuts the text at its names, and tells what replaced them", () => {
    expect(piecesOf("In {a}, then {b}", { a: "One", b: "two" })).toEqual([
      { text: "In ", replaced: false },
      { text: "One", replaced: true },
      { text: ", then ", replaced: false },
      { text: "two", replaced: true },
    ]);
    expect(piecesOf("Plain", {})).toEqual([{ text: "Plain", replaced: false }]);
  });
});
