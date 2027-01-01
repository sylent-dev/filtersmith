import { describe, expect, it } from "vitest";
import { parseFilter } from "../parser/parse";
import { compareBlocks, type BlockChange } from "./compare-blocks";

const block = (name: string, ...lines: string[]): string =>
  [`Show # %D5 $type->${name} $tier->a`, ...lines.map((l) => `\t${l}`)].join(
    "\n",
  );
const off = (text: string): string => text.replace(/^/gm, "#");
const compare = (former: string[], latter: string[]): BlockChange[] =>
  compareBlocks(
    parseFilter(former.join("\n\n") + "\n"),
    parseFilter(latter.join("\n\n") + "\n"),
  );
const [A, B, C, D] = ["gold", "keys", "runes", "gems"].map((name) =>
  block(name, "SetFontSize 40"),
);

describe("compareBlocks", () => {
  it("says nothing of two files that are the same", () => {
    expect(compare([A, B, off(C)], [A, B, off(C)])).toEqual([]);
  });

  it("gives the blocks gone and new, with their state and their place", () => {
    expect(compare([A, B, C], [A, C, off(D)])).toEqual([
      { kind: "gone", block: "keys a", detail: "Show, after gold a" },
      { kind: "new", block: "gems a", detail: "off (Show), after runes a" },
    ]);
  });

  it("gives the one block that moved, not those it went past", () => {
    expect(compare([A, B, C, D], [B, C, D, A])).toEqual([
      { kind: "moved", block: "gold a", detail: "first → after gems a" },
    ]);
    expect(compare([A, B, C, D], [D, A, B, C])).toEqual([
      { kind: "moved", block: "gems a", detail: "after runes a → first" },
    ]);
  });

  it("gives the blocks turned on, turned off and turned to Hide", () => {
    expect(
      compare([A, off(B), C], [off(A), B, C.replace("Show", "Hide")]).map(
        ({ kind, block: name, detail }) => [kind, name, detail],
      ),
    ).toEqual([
      ["state", "gold a", "Show → off (Show)"],
      ["state", "keys a", "off (Show) → Show"],
      ["state", "runes a", "Show → Hide"],
    ]);
  });

  it("gives the names a line gains and loses, not their order", () => {
    const named = (names: string) => block("keys", `BaseType == ${names}`);
    expect(
      compare([named('"One" "Two" "Three"')], [named('"Three" "Four" "One"')]),
    ).toEqual([
      { kind: "line", block: "keys a", detail: "BaseType: + Four; − Two" },
    ]);
    expect(compare([named('"One" "Two"')], [named('"Two" "One"')])).toEqual([]);
  });

  it("gives a name read otherwise, exactly or as a part of a name", () => {
    expect(
      compare(
        [block("keys", 'BaseType "Key"')],
        [block("keys", 'BaseType == "Key"')],
      ),
    ).toEqual([
      { kind: "line", block: "keys a", detail: 'BaseType: "Key" → == "Key"' },
    ]);
  });

  it("gives the other lines changed, gained and lost, two of a keyword together", () => {
    expect(
      compare(
        [block("keys", "AreaLevel >= 65", "AreaLevel <= 75", "SetFontSize 45")],
        [block("keys", "AreaLevel >= 65", "AreaLevel <= 80", "Continue")],
      ).map(({ detail }) => detail),
    ).toEqual([
      "AreaLevel: >= 65 and <= 75 → >= 65 and <= 80",
      "SetFontSize: 45 → none",
      "Continue: none → written",
    ]);
  });

  it("gives a header whose style changed, which draws the block in another row", () => {
    const styled = (style: string) => `Show # $type->keys $tier->a !${style}`;
    expect(compare([styled("one")], [styled("two")])).toEqual([
      {
        kind: "line",
        block: "keys a",
        detail:
          "header: # $type->keys $tier->a !one → # $type->keys $tier->a !two",
      },
    ]);
  });

  it("tells two blocks of the same markers by their order", () => {
    const sized = (size: number) => block("gold", `SetFontSize ${size}`);
    expect(compare([sized(40), sized(41)], [sized(40), sized(42)])).toEqual([
      { kind: "line", block: "gold a (2)", detail: "SetFontSize: 41 → 42" },
    ]);
  });
});
