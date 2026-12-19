// The checked writer: a tree that reads back as itself is given as its text, and each way a tree
// built by hand can break the rules of syntax.ts is refused. The writer alone is tested with the
// parser (parser.test.ts, base.test.ts).
import { describe, expect, it } from "vitest";
import { parseFilter } from "./parse";
import type { Entry, FilterFile } from "./syntax";
import { writeChecked, writeFilter } from "./write";

/** A file of `\n` lines, ended by one, from its entries. */
function fileOf(...entries: Entry[]): FilterFile {
  return { lineEnd: "\n", endsWithLineEnd: true, entries };
}

const comment = (text: string): Entry => ({ kind: "comment", text });
const empty: Entry = { kind: "empty", text: "" };

/** A block with one rule, as NeverSink writes it. */
function block(change: Partial<Extract<Entry, { kind: "block" }>> = {}): Entry {
  return {
    kind: "block",
    keyword: "Show",
    disabled: false,
    tail: " # $type->gold $tier->any",
    lines: [
      { kind: "action", indent: "\t", keyword: "SetFontSize", tail: " 40" },
    ],
    ...change,
  };
}

describe("writeChecked", () => {
  it("gives the text of a tree read from a file", () => {
    const text = [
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
      "\tSetFontSize 12",
      "Not a line of a filter",
    ].join("\r\n");
    expect(writeChecked(parseFilter(text))).toBe(text);
  });

  it("gives the text of a tree built by hand that follows the rules", () => {
    const file = fileOf(
      comment("# A header"),
      empty,
      block(),
      empty,
      block({ keyword: "Hide", disabled: true, tail: "" }),
    );
    expect(writeChecked(file)).toBe(
      "# A header\n\nShow # $type->gold $tier->any\n\tSetFontSize 40\n\n#Hide\n#\tSetFontSize 40\n",
    );
    expect(writeChecked(file)).toBe(writeFilter(file));
  });

  it("gives a comment that looks like a rule turned off, after a block turned on", () => {
    // The same comment after a block turned off is one of its rules, refused below.
    const file = fileOf(block(), comment("#\tSetFontSize 45"));
    expect(writeChecked(file)).toBe(
      "Show # $type->gold $tier->any\n\tSetFontSize 40\n#\tSetFontSize 45\n",
    );
  });

  it.each<[string, FilterFile, string]>([
    [
      "a value glued to its keyword",
      fileOf(
        block({
          lines: [
            {
              kind: "action",
              indent: "\t",
              keyword: "SetFontSize",
              tail: "40",
            },
          ],
        }),
      ),
      'entry 1 of 1, "Show # $type->gold $tier->any"',
    ],
    [
      "a line end in a comment, and the block it would add",
      fileOf(comment("# Theme: none\nShow"), empty, block()),
      // The line end shows in the error, as the game would never show it.
      'entry 1 of 3, "# Theme: none\\nShow"',
    ],
    [
      "a line end in the value of a rule",
      fileOf(
        block({
          lines: [
            {
              kind: "action",
              indent: "\t",
              keyword: "SetFontSize",
              tail: " 40\nHide",
            },
          ],
        }),
      ),
      "entry 1 of 1",
    ],
    [
      "a comment that reads as a block turned off",
      fileOf(comment("#Show the drops of the theme"), empty, block()),
      'entry 1 of 3, "#Show the drops of the theme"',
    ],
    [
      "a comment that reads as a section title",
      fileOf(comment("# [[0100]] Gold")),
      'entry 1 of 1, "# [[0100]] Gold"',
    ],
    [
      "a comment without its sign",
      fileOf(comment("A header")),
      'entry 1 of 1, "A header"',
    ],
    [
      "an empty line that holds a text",
      fileOf({ kind: "empty", text: "Show" }),
      'entry 1 of 1, "Show"',
    ],
    [
      "a rule that follows a block from outside it",
      fileOf(block(), { kind: "unknown", text: "\tSetFontSize 45" }),
      "entry 1 of 2",
    ],
    [
      "a comment that reads as a rule of the block turned off above it",
      fileOf(block({ disabled: true }), comment("#\tSetFontSize 45")),
      "entry 1 of 2",
    ],
    [
      "a rule of a block turned off that doesn't start with a tab",
      fileOf(
        block({
          disabled: true,
          lines: [
            {
              kind: "action",
              indent: "  ",
              keyword: "SetFontSize",
              tail: " 40",
            },
          ],
        }),
      ),
      "entry 1 of 1",
    ],
    [
      "a keyword of a block followed by its text with no space",
      fileOf(block({ tail: "all" })),
      'entry 1 of 1, "Showall"',
    ],
    [
      "a line end the text doesn't hold",
      { lineEnd: "\r\n", endsWithLineEnd: false, entries: [comment("# A")] },
      "its line ends",
    ],
    [
      "a file with no line",
      { lineEnd: "\n", endsWithLineEnd: false, entries: [] },
      "1 entries read for 0 written",
    ],
    [
      "a last empty line the text reads as the end of the line before",
      {
        lineEnd: "\n",
        endsWithLineEnd: false,
        entries: [comment("# A"), empty],
      },
      'entry 2 of 2, ""',
    ],
  ])("refuses %s", (_, file, where) => {
    expect(() => writeChecked(file)).toThrow(
      `This filter doesn't read back as it was built (${where}`,
    );
  });

  it("quotes the start of a long line only", () => {
    const file = fileOf(comment("A".repeat(500)));
    expect(() => writeChecked(file)).toThrow(`"${"A".repeat(120)}")`);
  });
});
