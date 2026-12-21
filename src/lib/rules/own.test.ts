// The blocks Filtersmith adds, told from NeverSink's by their header.
import { describe, expect, it } from "vitest";
import { parseFilter } from "../parser/parse";
import { isOwnBlock, OWN_BLOCK, ownBlocksOf } from "./own";

describe("isOwnBlock", () => {
  it("tells a block Filtersmith added from one of NeverSink's", () => {
    const [shown, , hidden, , neversink, , comment] = parseFilter(
      [
        `Show${OWN_BLOCK}rare of the build (weapons)`,
        "\tRarity Rare",
        "",
        `Hide${OWN_BLOCK}gear the build doesn't use (weapons)`,
        "\tRarity Rare",
        "",
        "Show # $type->rr $tier->t5 !gear_weakrare1",
        "\tRarity Rare",
        "",
        "# Filtersmith: a note",
      ].join("\n"),
    ).entries;
    expect(isOwnBlock(shown)).toBe(true);
    expect(isOwnBlock(hidden)).toBe(true);
    expect(isOwnBlock(neversink)).toBe(false);
    expect(isOwnBlock(comment)).toBe(false);
  });

  it("writes the mark as a comment of the header", () => {
    expect(OWN_BLOCK).toBe(" # Filtersmith: ");
  });
});

describe("ownBlocksOf", () => {
  const SHOWN = [
    `Show${OWN_BLOCK}rare of the build (weapons)`,
    "\tRarity Rare",
  ];
  const HIDDEN = [
    `Hide${OWN_BLOCK}gear the build doesn't use (weapons)`,
    "\tRarity Rare",
  ];
  // What isn't a block Filtersmith added: NeverSink's own, turned on or off, and a comment.
  const NEVERSINK = [
    "Show # $type->rr $tier->t5 !gear_weakrare1",
    "",
    "Hide # $type->hidelayer $tier->final",
    "",
    "#Hide # Filtersmith: a block turned off isn't written by a rule",
    "",
    "# Hide # Filtersmith: a note",
  ];
  const read = (...blocks: readonly string[][]) =>
    ownBlocksOf(
      parseFilter(
        [...blocks, NEVERSINK].map((lines) => lines.join("\n")).join("\n\n"),
      ),
    );

  it("says whether Filtersmith's blocks show and hide", () => {
    expect(read()).toEqual({ show: false, hide: false });
    expect(read(SHOWN)).toEqual({ show: true, hide: false });
    expect(read(HIDDEN)).toEqual({ show: false, hide: true });
    expect(read(HIDDEN, SHOWN)).toEqual({ show: true, hide: true });
  });
});
