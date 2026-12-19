// The parser and the writer on short texts: what a block is, where it ends, what stays unknown,
// and the text given back as it was. The 7 files of the base have their own test (base.test.ts).
import { describe, expect, it } from "vitest";
import { parseFilter } from "./parse";
import {
  ACTION_KEYWORDS,
  BLOCK_KEYWORDS,
  CONDITION_KEYWORDS,
  type Block,
} from "./syntax";
import { writeFilter } from "./write";

/** The kinds of the items of a text, in order: the shape the parser saw. */
function kindsOf(text: string): string[] {
  return parseFilter(text).items.map((item) => item.kind);
}

describe("parseFilter", () => {
  it("reads a block: its header, then each rule with its keyword and what follows it", () => {
    const text = [
      "Show # %D7 $type->gold $tier->stack3 !gold_pilehuge",
      "\tStackSize >= 5000",
      '\tBaseType == "Gold"',
      "\tSetFontSize 40",
      "\tPlayEffect Orange Temp",
      "\tContinue",
      "",
    ].join("\n");

    expect(parseFilter(text).items).toEqual([
      {
        kind: "block",
        keyword: "Show",
        disabled: false,
        tail: " # %D7 $type->gold $tier->stack3 !gold_pilehuge",
        lines: [
          {
            kind: "condition",
            indent: "\t",
            keyword: "StackSize",
            tail: " >= 5000",
          },
          {
            kind: "condition",
            indent: "\t",
            keyword: "BaseType",
            tail: ' == "Gold"',
          },
          { kind: "action", indent: "\t", keyword: "SetFontSize", tail: " 40" },
          {
            kind: "action",
            indent: "\t",
            keyword: "PlayEffect",
            tail: " Orange Temp",
          },
          { kind: "continue", indent: "\t", keyword: "Continue", tail: "" },
        ],
      },
    ]);
  });

  it("reads a block turned off, each of its lines commented out", () => {
    const text = [
      "#Hide # $type->hidelayer $tier->normalmagicendgame",
      "#\tMirrored False",
      "#\tSetFontSize 30",
      "# A note that isn't a rule",
    ].join("\n");

    expect(parseFilter(text).items).toEqual([
      {
        kind: "block",
        keyword: "Hide",
        disabled: true,
        tail: " # $type->hidelayer $tier->normalmagicendgame",
        lines: [
          {
            kind: "condition",
            indent: "\t",
            keyword: "Mirrored",
            tail: " False",
          },
          { kind: "action", indent: "\t", keyword: "SetFontSize", tail: " 30" },
        ],
      },
      { kind: "comment", text: "# A note that isn't a rule" },
    ]);
  });

  it("ends a block at the first line that isn't one of its rules", () => {
    expect(kindsOf("Show\n\tSetFontSize 40\n\nHide")).toEqual([
      "block",
      "empty",
      "block",
    ]);
    expect(kindsOf("Show\n\tSetFontSize 40\n#=====\n")).toEqual([
      "block",
      "comment",
    ]);
    expect(kindsOf("Show\n\tSetFontSize 40\nHide\n\tSetFontSize 20")).toEqual([
      "block",
      "block",
    ]);
    expect(kindsOf("#Show\n#\tSetFontSize 40\nShow\n\tSetFontSize 40")).toEqual(
      ["block", "block"],
    );
    // A rule that isn't commented out doesn't belong to a block turned off.
    expect(kindsOf("#Show\n\tSetFontSize 40")).toEqual(["block", "unknown"]);
    expect(kindsOf("Minimal\n\tSetFontSize 40")).toEqual(["block"]);
  });

  it("keeps the header without a comment, and the rule without an indentation", () => {
    const [block] = parseFilter("Hide\nClass Bows").items as Block[];

    expect(block).toMatchObject({ keyword: "Hide", tail: "" });
    expect(block.lines).toEqual([
      { kind: "condition", indent: "", keyword: "Class", tail: " Bows" },
    ]);
  });

  it("keeps as unknown a keyword it doesn't know, and the rules no block owns", () => {
    // After the line not understood, the rest of the body belongs to no block any more.
    expect(parseFilter("Show\n\tFrobnicate 3\n\tSetFontSize 40").items).toEqual(
      [
        {
          kind: "block",
          keyword: "Show",
          disabled: false,
          tail: "",
          lines: [],
        },
        { kind: "unknown", text: "\tFrobnicate 3" },
        { kind: "unknown", text: "\tSetFontSize 40" },
      ],
    );
    expect(kindsOf("\tSetFontSize 40\nShow")).toEqual(["unknown", "block"]);
    expect(kindsOf('Import "more.filter"')).toEqual(["unknown"]);
  });

  it("reads a keyword whole, in its exact case", () => {
    // `Classic` isn't `Class`, `Showcase` isn't `Show`, `class` isn't `Class`.
    expect(kindsOf("Show\n\tClassic 1")).toEqual(["block", "unknown"]);
    expect(kindsOf("Show\n\tclass Bows")).toEqual(["block", "unknown"]);
    expect(kindsOf("Showcase")).toEqual(["unknown"]);
    expect(kindsOf("#Showcase of the drops")).toEqual(["comment"]);
  });

  it("tells the empty lines and the comments apart, white space kept", () => {
    expect(parseFilter(" \t\n  # indented\n#").items).toEqual([
      { kind: "empty", text: " \t" },
      { kind: "comment", text: "  # indented" },
      { kind: "comment", text: "#" },
    ]);
  });

  it("finds the line end of the file, and whether the last line has one", () => {
    expect(parseFilter("Show\n\tSetFontSize 40\n")).toMatchObject({
      lineEnd: "\n",
      endsWithLineEnd: true,
    });
    expect(parseFilter("Show\n\tSetFontSize 40")).toMatchObject({
      endsWithLineEnd: false,
    });

    const windows = parseFilter("Show # x\r\n\tSetFontSize 40\r\n");
    expect(windows).toMatchObject({ lineEnd: "\r\n", endsWithLineEnd: true });
    // No `\r` left in what follows a keyword.
    expect(windows.items).toEqual([
      {
        kind: "block",
        keyword: "Show",
        disabled: false,
        tail: " # x",
        lines: [
          { kind: "action", indent: "\t", keyword: "SetFontSize", tail: " 40" },
        ],
      },
    ]);
  });

  it("still sees each line of a file that mixes both line ends", () => {
    const mixed = parseFilter("Show\r\n\tSetFontSize 40\n\r\nHide\n");

    expect(mixed.lineEnd).toBe("\n");
    expect(mixed.items.map((item) => item.kind)).toEqual([
      "block",
      "empty",
      "block",
    ]);
  });
});

describe("writeFilter", () => {
  it("writes a block built by hand, turned on or off", () => {
    const block: Block = {
      kind: "block",
      keyword: "Show",
      disabled: false,
      tail: " # Filtersmith",
      lines: [
        {
          kind: "condition",
          indent: "\t",
          keyword: "Class",
          tail: ' == "Bows"',
        },
        { kind: "action", indent: "\t", keyword: "SetFontSize", tail: " 45" },
      ],
    };
    const file = { lineEnd: "\n", endsWithLineEnd: true } as const;

    expect(writeFilter({ ...file, items: [block] })).toBe(
      'Show # Filtersmith\n\tClass == "Bows"\n\tSetFontSize 45\n',
    );
    expect(
      writeFilter({ ...file, items: [{ ...block, disabled: true }] }),
    ).toBe('#Show # Filtersmith\n#\tClass == "Bows"\n#\tSetFontSize 45\n');
  });

  it("gives back the texts that have nothing usual", () => {
    const texts = [
      "",
      "\n",
      "\n\n",
      "\r\n",
      "no line end",
      "Show",
      "Show\n",
      "Show\r\n\tSetFontSize 40",
      "Show\r\n\tSetFontSize 40\n\r\nHide\n",
      "old mac\rShow\r\tSetFontSize 40\r",
      "\uFEFFShow # a byte order mark\n\tSetFontSize 40\n",
      "Show # trailing spaces  \n\tSetFontSize 40 \t\n",
      "Show#glued\n\tSetFontSize\t40 # a comment after the value\n",
      '\tBaseType == "Mjölner" "an unclosed quote\n',
      "# a line separator \u2028 in a comment\nShow \u2028\n\tContinue \u2029\n",
      "#Show\n#\n#\tContinue\n# Continue\n#Continue\n",
      "   Show\n",
    ];

    for (const text of texts) expect(writeFilter(parseFilter(text))).toBe(text);
  });

  it("gives back any text, whatever its pieces and their order", () => {
    const pieces = [
      ...BLOCK_KEYWORDS,
      "Continue",
      "Class",
      "SetFontSize",
      "PlayEffect",
      "Frobnicate",
      "#",
      "#",
      "\t",
      " ",
      "\n",
      "\n",
      "\n",
      "\r\n",
      "\r",
      '"',
      " == ",
      "45",
      "é",
      "\u2028",
      "$type->gold",
    ];
    // A small generator with a fixed seed (mulberry32): the same texts at every run.
    let seed = 20261219;
    const random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const changed: string[] = [];
    for (let run = 0; run < 3000; run++) {
      const length = 1 + Math.floor(random() * 40);
      let text = "";
      for (let i = 0; i < length; i++)
        text += pieces[Math.floor(random() * pieces.length)];
      if (writeFilter(parseFilter(text)) !== text) changed.push(text);
    }

    expect(changed).toEqual([]);
  });
});

describe("the keywords", () => {
  it("each have one meaning: a condition, an action, Continue or the start of a block", () => {
    const all = [
      ...CONDITION_KEYWORDS,
      ...ACTION_KEYWORDS,
      ...BLOCK_KEYWORDS,
      "Continue",
    ];

    expect(
      all.filter((keyword, index) => all.indexOf(keyword) !== index),
    ).toEqual([]);
  });
});
