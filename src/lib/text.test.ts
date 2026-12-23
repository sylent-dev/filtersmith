import { describe, expect, it } from "vitest";
import { fill } from "./text";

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
