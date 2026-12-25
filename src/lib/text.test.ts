import { describe, expect, it } from "vitest";
import { fill, linksIn, piecesOf } from "./text";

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
    expect(() => fill("for {toString}", {})).toThrow("{toString}");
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

describe("linksIn", () => {
  it("cuts the text at its links, with their address", () => {
    expect(
      linksIn("Read [this](https://a.b/c), or [that](https://d.e)."),
    ).toEqual([
      { text: "Read " },
      { text: "this", href: "https://a.b/c" },
      { text: ", or " },
      { text: "that", href: "https://d.e" },
      { text: "." },
    ]);
    expect(linksIn("[Alone](https://a.b)")).toEqual([
      { text: "Alone", href: "https://a.b" },
    ]);
  });

  it("leaves a text without a link as it is", () => {
    expect(linksIn("GitHub, Inc. (GitHub Pages) [1]")).toEqual([
      { text: "GitHub, Inc. (GitHub Pages) [1]" },
    ]);
  });
});
