// The parser on NeverSink's base (src/lib/base/): each of the 7 files comes back byte for byte,
// and nothing in it is left not understood. Run again after every update of the base
// (`npm run update:neversink`): a keyword NeverSink starts using shows up here.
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
  const blocks = file.items.filter((item) => item.kind === "block");

  it("comes back byte for byte", () => {
    // Compared as bytes: a file that isn't valid UTF-8 would differ once decoded and encoded.
    expect(Buffer.from(writeFilter(file), "utf8").equals(bytes)).toBe(true);
  });

  it("has no line the parser doesn't understand", () => {
    // A line listed here has a keyword missing from syntax.ts (add it to the conditions or to
    // the actions, from the official reference), or a rule that no block owns.
    expect(file.items.filter((item) => item.kind === "unknown")).toEqual([]);
  });

  it("has a block for each header, and each rule in a block", () => {
    // Counted on the text, without the parser: a file read as comments alone would also come
    // back byte for byte.
    expect(blocks).toHaveLength(count(text, /^#?(Show|Hide)\b/));
    expect(blocks.filter((block) => block.disabled)).toHaveLength(
      count(text, /^#(Show|Hide)\b/),
    );
    expect(blocks.flatMap((block) => block.lines)).toHaveLength(
      count(text, /^#?\t/),
    );
  });

  it("ends its lines with a line feed", () => {
    expect(file).toMatchObject({ lineEnd: "\n", endsWithLineEnd: true });
  });
});
