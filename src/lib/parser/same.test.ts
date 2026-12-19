// The comparison of two trees: what the generator trusts to refuse a file (generate.ts).
import { describe, expect, it } from "vitest";
import { parseFilter } from "./parse";
import { sameTree } from "./same";

const TEXT = [
  "# A filter",
  "# [[0100]] Gold",
  "",
  "Show # $type->gold $tier->any",
  '\tClass == "Stackable Currency"',
  "\tSetFontSize 40",
  "\tContinue",
  "",
  "#Hide # $type->rest $tier->any",
  "#\tSetFontSize 18",
  "",
].join("\n");

/** The tree as plain data that a test may change, whatever the types of syntax.ts allow. */
interface LooseFile {
  lineEnd: string;
  endsWithLineEnd: boolean;
  entries: object[];
}

interface LooseBlock {
  keyword: string;
  disabled: boolean;
  tail: string;
  lines: { indent: string; keyword: string; tail: string }[];
}

/** The tree of the text above, with one change made to a copy of it. */
function changed(change: (file: LooseFile) => void): LooseFile {
  const file: LooseFile = structuredClone(parseFilter(TEXT)) as LooseFile;
  change(file);
  return file;
}

/** The block at a place of the tree. */
function blockAt(file: LooseFile, index: number): LooseBlock {
  const entry = file.entries[index];
  if (!("lines" in entry)) throw new Error(`No block at ${index}`);
  return entry as LooseBlock;
}

describe("sameTree", () => {
  const tree = parseFilter(TEXT);

  it("holds for a tree and its copy", () => {
    expect(sameTree(tree, structuredClone(tree))).toBe(true);
    expect(sameTree(tree, parseFilter(TEXT))).toBe(true);
  });

  it("holds whatever the order of the fields", () => {
    expect(
      sameTree(
        { kind: "comment", text: "# A filter" },
        { text: "# A filter", kind: "comment" },
      ),
    ).toBe(true);
  });

  it.each<[string, (file: LooseFile) => void]>([
    ["the line end", (file) => (file.lineEnd = "\r\n")],
    ["the end of the last line", (file) => (file.endsWithLineEnd = false)],
    ["an entry less", (file) => file.entries.pop()],
    ["an entry more", (file) => file.entries.push({ kind: "empty", text: "" })],
    ["two entries swapped", (file) => file.entries.reverse()],
    [
      "the text of a comment",
      (file) => (file.entries[0] = { kind: "comment", text: "# A filter " }),
    ],
    [
      "the kind of a line",
      (file) => (file.entries[0] = { kind: "unknown", text: "# A filter" }),
    ],
    ["the keyword of a block", (file) => (blockAt(file, 3).keyword = "Hide")],
    ["a block turned off", (file) => (blockAt(file, 3).disabled = true)],
    ["the header of a block", (file) => (blockAt(file, 3).tail += " ")],
    ["a rule less", (file) => blockAt(file, 3).lines.pop()],
    ["two rules swapped", (file) => blockAt(file, 3).lines.reverse()],
    ["the value of a rule", (file) => (blockAt(file, 3).lines[1].tail = " 45")],
    [
      "the indentation of a rule",
      (file) => (blockAt(file, 3).lines[1].indent = "  "),
    ],
    [
      "the keyword of a rule",
      (file) => (blockAt(file, 3).lines[1].keyword = "SetTextColor"),
    ],
  ])("fails on %s", (_, change) => {
    expect(sameTree(tree, changed(change))).toBe(false);
    expect(sameTree(changed(change), tree)).toBe(false);
  });

  it("fails on a field that one of the two doesn't have", () => {
    const comment = { kind: "comment", text: "#" };
    expect(sameTree(comment, { ...comment, tail: "" })).toBe(false);
    expect(sameTree({ ...comment, tail: "" }, comment)).toBe(false);
    expect(sameTree(comment, { kind: "comment", tail: "#" })).toBe(false);
  });

  it("tells a field that holds nothing from a missing one", () => {
    expect(sameTree({ text: undefined }, {})).toBe(false);
    expect(sameTree({ text: undefined }, { tail: undefined })).toBe(false);
    expect(sameTree({ text: undefined }, { text: undefined })).toBe(true);
  });

  it("tells a list from an object, and nothing from an object", () => {
    expect(sameTree([], {})).toBe(false);
    expect(sameTree({}, [])).toBe(false);
    expect(sameTree(["a"], { 0: "a" })).toBe(false);
    expect(sameTree(null, {})).toBe(false);
    expect(sameTree({}, null)).toBe(false);
    expect(sameTree(null, null)).toBe(true);
    expect(sameTree("1", 1)).toBe(false);
  });
});
