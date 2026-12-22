// The blocks Filtersmith adds, told from NeverSink's by their header.
import { describe, expect, it } from "vitest";
import { parseFilter } from "../parser/parse";
import { SCROLLS } from "../profile/profile";
import {
  isOwnBlock,
  OWN_BLOCK,
  ownRulesOf,
  ownTail,
  SSF_RARES,
  SSF_SHARDS,
} from "./own";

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

describe("ownTail", () => {
  it("names the rule after the mark, then which of its blocks it is", () => {
    expect(ownTail("highlight", "weapons")).toBe(
      " # Filtersmith: rare of the build (weapons)",
    );
    expect(ownTail("hide", "armour-evasion")).toBe(
      " # Filtersmith: gear the build doesn't use (armour-evasion)",
    );
    expect(ownTail("scrolls", "discreet")).toBe(
      " # Filtersmith: Scrolls of Wisdom (discreet)",
    );
  });
});

describe("ownRulesOf", () => {
  const block = (keyword: string, tail: string) => [
    `${keyword}${tail}`,
    "\tRarity Rare",
  ];
  const HIGHLIGHT = block("Show", ownTail("highlight", "weapons"));
  const HIDE = block("Hide", ownTail("hide", "evasion"));
  // What isn't a block Filtersmith added: NeverSink's own, turned on or off, and a comment.
  const NEVERSINK = [
    "Show # $type->rr $tier->t5 !gear_weakrare1",
    "",
    "Hide # $type->hidelayer $tier->final",
    "",
    "#Hide # Filtersmith: gear the build doesn't use (weapons)",
    "",
    "#Show # Filtersmith: a block turned off isn't written by a rule",
    "",
    "# Hide # Filtersmith: a note",
  ];
  const read = (...blocks: readonly string[][]) =>
    ownRulesOf(
      parseFilter(
        [...blocks, NEVERSINK].map((lines) => lines.join("\n")).join("\n\n"),
      ),
    );
  const NONE = {
    highlight: false,
    hide: false,
    craft: false,
    ssfShards: false,
    ssfRares: false,
    scrolls: undefined,
    items: 0,
  };

  it("says which rules wrote blocks in the file", () => {
    expect(read()).toEqual(NONE);
    expect(read(HIGHLIGHT)).toEqual({ ...NONE, highlight: true });
    expect(read(HIDE)).toEqual({ ...NONE, hide: true });
    expect(read(HIDE, HIGHLIGHT)).toEqual({
      ...NONE,
      highlight: true,
      hide: true,
    });
  });

  it.each(SCROLLS)("reads the answer of the scrolls: %s", (answer) => {
    const keyword = answer === "hide" ? "Hide" : "Show";
    expect(read(block(keyword, ownTail("scrolls", answer)), HIDE)).toEqual({
      ...NONE,
      hide: true,
      scrolls: answer,
    });
  });

  it("reads the craft and the two rules of SSF apart", () => {
    const craft = block("Hide", ownTail("craft", "t1ideallevel"));
    const shards = block("Show", ownTail("ssf", SSF_SHARDS));
    const rares = block("Show", ownTail("ssf", `${SSF_RARES}weapons`));
    expect(read(craft)).toEqual({ ...NONE, craft: true });
    expect(read(shards)).toEqual({ ...NONE, ssfShards: true });
    expect(read(rares)).toEqual({ ...NONE, ssfRares: true });
    expect(read(rares, shards)).toEqual({
      ...NONE,
      ssfShards: true,
      ssfRares: true,
    });
  });

  it("counts the blocks of the player's items", () => {
    const rare = block("Show", ownTail("items", "rare Gothic Quarterstaff"));
    const orb = block("Show", ownTail("items", "Divine Orb"));
    expect(read(rare)).toEqual({ ...NONE, items: 1 });
    expect(read(rare, orb, HIDE)).toEqual({ ...NONE, hide: true, items: 2 });
  });

  it("refuses a block of Filtersmith's it can't name", () => {
    // The header would leave to NeverSink what such a block shows or hides.
    for (const tail of [
      `${OWN_BLOCK}a rule of later`,
      `${OWN_BLOCK}rare of the build`,
      `${OWN_BLOCK}rare of the build (weapons`,
      `${OWN_BLOCK}Scrolls of Wisdom (burn)`,
      `${OWN_BLOCK}scrolls of wisdom (hide)`,
      `${OWN_BLOCK}SSF (chaos orbs)`,
      `${OWN_BLOCK}SSF (rares of the build)`,
      `${OWN_BLOCK}your item ()`,
      `${OWN_BLOCK}your items (rare Gothic Quarterstaff)`,
    ])
      expect(() => read(block("Show", tail)), tail).toThrow(RangeError);
  });
});
