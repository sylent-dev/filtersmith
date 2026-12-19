// The parser on NeverSink's base (src/lib/base/): each of the 7 files comes back byte for byte,
// nothing in it is left not understood, and its tree has the shape NeverSink writes. Run again
// after every update of the base (`npm run update:neversink`): a keyword NeverSink starts using,
// or a block written another way, shows up here.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { parseFilter } from "./parse";
import { writeFilter } from "./write";

const files = Object.keys(version.files);

/** The lines of a text that match a pattern: the count the parser must agree with. */
function count(text: string, pattern: RegExp): number {
  return text.split("\n").filter((line) => pattern.test(line)).length;
}

it("covers the 7 severities", () => {
  expect(files).toHaveLength(7);
});

describe.each(files)("%s", (name) => {
  const bytes = readFileSync(new URL(`../base/${name}`, import.meta.url));
  const text = bytes.toString("utf8");
  const file = parseFilter(text);
  const blocks = file.entries.filter((entry) => entry.kind === "block");
  const rules = blocks.flatMap((block) => block.lines);

  it("comes back byte for byte", () => {
    // Compared as bytes: a file that isn't valid UTF-8 would differ once decoded and encoded.
    expect(Buffer.from(writeFilter(file), "utf8").equals(bytes)).toBe(true);
  });

  it("has no line the parser doesn't understand", () => {
    // A line listed here has a keyword missing from syntax.ts (add it to the conditions or to
    // the actions, from the official reference), or a rule that no block owns.
    expect(file.entries.filter((entry) => entry.kind === "unknown")).toEqual(
      [],
    );
  });

  it("has a block for each header, each rule in a block, and each section title", () => {
    // Counted on the text, without the parser: a file read as comments alone would also come
    // back byte for byte.
    expect(blocks).toHaveLength(count(text, /^#?(Show|Hide)\b/));
    expect(blocks.filter((block) => block.disabled)).toHaveLength(
      count(text, /^#(Show|Hide)\b/),
    );
    expect(rules).toHaveLength(count(text, /^#?\t/));
    expect(
      file.entries.filter((entry) => entry.kind === "section"),
    ).toHaveLength(count(text, /^#\s*\[+\d+\]+/));
  });

  it("has blocks of the shape NeverSink writes", () => {
    // Equal counts don't prove that each line is in its place: two mistakes may cancel out. A
    // comment read as a block or as a rule, or a rule left out of its block, breaks one of
    // these, and the line shows in the failure.
    expect(blocks.filter((block) => block.lines.length === 0)).toEqual([]);
    expect(rules.filter((rule) => rule.indent !== "\t")).toEqual([]);
    // specs.md, Structure of a block: a block ends with an empty line.
    const afterBlocks = file.entries.filter(
      (_, index) => file.entries[index - 1]?.kind === "block",
    );
    expect(afterBlocks.filter((entry) => entry.kind !== "empty")).toEqual([]);
  });

  it("ends its lines with a line feed, with no carriage return anywhere", () => {
    expect(file).toMatchObject({ lineEnd: "\n", endsWithLineEnd: true });
    expect(text).not.toContain("\r");
  });
});
