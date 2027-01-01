// The blocks Filtersmith adds, told from NeverSink's by their header.
import { describe, expect, it } from "vitest";
import { parseFilter } from "../parser/parse";
import {
  CURRENCIES,
  CURRENCY_BASES,
  CURRENCY_LEVELS,
} from "../profile/currencies";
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
    expect(ownTail("scroll-of-wisdom", "discreet")).toBe(
      " # Filtersmith: Scroll of Wisdom (discreet)",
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
    pinnacle: false,
    bestTier: false,
    verisium: false,
    currencies: {},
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

  it.each(CURRENCY_LEVELS)("reads each currency at its level: %s", (level) => {
    const keyword = level === "hidden" ? "Hide" : "Show";
    for (const one of CURRENCIES)
      expect(read(block(keyword, ownTail(one, level)), HIDE), one).toEqual({
        ...NONE,
        hide: true,
        currencies: { [one]: level },
      });
  });

  it("reads the six together, each at its own", () => {
    const levels = CURRENCIES.map(
      (one, index) => [one, CURRENCY_LEVELS[index % 4]!] as const,
    );
    const blocks = levels.map(([one, level]) =>
      block("Show", ` # Filtersmith: ${CURRENCY_BASES[one]} (${level})`),
    );
    expect(read(...blocks)).toEqual({
      ...NONE,
      currencies: Object.fromEntries(levels),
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

  it("reads the two rules of Pinnacle Strict apart", () => {
    const hidden = block("Hide", ownTail("pinnacle", "jewellery under tier 3"));
    const best = block("Show", ownTail("bestTier", "weapons"));
    expect(read(hidden)).toEqual({ ...NONE, pinnacle: true });
    expect(read(best)).toEqual({ ...NONE, bestTier: true });
  });

  it("reads the block of Verisium", () => {
    const small = block("Show", ownTail("verisium", "small stacks"));
    expect(read(small, HIDE)).toEqual({ ...NONE, hide: true, verisium: true });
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
      `${OWN_BLOCK}Scroll of Wisdom (burn)`,
      `${OWN_BLOCK}scroll of wisdom (hidden)`,
      `${OWN_BLOCK}Chaos Orb (hidden)`,
      `${OWN_BLOCK}SSF (chaos orbs)`,
      `${OWN_BLOCK}SSF (rares of the build)`,
      `${OWN_BLOCK}your item ()`,
      `${OWN_BLOCK}your items (rare Gothic Quarterstaff)`,
    ])
      expect(() => read(block("Show", tail)), tail).toThrow(RangeError);
  });
});
