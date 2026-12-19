// The parser and the writer on short texts: what a block is, where it ends, what stays unknown,
// and the text given back as it was. The 7 files of the base have their own test (base.test.ts).
import { describe, expect, it } from "vitest";
import { parseFilter } from "./parse";
import {
  ACTION_KEYWORDS,
  BLOCK_KEYWORDS,
  CONDITION_KEYWORDS,
  type Block,
  type SectionLine,
} from "./syntax";
import { writeFilter } from "./write";

/** The kinds of the entries of a text, in order: the shape the parser saw. */
function kindsOf(text: string): string[] {
  return parseFilter(text).entries.map((entry) => entry.kind);
}

/** A small generator with a fixed seed (mulberry32): the same texts at every run. */
function randomFrom(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("parseFilter", () => {
  it("reads a block: its header, then each rule with its keyword and what follows it", () => {
    // A block of the base (3-strict.filter, section 0500), as NeverSink writes it.
    const text = [
      "Show # $type->decorators->rareeg $tier->basicraredecorator !utility_basicraredecorator",
      "\tRarity Rare",
      "\tAreaLevel >= 65",
      "\tSetBorderColor 0 0 0 255",
      "\tContinue",
      "",
    ].join("\n");

    expect(parseFilter(text).entries).toEqual([
      {
        kind: "block",
        keyword: "Show",
        disabled: false,
        tail: " # $type->decorators->rareeg $tier->basicraredecorator !utility_basicraredecorator",
        lines: [
          { kind: "condition", indent: "\t", keyword: "Rarity", tail: " Rare" },
          {
            kind: "condition",
            indent: "\t",
            keyword: "AreaLevel",
            tail: " >= 65",
          },
          {
            kind: "action",
            indent: "\t",
            keyword: "SetBorderColor",
            tail: " 0 0 0 255",
          },
          { kind: "continue", indent: "\t", keyword: "Continue", tail: "" },
        ],
      },
    ]);
  });

  it("reads a block turned off, each of its lines commented out", () => {
    // A block of the base (3-strict.filter, section 0301), turned off in that severity.
    const text = [
      "#Show # %D2 $type->chancing $tier->chanceany !itemproperty_bchancing",
      "#\tMirrored False",
      '#\tBaseType == "Silver Charm"',
      "#\tSetFontSize 40",
      "#\tPlayEffect Green Temp",
      "",
    ].join("\n");

    expect(parseFilter(text).entries).toEqual([
      {
        kind: "block",
        keyword: "Show",
        disabled: true,
        tail: " # %D2 $type->chancing $tier->chanceany !itemproperty_bchancing",
        // The rules are held without their `#`.
        lines: [
          {
            kind: "condition",
            indent: "\t",
            keyword: "Mirrored",
            tail: " False",
          },
          {
            kind: "condition",
            indent: "\t",
            keyword: "BaseType",
            tail: ' == "Silver Charm"',
          },
          { kind: "action", indent: "\t", keyword: "SetFontSize", tail: " 40" },
          {
            kind: "action",
            indent: "\t",
            keyword: "PlayEffect",
            tail: " Green Temp",
          },
        ],
      },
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
    expect(kindsOf("Show\n\tSetFontSize 40\n# [[0100]] Gold")).toEqual([
      "block",
      "section",
    ]);
    expect(kindsOf("Show\n\tSetFontSize 40\nHide\n\tSetFontSize 20")).toEqual([
      "block",
      "block",
    ]);
    expect(kindsOf("#Show\n#\tSetFontSize 40\nShow\n\tSetFontSize 40")).toEqual(
      ["block", "block"],
    );
    expect(kindsOf("Minimal\n\tSetFontSize 40")).toEqual(["block"]);
  });

  it("takes for a rule of a block turned off only `#`, a tab, then the rule", () => {
    const rulesAfter = (line: string) =>
      (parseFilter(`#Show\n${line}`).entries[0] as Block).lines;

    expect(rulesAfter("#\tSetFontSize 12")).toHaveLength(1);
    expect(rulesAfter("#\t  SetFontSize 12")).toEqual([
      { kind: "action", indent: "\t  ", keyword: "SetFontSize", tail: " 12" },
    ]);
    // Comments that start with a keyword, and rules written another way: not rules.
    expect(rulesAfter("# Class of the weapons below")).toEqual([]);
    expect(rulesAfter("#Continue reading")).toEqual([]);
    expect(rulesAfter("#SetFontSize 12")).toEqual([]);
    expect(rulesAfter("# \tSetFontSize 12")).toEqual([]);
    expect(kindsOf("#Show\n# Class of the weapons below")).toEqual([
      "block",
      "comment",
    ]);
    // A rule that isn't commented out doesn't belong to a block turned off, nor the reverse.
    expect(kindsOf("#Show\n\tSetFontSize 40")).toEqual(["block", "unknown"]);
    expect(kindsOf("Show\n#\tSetFontSize 40")).toEqual(["block", "comment"]);
  });

  it("takes any line that starts with `#Show` or `#Hide` for a block turned off", () => {
    // Even a comment, and with no rule after it: the test of the base refuses an empty block.
    expect(parseFilter("#Show the drops of value only").entries).toEqual([
      {
        kind: "block",
        keyword: "Show",
        disabled: true,
        tail: " the drops of value only",
        lines: [],
      },
    ]);
  });

  it("keeps the header without a comment, and the rule without an indentation", () => {
    const [block] = parseFilter("Hide\nClass Bows").entries as Block[];

    expect(block).toMatchObject({ keyword: "Hide", tail: "" });
    expect(block.lines).toEqual([
      { kind: "condition", indent: "", keyword: "Class", tail: " Bows" },
    ]);
  });

  it("keeps as unknown a keyword it doesn't know, and the rules no block owns", () => {
    // After the line not understood, the rest of the body belongs to no block any more.
    expect(
      parseFilter("Show\n\tFrobnicate 3\n\tSetFontSize 40").entries,
    ).toEqual([
      { kind: "block", keyword: "Show", disabled: false, tail: "", lines: [] },
      { kind: "unknown", text: "\tFrobnicate 3" },
      { kind: "unknown", text: "\tSetFontSize 40" },
    ]);
    expect(kindsOf("\tSetFontSize 40\nShow")).toEqual(["unknown", "block"]);
    expect(kindsOf('Import "more.filter"')).toEqual(["unknown"]);
  });

  it("reads a keyword whole, in its exact case", () => {
    expect(kindsOf("Show\n\tClassic 1")).toEqual(["block", "unknown"]);
    expect(kindsOf("Show\n\tclass Bows")).toEqual(["block", "unknown"]);
    expect(kindsOf("Showcase")).toEqual(["unknown"]);
    expect(kindsOf("#Showcase of the drops")).toEqual(["comment"]);
    expect(kindsOf("show\nSHOW\n#hide")).toEqual([
      "unknown",
      "unknown",
      "comment",
    ]);
  });

  it("ends a keyword at a space, a tab, a comment or the end of the line only", () => {
    expect(kindsOf("Show\nShow \nShow\t\nShow#x\n#Hide#x")).toEqual([
      "block",
      "block",
      "block",
      "block",
      "block",
    ]);
    expect(kindsOf("Showé\nShow-1\nShow.x\nShow_x\nShow1\nShow\u2028")).toEqual(
      ["unknown", "unknown", "unknown", "unknown", "unknown", "unknown"],
    );
    expect(kindsOf("Show\n\tContinue-x")).toEqual(["block", "unknown"]);
    expect(kindsOf("Show\n\tSetFontSize40")).toEqual(["block", "unknown"]);
    expect(kindsOf("Show\n\tSetFontSize#40")).toEqual(["block"]);
  });

  it("reads the title of a section and of a sub-section", () => {
    // The table of contents and the titles above the blocks are written the same way.
    const text = [
      "# [[0300]] Exceptional Items",
      "#   [0301] Crafting and Chancing Bases",
      "#[[0400]]",
    ].join("\n");

    expect(parseFilter(text).entries).toEqual([
      {
        kind: "section",
        indent: " ",
        level: 1,
        id: "0300",
        tail: " Exceptional Items",
      },
      {
        kind: "section",
        indent: "   ",
        level: 2,
        id: "0301",
        tail: " Crafting and Chancing Bases",
      },
      { kind: "section", indent: "", level: 1, id: "0400", tail: "" },
    ]);
  });

  it("takes for a section only four digits in brackets, at the start of a comment", () => {
    const comments = [
      "# [WELCOME] TABLE OF CONTENTS + QUICKJUMP TABLE",
      "# [[030]] three digits",
      "# [[03000]] five digits",
      "# [[0300] one bracket missing",
      "# [0300]] one bracket too many",
      "# [[0300]]glued",
      "# see [[0300]]",
      "  # [[0300]] indented",
      '# !! Waypoint c0.start : "Start - Override ALL rules" : "Gold"',
    ];

    expect(kindsOf(comments.join("\n"))).toEqual(comments.map(() => "comment"));
  });

  it("tells the empty lines and the comments apart, white space kept", () => {
    expect(parseFilter(" \t\n  # indented\n#").entries).toEqual([
      { kind: "empty", text: " \t" },
      { kind: "comment", text: "  # indented" },
      { kind: "comment", text: "#" },
    ]);
    // Only spaces and tabs make an empty line: not a no-break space, a form feed, a separator.
    expect(kindsOf("\u00A0\n\f\n\u2028")).toEqual([
      "unknown",
      "unknown",
      "unknown",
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
    expect(windows.entries).toEqual([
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
    const mixed = parseFilter(
      "Show\r\n\tSetFontSize 40\r\n\tContinue\n\r\n# [[0100]] Gold\r\nHide\n",
    );

    // The lines are cut at `\n`: each `\r` stays at the end of its line.
    expect(mixed.lineEnd).toBe("\n");
    expect(mixed.entries).toEqual([
      {
        kind: "block",
        keyword: "Show",
        disabled: false,
        tail: "\r",
        lines: [
          {
            kind: "action",
            indent: "\t",
            keyword: "SetFontSize",
            tail: " 40\r",
          },
          { kind: "continue", indent: "\t", keyword: "Continue", tail: "" },
        ],
      },
      { kind: "empty", text: "\r" },
      { kind: "section", indent: " ", level: 1, id: "0100", tail: " Gold\r" },
      { kind: "block", keyword: "Hide", disabled: false, tail: "", lines: [] },
    ]);
  });

  it("reads a line that holds a Unicode line separator as one line", () => {
    expect(
      parseFilter(
        "Show # a\u2028b\n\tSetFontSize 40 \u2029\n# [[0100]] a\u2028b",
      ).entries,
    ).toEqual([
      {
        kind: "block",
        keyword: "Show",
        disabled: false,
        tail: " # a\u2028b",
        lines: [
          {
            kind: "action",
            indent: "\t",
            keyword: "SetFontSize",
            tail: " 40 \u2029",
          },
        ],
      },
      { kind: "section", indent: " ", level: 1, id: "0100", tail: " a\u2028b" },
    ]);
  });
});

describe("writeFilter", () => {
  const file = { lineEnd: "\n", endsWithLineEnd: true } as const;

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

    expect(writeFilter({ ...file, entries: [block] })).toBe(
      'Show # Filtersmith\n\tClass == "Bows"\n\tSetFontSize 45\n',
    );
    expect(
      writeFilter({ ...file, entries: [{ ...block, disabled: true }] }),
    ).toBe('#Show # Filtersmith\n#\tClass == "Bows"\n#\tSetFontSize 45\n');
  });

  it("writes a section and a sub-section built by hand", () => {
    const section: SectionLine = {
      kind: "section",
      indent: " ",
      level: 1,
      id: "0100",
      tail: " Gold",
    };
    const entries = [section, { ...section, indent: "   ", level: 2 } as const];

    expect(writeFilter({ ...file, entries })).toBe(
      "# [[0100]] Gold\n#   [0100] Gold\n",
    );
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
      "# [[0100]] Gold \n#\t[0101]\tSub\r\n#[[0100]]\n# [[0100]]x\n# [0100]]\n",
    ];

    for (const text of texts) expect(writeFilter(parseFilter(text))).toBe(text);
  });

  it("gives back any text made of whole lines, blocks turned on and off included", () => {
    const lines = [
      "Show # $type->gold $tier->stack3 !gold_pilehuge",
      "#Show # %D9 $type->chancing $tier->chances !apex_stier",
      "Hide",
      "#Hide",
      "Minimal",
      "\tSetFontSize 40",
      "#\tSetFontSize 40",
      '\tClass == "Bows" "Quivers"',
      '#\tClass == "Bows" "Quivers"',
      "\tContinue",
      "#\tContinue",
      "\tFrobnicate 1",
      "#\tFrobnicate 1",
      "",
      " \t",
      "#",
      "# a comment",
      "# Class of the weapons below",
      "#Continue",
      "#=====",
      "# [[0100]] Gold",
      "#   [0101] Sub-section",
      "   Show",
    ];
    const lineEnds = ["\n", "\r\n"];
    const random = randomFrom(20261219);
    const pick = <T>(values: readonly T[]) =>
      values[Math.floor(random() * values.length)];

    const changed: string[] = [];
    let rulesTurnedOff = 0;
    for (let run = 0; run < 3000; run++) {
      // One line end for the whole text, or one drawn for each line.
      const lineEnd = pick([...lineEnds, undefined]);
      const length = 1 + Math.floor(random() * 30);
      let text = "";
      for (let i = 0; i < length; i++) {
        const last = i === length - 1 && random() < 0.5;
        text += pick(lines) + (last ? "" : (lineEnd ?? pick(lineEnds)));
      }
      const tree = parseFilter(text);
      if (writeFilter(tree) !== text) changed.push(text);
      for (const entry of tree.entries)
        if (entry.kind === "block" && entry.disabled)
          rulesTurnedOff += entry.lines.length;
    }

    expect(changed).toEqual([]);
    // The texts do reach the one character the writer adds: the `#` of a rule turned off.
    expect(rulesTurnedOff).toBeGreaterThan(300);
  });

  it("gives back any text made of small pieces in any order", () => {
    const pieces = [
      ...BLOCK_KEYWORDS,
      "Continue",
      "Class",
      "SetFontSize",
      "Frobnicate",
      "#",
      "#",
      "\t",
      " ",
      "\n",
      "\n",
      "\r\n",
      "\r",
      '"',
      " == ",
      "45",
      "[[0100]]",
      "[0101]",
      "é",
      "\u2028",
      "\u00A0",
      "\uFEFF",
    ];
    const random = randomFrom(19122026);

    const changed: string[] = [];
    for (let run = 0; run < 1000; run++) {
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
