// The rule lines written by Filtersmith: each one reads back from its text as the same line, in
// a block turned on and in a block turned off.
import { describe, expect, it } from "vitest";
import { buildRule, withValues } from "./build";
import { parseFilter } from "./parse";
import { colourValues, fontSizeValues } from "./style";
import type { Block, FilterFile, RuleLine } from "./syntax";
import type { Value } from "./values";
import { writeFilter } from "./write";

const bare = (text: string): Value => ({ text, quoted: false });
const quoted = (text: string): Value => ({ text, quoted: true });

/** A file of one block that holds these lines. */
function fileOf(lines: readonly RuleLine[], disabled = false): FilterFile {
  const block: Block = {
    kind: "block",
    keyword: "Show",
    disabled,
    tail: " # $type->gold $tier->any",
    lines,
  };
  return { lineEnd: "\n", endsWithLineEnd: true, entries: [block] };
}

describe("buildRule", () => {
  it("writes a tab, the keyword, then a space before each value", () => {
    expect(buildRule("SetFontSize", fontSizeValues(45))).toEqual({
      kind: "action",
      indent: "\t",
      keyword: "SetFontSize",
      tail: " 45",
    });
  });

  it("builds a condition, an action and Continue, each of its kind", () => {
    expect(
      buildRule("Class", [bare("=="), quoted("Bows"), quoted("Quivers")]),
    ).toEqual({
      kind: "condition",
      indent: "\t",
      keyword: "Class",
      tail: ' == "Bows" "Quivers"',
    });
    expect(buildRule("PlayAlertSound", [bare("1"), bare("300")])).toEqual({
      kind: "action",
      indent: "\t",
      keyword: "PlayAlertSound",
      tail: " 1 300",
    });
    expect(buildRule("Continue", [])).toEqual({
      kind: "continue",
      indent: "\t",
      keyword: "Continue",
      tail: "",
    });
  });

  it.each([false, true])(
    "builds lines that read back from their text (block turned off: %s)",
    (disabled) => {
      const file = fileOf(
        [
          buildRule("Rarity", [bare("Rare")]),
          buildRule("BaseType", [bare("=="), quoted("Orb of Annulment")]),
          buildRule("SetFontSize", fontSizeValues(40)),
          buildRule(
            "SetTextColor",
            colourValues({ red: 240, green: 223, blue: 180, alpha: undefined }),
          ),
          buildRule("Continue", []),
        ],
        disabled,
      );
      const text = writeFilter(file);
      const hash = disabled ? "#" : "";
      expect(text).toBe(
        [
          `${hash}Show # $type->gold $tier->any`,
          `${hash}\tRarity Rare`,
          `${hash}\tBaseType == "Orb of Annulment"`,
          `${hash}\tSetFontSize 40`,
          `${hash}\tSetTextColor 240 223 180`,
          `${hash}\tContinue`,
          "",
        ].join("\n"),
      );
      expect(parseFilter(text)).toEqual(file);
    },
  );

  it("refuses a value that no line can hold", () => {
    expect(() => buildRule("SetFontSize", [bare("45\nHide")])).toThrow(
      RangeError,
    );
  });
});

describe("withValues", () => {
  it("keeps the keyword, the kind and the indentation of the line", () => {
    const [block] = parseFilter("Show\n  \tSetFontSize   42 # large\n").entries;
    const [line] = (block as Block).lines;
    expect(withValues(line, fontSizeValues(40))).toEqual({
      kind: "action",
      indent: "  \t",
      keyword: "SetFontSize",
      tail: " 40",
    });
    // The line it was given is left as it was.
    expect(line.tail).toBe("   42 # large");
  });
});
