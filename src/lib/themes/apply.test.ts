// A theme applied to a filter: on short texts, what it writes on a block and what it leaves; then
// on NeverSink's base, each theme on each of the 7 severities: only the style actions change, the
// themed tree reads back from its text, and every block that shows an item has its whole look
// (specs.md, What the theme writes; Tests).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { readMarkers } from "../parser/markers";
import { parseFilter } from "../parser/parse";
import {
  isStyleKeyword,
  readColour,
  readFontSize,
  readMinimapIcon,
  readPlayEffect,
  type Colour,
} from "../parser/style";
import type { Block, Entry, FilterFile, RuleLine } from "../parser/syntax";
import { writeFilter } from "../parser/write";
import { applyTheme } from "./apply";
import { darkFantasy } from "./dark-fantasy";
import { grimoire } from "./grimoire";
import { inkAndVellum } from "./ink-and-vellum";
import { lookOf, NEVERSINK } from "./rows";
import { colourOf, themedFontSize, type Hex, type Theme } from "./theme";
import { THEMES } from "./themes";

/** A filter text from its lines, each block followed by an empty line as in the base. */
function text(...lines: string[]): string {
  return lines.join("\n") + "\n";
}

/** The text of a filter once themed: dark fantasy unless another theme is given. */
function themed(filter: string, theme: Theme = darkFantasy): string {
  return writeFilter(applyTheme(parseFilter(filter), theme));
}

describe("a block of the S tier", () => {
  it("is white, with the text and the border of the theme and a lasting white beam", () => {
    const block = (...look: string[]) =>
      text(
        "Show # $type->currency $tier->s !apex_stier",
        '\tClass == "Stackable Currency"',
        '\tBaseType == "Divine Orb"',
        "\tSetFontSize 45",
        ...look,
        "\tMinimapIcon 0 Red Star",
      );
    const neverSinks = block(
      "\tSetTextColor 255 0 0 255",
      "\tSetBorderColor 255 0 0 255",
      "\tSetBackgroundColor 255 255 255 255",
      "\tPlayAlertSound 6 300",
      "\tPlayEffect Red",
    );
    const drawn = (textColour: string, border: string) =>
      block(
        `\tSetTextColor ${textColour} 255`,
        `\tSetBorderColor ${border} 255`,
        "\tSetBackgroundColor 255 255 255 255",
        "\tPlayAlertSound 6 300",
        "\tPlayEffect White",
      );
    // #8c1712 and #c9a45c, #8a4a14 and #a0703c, #7a0f2a and #d09a10 (specs.md, The rows).
    expect(themed(neverSinks, darkFantasy)).toBe(
      drawn("140 23 18", "201 164 92"),
    );
    expect(themed(neverSinks, inkAndVellum)).toBe(
      drawn("138 74 20", "160 112 60"),
    );
    expect(themed(neverSinks, grimoire)).toBe(drawn("122 15 42", "208 154 16"));
  });
});

describe("a block of a row", () => {
  it("gets the colours of its row in place of NeverSink's, with his alpha", () => {
    const block = text(
      "Show # %H8 $type->currency $tier->a !currency_a",
      '\tClass == "Stackable Currency"',
      '\tBaseType == "Mirror of Kalandra" "Orb of Annulment"',
      "\tSetFontSize 45",
      "\tSetTextColor 255 255 255 255",
      "\tSetBorderColor 255 255 255 255",
      "\tSetBackgroundColor 245 105 90 255",
      "\tPlayAlertSound 1 300",
      "\tPlayEffect Red",
      "\tMinimapIcon 0 Red Circle",
    );
    expect(themed(block)).toBe(
      text(
        "Show # %H8 $type->currency $tier->a !currency_a",
        '\tClass == "Stackable Currency"',
        '\tBaseType == "Mirror of Kalandra" "Orb of Annulment"',
        "\tSetFontSize 45",
        "\tSetTextColor 240 223 180 255",
        "\tSetBorderColor 201 164 92 255",
        "\tSetBackgroundColor 74 26 22 255",
        "\tPlayAlertSound 1 300",
        "\tPlayEffect Red",
        "\tMinimapIcon 0 Red Circle",
      ),
    );
  });

  it.each([
    [darkFantasy, "240 223 180", "201 164 92", "74 26 22"],
    [inkAndVellum, "243 230 200", "208 168 120", "107 68 38"],
    [grimoire, "247 230 184", "217 165 32", "110 22 22"],
  ])("gets the colours of the theme $id", (theme, colour, border, ground) => {
    const block = text(
      "Show # $type->currency $tier->a !currency_a",
      "\tSetTextColor 255 255 255",
      "\tSetBorderColor 255 255 255 0",
      "\tSetBackgroundColor 245 105 90 200",
    );
    expect(themed(block, theme)).toBe(
      text(
        "Show # $type->currency $tier->a !currency_a",
        `\tSetTextColor ${colour}`,
        `\tSetBorderColor ${border} 0`,
        `\tSetBackgroundColor ${ground} 200`,
      ),
    );
  });

  it("gets the size of the scale and a temporary beam, where NeverSink writes them", () => {
    const block = text(
      "Show # %D6 $type->currency $tier->b !currency_b",
      '\tClass == "Stackable Currency"',
      "\tSetFontSize 42",
      "\tSetTextColor 0 0 0 255",
      "\tSetBorderColor 0 0 0 255",
      "\tSetBackgroundColor 245 105 90 255",
      "\tPlayAlertSound 2 300",
      "\tPlayEffect Yellow",
      "\tMinimapIcon 1 Yellow Circle",
    );
    expect(themed(block)).toBe(
      text(
        "Show # %D6 $type->currency $tier->b !currency_b",
        '\tClass == "Stackable Currency"',
        "\tSetFontSize 40",
        "\tSetTextColor 217 189 130 255",
        "\tSetBorderColor 143 114 64 255",
        "\tSetBackgroundColor 43 33 20 255",
        "\tPlayAlertSound 2 300",
        "\tPlayEffect Yellow Temp",
        "\tMinimapIcon 1 Yellow Circle",
      ),
    );
  });

  it.each([
    ["SetFontSize 45", "SetFontSize 45"],
    ["SetFontSize 40", "SetFontSize 36"],
    ["SetFontSize 38", "SetFontSize 34"],
    ["SetFontSize 35", "SetFontSize 32"],
    ["SetFontSize 32", "SetFontSize 30"],
    ["SetFontSize 30", "SetFontSize 28"],
    ["SetFontSize 26", "SetFontSize 26"],
    ["SetFontSize 18", "SetFontSize 18"],
    ["PlayEffect Red", "PlayEffect Red"],
    ["PlayEffect Red Temp", "PlayEffect Red Temp"],
    ["PlayEffect Blue", "PlayEffect Blue Temp"],
    ["PlayEffect Blue Temp", "PlayEffect Blue Temp"],
    ["PlayEffect None", "PlayEffect None"],
    [
      "MinimapIcon 2 Grey UpsideDownHouse",
      "MinimapIcon 2 Grey UpsideDownHouse",
    ],
    ["MinimapIcon -1", "MinimapIcon -1"],
    ["PlayAlertSound 6 300", "PlayAlertSound 6 300"],
    ["DisableDropSound True", "DisableDropSound True"],
  ])("writes %s as %s", (written, expected) => {
    const header = "Show # $type->gold $tier->any !gold_pilelarge";
    const colours = [
      "\tSetTextColor 194 164 104",
      "\tSetBorderColor 107 90 53",
      "\tSetBackgroundColor 29 24 16",
    ];
    expect(themed(text(header, ...colours, `\t${written}`))).toBe(
      text(header, ...colours, `\t${expected}`),
    );
  });

  it("gets the colours NeverSink doesn't write, in his order, with no alpha", () => {
    // The background alone is missing: it goes after the border.
    expect(
      themed(
        text(
          "Show # $type->gold $tier->any !gold_pilemedium",
          '\tClass == "Stackable Currency"',
          '\tBaseType == "Gold"',
          "\tStackSize >= 500",
          "\tSetTextColor 255 255 255 255",
          "\tSetBorderColor 255 255 255 255",
          "\tPlayEffect Orange Temp",
        ),
      ),
    ).toBe(
      text(
        "Show # $type->gold $tier->any !gold_pilemedium",
        '\tClass == "Stackable Currency"',
        '\tBaseType == "Gold"',
        "\tStackSize >= 500",
        "\tSetTextColor 194 164 104 255",
        "\tSetBorderColor 107 90 53 255",
        "\tSetBackgroundColor 29 24 16",
        "\tPlayEffect Orange Temp",
      ),
    );
    // The text alone is written: the border and the background go after it, before the sound.
    expect(
      themed(
        text(
          "Show # $type->uniques $tier->t3 !uniques_c",
          "\tRarity Unique",
          "\tSetFontSize 40",
          "\tSetTextColor 188 96 37 255",
          "\tPlayAlertSound 3 300",
          "\tPlayEffect Brown",
          "\tMinimapIcon 2 Brown Star",
        ),
      ),
    ).toBe(
      text(
        "Show # $type->uniques $tier->t3 !uniques_c",
        "\tRarity Unique",
        "\tSetFontSize 36",
        "\tSetTextColor 207 138 88 255",
        "\tSetBorderColor 140 79 43",
        "\tSetBackgroundColor 42 23 14",
        "\tPlayAlertSound 3 300",
        "\tPlayEffect Brown Temp",
        "\tMinimapIcon 2 Brown Star",
      ),
    );
    // The border alone is written, with no size: the text goes before it, after the conditions.
    expect(
      themed(
        text(
          "Show # $type->waystones $tier->any !maps_regularlow",
          '\tClass == "Waystones"',
          "\tSetBorderColor 0 0 0 255",
          "\tPlayEffect White Temp",
        ),
      ),
    ).toBe(
      text(
        "Show # $type->waystones $tier->any !maps_regularlow",
        '\tClass == "Waystones"',
        "\tSetTextColor 200 187 166",
        "\tSetBorderColor 125 107 88 255",
        "\tSetBackgroundColor 42 36 32",
        "\tPlayEffect White Temp",
      ),
    );
    // The background alone is written, after a size.
    expect(
      themed(
        text(
          "Show # $type->gems $tier->any !typebased_gems2",
          '\tClass == "Skill Gems"',
          "\tSetFontSize 42",
          "\tSetBackgroundColor 6 0 60",
        ),
      ),
    ).toBe(
      text(
        "Show # $type->gems $tier->any !typebased_gems2",
        '\tClass == "Skill Gems"',
        "\tSetFontSize 40",
        "\tSetTextColor 143 176 166",
        "\tSetBorderColor 71 107 99",
        "\tSetBackgroundColor 20 33 31",
      ),
    );
  });

  it("gets its whole look when NeverSink writes no action, or no line at all", () => {
    const colours = [
      "\tSetTextColor 171 154 120",
      "\tSetBorderColor 74 64 48",
      "\tSetBackgroundColor 28 24 20",
    ];
    const header = "Show # $type->currency $tier->e !currency_e";
    expect(themed(text(header, '\tBaseType == "Scroll of Wisdom"'))).toBe(
      text(header, '\tBaseType == "Scroll of Wisdom"', ...colours),
    );
    expect(themed(text(header))).toBe(text(header, ...colours));
    // The actions start after the last condition, wherever it stands.
    expect(
      themed(text(header, "\tPlayAlertSound 2 300", "\tStackSize >= 10")),
    ).toBe(
      text(header, "\tPlayAlertSound 2 300", "\tStackSize >= 10", ...colours),
    );
    expect(themed(text(header, "\tPlayAlertSound 2 300"))).toBe(
      text(header, ...colours, "\tPlayAlertSound 2 300"),
    );
  });

  it("gets no font size where NeverSink writes none", () => {
    const block = themed(
      text("Show # $type->gold $tier->any !gold_pilelarge", "\tStackSize >= 5"),
    );
    expect(block).not.toContain("SetFontSize");
    expect(block).not.toContain("PlayEffect");
    expect(block).not.toContain("MinimapIcon");
  });

  it("finds its row from its category when it has no style", () => {
    expect(
      themed(
        text(
          "Show # %H0 $type->leveling->flasks->life $tier->any",
          '\tClass == "Life Flasks"',
          "\tSetFontSize 40",
          "\tSetBorderColor 100 100 100",
          "\tSetBackgroundColor 10 60 40",
        ),
      ),
    ).toBe(
      text(
        "Show # %H0 $type->leveling->flasks->life $tier->any",
        '\tClass == "Life Flasks"',
        "\tSetFontSize 36",
        "\tSetTextColor 168 179 154",
        "\tSetBorderColor 76 90 68",
        "\tSetBackgroundColor 24 29 23",
      ),
    );
  });

  it("is themed when it is turned off, each of its lines still commented out", () => {
    expect(
      themed(
        text(
          "#Show # %D0 $type->currency $tier->e !xeno_e",
          '#\tBaseType == "Verisium"',
          "#\tSetFontSize 38",
          "#\tSetTextColor 180 215 248 255",
          "#\tPlayEffect Purple",
        ),
      ),
    ).toBe(
      text(
        "#Show # %D0 $type->currency $tier->e !xeno_e",
        '#\tBaseType == "Verisium"',
        "#\tSetFontSize 34",
        "#\tSetTextColor 171 154 120 255",
        "#\tSetBorderColor 74 64 48",
        "#\tSetBackgroundColor 28 24 20",
        "#\tPlayEffect Purple Temp",
      ),
    );
  });
});

describe("a block of the gear", () => {
  const colours = [
    "\tSetBorderColor 61 57 44",
    "\tSetBackgroundColor 26 24 21",
  ];

  it.each([
    ["Normal", "184 178 162"],
    ["Magic", "142 156 192"],
    ["Rare", "210 189 106"],
  ])("writes the text of the one rarity it names: %s", (rarity, colour) => {
    const header = "Show # $type->rr $tier->any !gear_weakrare1";
    expect(themed(text(header, `\tRarity ${rarity}`, "\tSetFontSize 35"))).toBe(
      text(
        header,
        `\tRarity ${rarity}`,
        "\tSetFontSize 32",
        `\tSetTextColor ${colour}`,
        ...colours,
      ),
    );
    // In place of NeverSink's, with his alpha.
    expect(
      themed(
        text(header, `\tRarity ${rarity}`, "\tSetTextColor 245 175 0 250"),
      ),
    ).toBe(
      text(
        header,
        `\tRarity ${rarity}`,
        `\tSetTextColor ${colour} 250`,
        ...colours,
      ),
    );
  });

  it.each([
    ["several rarities", ["\tRarity Normal Magic"]],
    ["the three rarities of the gear", ["\tRarity Normal Magic Rare"]],
    ["a unique", ["\tRarity Unique"]],
    ["no rarity", ['\tClass == "Rings"']],
    ["its rarity twice", ["\tRarity Rare", "\tRarity Rare"]],
    ["a rarity with an operator", ["\tRarity <= Magic"]],
    ["a rarity written another way", ["\tRarity rare"]],
  ])("writes no text colour when it names %s", (_, conditions) => {
    const header =
      "Show # $type->endgame->salvagable $tier->any !gear_unstyled";
    expect(themed(text(header, ...conditions))).toBe(
      text(header, ...conditions, ...colours),
    );
    // And the one NeverSink writes goes: the game draws each item in the colour of its rarity.
    expect(
      themed(text(header, ...conditions, "\tSetTextColor 255 255 255 255")),
    ).toBe(text(header, ...conditions, ...colours));
  });

  it("keeps the text of its own row out of the file", () => {
    const { text: unused } = darkFantasy.rows.gear;
    const { red, green, blue } = colourOf(unused);
    const header = "Show # $type->rr $tier->any !gear_weakrare1";
    for (const rarity of ["Normal", "Magic", "Rare", "Normal Magic", "Unique"])
      expect(themed(text(header, `\tRarity ${rarity}`))).not.toContain(
        `${red} ${green} ${blue}`,
      );
  });

  it("is found from its category too, with no rarity to name", () => {
    const header = "Show # %D0 $type->lowstrictnessshowlayer $tier->anyfinal";
    expect(
      themed(
        text(
          header,
          '\tClass == "Amulets" "Belts"',
          "\tSetFontSize 32",
          "\tSetBorderColor 0 0 0 0",
          "\tSetBackgroundColor 20 20 0 180",
          "\tDisableDropSound True",
        ),
      ),
    ).toBe(
      text(
        header,
        '\tClass == "Amulets" "Belts"',
        "\tSetFontSize 30",
        "\tSetBorderColor 61 57 44 0",
        "\tSetBackgroundColor 26 24 21 180",
        "\tDisableDropSound True",
      ),
    );
  });
});

describe("a decorator", () => {
  // A block with `Continue` marks an item on its way to the block that shows it.
  it("gets nothing it doesn't write: only its border, its size and its text change", () => {
    expect(
      themed(
        text(
          "Show # $type->endgame->normalcraft->decorator $tier->normal82 !itemproperty_toplevelbased1",
          "\tItemLevel >= 82",
          "\tRarity Normal Magic",
          "\tSetBorderColor 122 87 0",
          "\tContinue",
        ),
      ),
    ).toBe(
      text(
        "Show # $type->endgame->normalcraft->decorator $tier->normal82 !itemproperty_toplevelbased1",
        "\tItemLevel >= 82",
        "\tRarity Normal Magic",
        "\tSetBorderColor 111 127 134",
        "\tContinue",
      ),
    );
    expect(
      themed(
        text(
          "Show # $type->waystones $tier->decomap1 !maps_deco1",
          "\tWaystoneTier >= 15",
          "\tSetFontSize 42",
          "\tSetBorderColor 0 0 0 255",
          "\tContinue",
        ),
      ),
    ).toBe(
      text(
        "Show # $type->waystones $tier->decomap1 !maps_deco1",
        "\tWaystoneTier >= 15",
        "\tSetFontSize 40",
        "\tSetBorderColor 125 107 88 255",
        "\tContinue",
      ),
    );
  });

  it("has the colours it writes replaced by those of its row, whatever they are", () => {
    // No decorator of the base writes a text or a background outside the gear, which the test
    // of the base checks: one that did would get the colours of its row, and no more.
    expect(
      themed(
        text(
          "Show # $type->waystones $tier->decomap1 !maps_deco1",
          "\tWaystoneTier >= 15",
          "\tSetTextColor 0 0 0 255",
          "\tSetBackgroundColor 235 235 235 255",
          "\tContinue",
        ),
      ),
    ).toBe(
      text(
        "Show # $type->waystones $tier->decomap1 !maps_deco1",
        "\tWaystoneTier >= 15",
        "\tSetTextColor 200 187 166 255",
        "\tSetBackgroundColor 42 36 32 255",
        "\tContinue",
      ),
    );
  });

  it("has its lasting beam made temporary, as on any block of a row", () => {
    const header = "Show # $type->waystones $tier->decomap1 !maps_deco1";
    expect(themed(text(header, "\tPlayEffect Blue", "\tContinue"))).toBe(
      text(header, "\tPlayEffect Blue Temp", "\tContinue"),
    );
    expect(themed(text(header, "\tPlayEffect Red", "\tContinue"))).toBe(
      text(header, "\tPlayEffect Red", "\tContinue"),
    );
  });

  it("stays as it is when it writes no style", () => {
    const block = text(
      "Show # $type->decorators->rareeg $tier->largerares !gear_unstyled",
      "\tRarity Rare",
      "\tHeight >= 3",
      "\tContinue",
    );
    expect(themed(block)).toBe(block);
  });

  it("has the text of the gear follow its rarity, as on any block of the gear", () => {
    const header =
      "Show # $type->decorators->rareeg $tier->ilvl82 !itemproperty_level82";
    expect(
      themed(
        text(header, "\tRarity Rare", "\tSetTextColor 245 175 0", "\tContinue"),
      ),
    ).toBe(
      text(header, "\tRarity Rare", "\tSetTextColor 210 189 106", "\tContinue"),
    );
    expect(
      themed(
        text(
          header,
          "\tRarity Normal Magic",
          "\tSetTextColor 245 175 0",
          "\tContinue",
        ),
      ),
    ).toBe(text(header, "\tRarity Normal Magic", "\tContinue"));
  });

  it("is a decorator wherever its Continue stands", () => {
    const block = text(
      "Show # $type->gold $tier->any !gold_pilelarge",
      "\tContinue",
      "\tStackSize >= 5",
    );
    expect(themed(block)).toBe(block);
  });
});

describe("what a theme leaves as it is", () => {
  const actions = [
    "\tSetFontSize 42",
    "\tSetTextColor 255 255 255 255",
    "\tSetBorderColor 255 255 255 255",
    "\tSetBackgroundColor 245 105 90 255",
    "\tPlayEffect Yellow",
    "\tMinimapIcon 1 Yellow Circle",
  ];

  it.each([
    ["a Hide block", "Hide # $type->currency $tier->a !currency_a"],
    ["a Hide block turned off", "#Hide # $type->currency $tier->a !currency_a"],
    ["a Minimal block", "Minimal # $type->currency $tier->a !currency_a"],
    [
      "the style that hides",
      "Show # $type->relics $tier->any !utility_minimize",
    ],
    [
      "the warning on an unknown item",
      "Show # $type->anyremaining $tier->restex !utility_unknownitem",
    ],
    ["the hide layer shown", "Show # %H0 $type->hidelayer $tier->flasks"],
    ["a style with no row", "Show # $type->currency $tier->z !currency_z"],
    ["a category with no row", "Show # $type->currency $tier->a"],
    ["a block with no marker", "Show"],
    ["a block of the player", "Show # my own rule"],
    ["a marker written twice", "Show # $type->gold !gold_pilehuge !currency_a"],
    ["a style out of the comment", "Show !currency_a"],
  ])("leaves %s", (_, header) => {
    const lines = header.startsWith("#")
      ? actions.map((action) => `#${action}`)
      : actions;
    const block = text(header, ...lines);
    expect(themed(block)).toBe(block);
    // The very block, not a copy of it.
    const file = parseFilter(block);
    expect(applyTheme(file, darkFantasy).entries[0]).toBe(file.entries[0]);
  });

  it("leaves the lines outside the blocks, and the layout of the file", () => {
    const filter = [
      "#===============",
      "# [[0100]] Gold",
      "#   [0101] Piles",
      "# !! Waypoint c1.gold",
      "",
      "Show # $type->gold $tier->any !gold_pilehuge",
      "\tStackSize >= 5000",
      "  ",
      "\tSetFontSize 42",
      "Showcase",
      "Hide",
    ].join("\r\n");
    expect(themed(filter)).toBe(
      filter.replace(
        "\tStackSize >= 5000\r\n",
        [
          "\tStackSize >= 5000",
          "\tSetTextColor 194 164 104",
          "\tSetBorderColor 107 90 53",
          "\tSetBackgroundColor 29 24 16",
          "",
        ].join("\r\n"),
      ),
    );
  });

  it("leaves the conditions and the other lines of a themed block as written", () => {
    expect(
      themed(
        text(
          "Show   # %H8  $type->currency\t$tier->a !currency_a   # the best",
          '  Class   ==  "Stackable Currency"   # odd spaces',
          "\tSetFontSize   45 # the largest",
          "\tPlayAlertSound  1  300",
          "\tPlayEffect  Red   # his top tier",
          "\tMinimapIcon   0 Red Circle",
          "\tContinue   # goes on",
        ),
      ),
    ).toBe(
      text(
        "Show   # %H8  $type->currency\t$tier->a !currency_a   # the best",
        '  Class   ==  "Stackable Currency"   # odd spaces',
        "\tSetFontSize   45 # the largest",
        "\tPlayAlertSound  1  300",
        "\tPlayEffect  Red   # his top tier",
        "\tMinimapIcon   0 Red Circle",
        "\tContinue   # goes on",
      ),
    );
    // A beam that already goes out, and a beam turned off, stay as written too.
    const beams = text(
      "Show # $type->gold $tier->any !gold_pilelarge",
      "\tSetTextColor 194 164 104",
      "\tSetBorderColor 107 90 53",
      "\tSetBackgroundColor 29 24 16",
      "\tPlayEffect  Orange\tTemp # flashes",
      "\tPlayEffect   None # none",
    );
    expect(themed(beams)).toBe(beams);
  });

  it("writes a line it changes anew: its layout and its comment go", () => {
    expect(
      themed(
        text(
          "Show # $type->currency $tier->b !currency_b",
          "    SetFontSize   42 # large",
          "\tSetTextColor\t0  0 0   255 # black",
          "\tSetBorderColor 0 0 0#none",
          "\tSetBackgroundColor 245 105 90",
          "\tPlayEffect  Yellow # a beam",
        ),
      ),
    ).toBe(
      text(
        "Show # $type->currency $tier->b !currency_b",
        "    SetFontSize 40",
        "\tSetTextColor 217 189 130 255",
        "\tSetBorderColor 143 114 64",
        "\tSetBackgroundColor 43 33 20",
        "\tPlayEffect Yellow Temp",
      ),
    );
  });

  it.each([
    ["a size over the range", "SetFontSize 46"],
    ["a size NeverSink doesn't write", "SetFontSize 39"],
    ["a size written another way", "SetFontSize 042"],
    ["a size with a value too many", "SetFontSize 42 45"],
    ["a colour over the range", "SetTextColor 256 0 0"],
    ["a colour of two numbers", "SetBorderColor 0 0"],
    ["a colour with a word", "SetBackgroundColor 0 0 0 Opaque"],
    ["a beam of a colour the game doesn't have", "PlayEffect Black"],
    ["a beam with another word", "PlayEffect Blue Lasting"],
  ])(
    "leaves a line it doesn't read, %s, and writes no other in its place",
    (_, line) => {
      const header = "Show # $type->currency $tier->a !currency_a";
      const keyword = line.split(" ")[0];
      const written = themed(text(header, `\t${line}`));
      expect(written).toContain(`\t${line}\n`);
      expect(written.split(keyword)).toHaveLength(2);
    },
  );

  it("leaves a text it doesn't read on a block of the gear that must write none", () => {
    // The theme removes the text NeverSink writes there, but not a line it can't read.
    const block = text(
      "Show # $type->endgame->salvagable $tier->any !gear_unstyled",
      "\tRarity Normal Magic",
      "\tSetTextColor 256 0 0",
    );
    expect(themed(block)).toBe(
      text(
        "Show # $type->endgame->salvagable $tier->any !gear_unstyled",
        "\tRarity Normal Magic",
        "\tSetTextColor 256 0 0",
        "\tSetBorderColor 61 57 44",
        "\tSetBackgroundColor 26 24 21",
      ),
    );
  });

  it("leaves the file it is given as it was", () => {
    const filter = text(
      "Show # $type->currency $tier->b !currency_b",
      "\tSetFontSize 42",
      "\tSetTextColor 0 0 0 255",
      "\tPlayEffect Yellow",
      "",
      "Show # $type->rr $tier->any !gear_unstyled",
      "\tRarity Normal Magic",
      "\tSetTextColor 0 0 0 255",
    );
    const file = parseFilter(filter);
    const before = structuredClone(file);
    for (const theme of THEMES) applyTheme(file, theme);
    expect(file).toEqual(before);
    expect(writeFilter(file)).toBe(filter);
  });

  it("writes the same colours and beams when it is applied twice, but not the same sizes", () => {
    // A filter already themed, themed again: the colours and the beams of the second theme
    // alone show. A size goes down again when the theme's size is one NeverSink writes too
    // (42 → 40 → 36): the generator starts from NeverSink's file, never from a themed one.
    const filter = (size: number) =>
      text(
        "Show # $type->currency $tier->a !currency_a",
        `\tSetFontSize ${size}`,
        "\tSetTextColor 255 255 255 255",
        "\tPlayEffect Blue",
      );
    const once = themed(filter(42), grimoire);
    expect(once).toBe(
      text(
        "Show # $type->currency $tier->a !currency_a",
        "\tSetFontSize 40",
        "\tSetTextColor 247 230 184 255",
        "\tSetBorderColor 217 165 32",
        "\tSetBackgroundColor 110 22 22",
        "\tPlayEffect Blue Temp",
      ),
    );
    const twice = once.replace("SetFontSize 40", "SetFontSize 36");
    expect(themed(once, grimoire)).toBe(twice);
    expect(themed(themed(filter(42), darkFantasy), grimoire)).toBe(twice);
    // 36 is no size of NeverSink's: a size that reaches it stays there.
    expect(themed(themed(filter(40), grimoire), grimoire)).toBe(
      themed(filter(40), grimoire),
    );
    expect(themed(filter(45), grimoire)).toBe(
      themed(themed(filter(45), grimoire), grimoire),
    );
  });
});

// The 7 severities of the base, each parsed once.
const BASE = Object.keys(version.files).map((name) => {
  const url = new URL(`../base/${name}`, import.meta.url);
  const source = readFileSync(url, "utf8");
  return { name, source, file: parseFilter(source) };
});

const isBlock = (entry: Entry): entry is Block => entry.kind === "block";
const isDecorator = (block: Block) =>
  block.lines.some((line) => line.kind === "continue");
const linesOf = (block: Block, keyword: string) =>
  block.lines.filter((line) => line.keyword === keyword);
/** The lines of a block as `keyword tail`, to compare two blocks line by line. */
const written = (lines: readonly RuleLine[]) =>
  lines.map((line) => line.indent + line.keyword + line.tail);

/** The place of each kind of line in a block NeverSink writes: conditions, then the actions. */
function rank(line: RuleLine): number {
  if (line.kind === "condition") return 0;
  if (line.kind === "continue") return 6;
  const order = [
    "SetFontSize",
    "SetTextColor",
    "SetBorderColor",
    "SetBackgroundColor",
  ];
  const place = order.indexOf(line.keyword);
  return place === -1 ? 5 : place + 1;
}

/** A colour of a theme with the alpha of the line it replaces, if there was one. */
function expected(hex: Hex, replaced: RuleLine | undefined): Colour {
  const alpha = replaced ? readColour(replaced.tail)?.alpha : undefined;
  return { ...colourOf(hex), alpha };
}

/**
 * The beams of a text of NeverSink's the theme leaves lasting, counted without the parser: in the
 * `Show` blocks, every beam of the S tier, whatever its colour, and the lasting red ones elsewhere.
 */
function lastingBeamsOf(source: string): number {
  let shown = false;
  let isTop = false;
  let beams = 0;
  for (const line of source.split("\n")) {
    const header = /^#?(Show|Hide)\b/.exec(line);
    if (header) {
      shown = header[1] === "Show";
      isTop = / !apex_stier( |$)/.test(line);
    } else if (
      shown &&
      (isTop ? /^#?\tPlayEffect (?!None)/ : /^#?\tPlayEffect Red$/).test(line)
    )
      beams++;
  }
  return beams;
}

it("counts the beams that last in the Show blocks alone", () => {
  expect(
    lastingBeamsOf(
      [
        "Show # one",
        "\tPlayEffect Red",
        "",
        "#Show # two",
        "#\tPlayEffect Red",
        "\tPlayEffect Red Temp",
        "Hide # three",
        "\tPlayEffect Red",
        "#Hide # four",
        "#\tPlayEffect Red",
        "Show # five !apex_stier",
        "\tPlayEffect Blue Temp",
        "Show # six !apex_stier",
        "\tPlayEffect None",
        "Show # seven",
        "\tPlayEffect Blue",
      ].join("\n"),
    ),
  ).toBe(3);
});

it("has the one see-through background the themes know, in the softest file", () => {
  expect(BASE[0].source).toMatch(
    /^Show .* !gold_pilesmall\n(\t.*\n)*\tSetBackgroundColor \d+ \d+ \d+ 180\n/m,
  );
});

it("covers the 7 severities and the 3 themes", () => {
  expect(BASE).toHaveLength(7);
  expect(THEMES).toHaveLength(3);
});

describe.each(BASE)("NeverSink's $name", ({ source, file }) => {
  const blocks = file.entries.filter(isBlock);

  it("has every font size it writes in the scale of the themes", () => {
    // A size listed here is one NeverSink starts using: give it its step in theme.ts and in
    // specs.md (What the theme writes).
    const sizes = blocks
      .filter((block) => block.keyword === "Show")
      .flatMap((block) => linesOf(block, "SetFontSize"))
      .map((line) => readFontSize(line.tail));
    expect(sizes.length).toBeGreaterThan(300);
    const unknown = sizes.filter(
      (size) => size === undefined || themedFontSize(size) === undefined,
    );
    expect(unknown).toEqual([]);
  });

  it("writes its blocks the way the theme expects: conditions, then NeverSink's order of the actions", () => {
    const unordered = blocks.filter((block) =>
      block.lines.some(
        (line, index) => index > 0 && rank(line) < rank(block.lines[index - 1]),
      ),
    );
    expect(unordered).toEqual([]);
  });

  it("has no decorator outside the gear that writes a text or a background", () => {
    // The theme adds nothing to a decorator, and replaces what it writes: a text of another
    // row written there would stay on the item under a block of the gear that writes none, and
    // a light background under a block that keeps NeverSink's look. A `Hide` block or a block
    // that keeps NeverSink's look counts too, whose colours the theme doesn't even replace. A
    // block listed here needs a decision in apply.ts.
    const decorators = blocks.filter(isDecorator);
    expect(decorators.length).toBeGreaterThan(40);
    const risky = decorators.filter((block) => {
      const ofTheGear =
        block.keyword === "Show" && lookOf(readMarkers(block.tail)) === "gear";
      return (
        !ofTheGear &&
        block.lines.some(
          (line) =>
            line.keyword === "SetTextColor" ||
            line.keyword === "SetBackgroundColor",
        )
      );
    });
    expect(risky).toEqual([]);
  });

  it("makes no background see-through on a row that a theme draws light, but the small gold", () => {
    // The theme keeps NeverSink's alpha: under a light background made see-through, the dark
    // text of grimoire would stand on the ground of the game. The gear keeps a dark background
    // in every theme. A block listed here writes a new alpha: look at it in the game, then add
    // it to the known ones (specs.md, What the theme writes).
    const KNOWN = ["gold_pilesmall 180"];
    const seeThrough = blocks.flatMap((block) => {
      const { style, type } = readMarkers(block.tail);
      const look = lookOf({ style, type });
      if (block.keyword !== "Show" || look === undefined) return [];
      if (look === NEVERSINK || look === "gear") return [];
      return linesOf(block, "SetBackgroundColor").flatMap((line) => {
        const alpha = readColour(line.tail)?.alpha;
        return alpha === undefined || alpha === 255
          ? []
          : `${style ?? type?.join("->")} ${alpha}`;
      });
    });
    expect(seeThrough.filter((found) => !KNOWN.includes(found))).toEqual([]);
  });

  describe.each(THEMES)("with the theme $id", (theme) => {
    const themedFile = applyTheme(file, theme);
    const themedBlocks = themedFile.entries.filter(isBlock);
    /** Each block of a row with the block it comes from. */
    const pairs = blocks.flatMap((block, index) => {
      if (block.keyword !== "Show") return [];
      const look = lookOf(readMarkers(block.tail));
      if (look === undefined || look === NEVERSINK) return [];
      return { block, themed: themedBlocks[index], row: look };
    });

    it("themes every Show block but those that keep NeverSink's look", () => {
      // Counted on the text, without the parser nor the rows.
      const headers = source
        .split("\n")
        .filter((line) => /^#?Show\b/.test(line));
      const kept = headers.filter(
        (line) =>
          / !utility_(minimize|unknownitem)( |$)/.test(line) ||
          (/ \$type->hidelayer /.test(line) && !/ !\w+/.test(line)),
      );
      expect(pairs).toHaveLength(headers.length - kept.length);
      expect(pairs.length).toBeGreaterThan(400);
      expect(kept.length).toBeGreaterThan(0);
    });

    it("reads back from its text as the same tree", () => {
      expect(parseFilter(writeFilter(themedFile))).toEqual(themedFile);
    });

    it("changes only the style actions", () => {
      // The conditions, `Continue`, the sounds, `Show`/`Hide`, the headers, the lines outside
      // the blocks and the order of it all: identical before and after.
      const withoutStyle = ({ entries, ...layout }: FilterFile) => ({
        ...layout,
        entries: entries.map((entry) =>
          isBlock(entry)
            ? {
                ...entry,
                lines: entry.lines.filter(
                  (line) => !isStyleKeyword(line.keyword),
                ),
              }
            : entry,
        ),
      });
      expect(withoutStyle(themedFile)).toEqual(withoutStyle(file));
      expect(themedBlocks).toHaveLength(blocks.length);
    });

    it("leaves the Hide blocks, NeverSink's look and the lines outside the blocks untouched", () => {
      const themedPairs = new Set(pairs.map((pair) => pair.block));
      const untouched = file.entries.filter(
        (entry) => !isBlock(entry) || !themedPairs.has(entry),
      );
      expect(untouched.length).toBeGreaterThan(1000);
      const changed = file.entries.filter(
        (entry, index) =>
          (!isBlock(entry) || !themedPairs.has(entry)) &&
          themedFile.entries[index] !== entry,
      );
      expect(changed).toEqual([]);
    });

    it("writes nothing but colours, and moves no line", () => {
      // But for the colours, a themed block has the lines of its block, in their order; the
      // minimap icons and the sounds as written.
      const colourless = (block: Block) =>
        block.lines.filter((line) => !/^Set\w+Color$/.test(line.keyword));
      const moved = pairs.filter(({ block, themed }) => {
        const before = colourless(block);
        const after = colourless(themed);
        return (
          before.length !== after.length ||
          before.some((line, index) => {
            const same = after[index];
            const restyled =
              line.keyword === "SetFontSize" || line.keyword === "PlayEffect";
            return (
              same.keyword !== line.keyword ||
              same.indent !== line.indent ||
              (!restyled && same !== line)
            );
          })
        );
      });
      expect(moved).toEqual([]);
    });

    it("gives every block that shows an item the border and the background of its row", () => {
      const shown = pairs.filter(({ block }) => !isDecorator(block));
      expect(shown.length).toBeGreaterThan(300);
      const wrong = shown.filter(({ block, themed, row }) => {
        const { border, background } = theme.rows[row];
        return (
          JSON.stringify(
            linesOf(themed, "SetBorderColor").map((line) =>
              readColour(line.tail),
            ),
          ) !==
            JSON.stringify([
              expected(border, linesOf(block, "SetBorderColor")[0]),
            ]) ||
          JSON.stringify(
            linesOf(themed, "SetBackgroundColor").map((line) =>
              readColour(line.tail),
            ),
          ) !==
            JSON.stringify([
              expected(background, linesOf(block, "SetBackgroundColor")[0]),
            ])
        );
      });
      expect(wrong).toEqual([]);
    });

    it("gives every block that shows an item the text of its row, the gear the text of its rarity", () => {
      // The rarity a block of the gear names, taken from its text without the reader.
      const gearText = (block: Block): Hex | undefined => {
        const [rarity, ...others] = linesOf(block, "Rarity");
        if (rarity === undefined || others.length > 0) return undefined;
        if (rarity.tail === " Normal") return theme.gearText.Normal;
        if (rarity.tail === " Magic") return theme.gearText.Magic;
        if (rarity.tail === " Rare") return theme.gearText.Rare;
        return undefined;
      };
      const shown = pairs.filter(({ block }) => !isDecorator(block));
      const wrong = shown.filter(({ block, themed, row }) => {
        const text = row === "gear" ? gearText(block) : theme.rows[row].text;
        const lines = linesOf(themed, "SetTextColor").map((line) =>
          readColour(line.tail),
        );
        const wanted =
          text === undefined
            ? []
            : [expected(text, linesOf(block, "SetTextColor")[0])];
        return JSON.stringify(lines) !== JSON.stringify(wanted);
      });
      expect(wrong).toEqual([]);
      // Both kinds of blocks of the gear are there: with the text of a rarity, and with none.
      const gear = shown.filter(({ row }) => row === "gear");
      const withText = gear.filter(
        ({ block }) => gearText(block) !== undefined,
      );
      expect(withText.length).toBeGreaterThan(20);
      expect(gear.length - withText.length).toBeGreaterThan(20);
    });

    it("adds nothing to a decorator, and replaces the colours it writes", () => {
      const decorators = pairs.filter(({ block }) => isDecorator(block));
      expect(decorators.length).toBeGreaterThan(40);
      const wrong = decorators.filter(({ block, themed, row }) => {
        const colours = (of: Block) =>
          of.lines.filter((line) => /^Set\w+Color$/.test(line.keyword));
        const before = colours(block);
        const after = colours(themed);
        // In the base, a decorator of the gear that writes a text names one rarity.
        if (before.length !== after.length) return true;
        return before.some((line, index) => {
          const { keyword, tail } = after[index];
          const hex =
            keyword === "SetBorderColor"
              ? theme.rows[row].border
              : keyword === "SetBackgroundColor"
                ? theme.rows[row].background
                : row === "gear"
                  ? undefined
                  : theme.rows[row].text;
          const colour = readColour(tail);
          return (
            keyword !== line.keyword ||
            colour === undefined ||
            colour.alpha !== readColour(line.tail)?.alpha ||
            // The text of a decorator of the gear is checked by its rarity below.
            (hex !== undefined &&
              JSON.stringify({ ...colour, alpha: undefined }) !==
                JSON.stringify(colourOf(hex)))
          );
        });
      });
      expect(wrong).toEqual([]);
      const gearTexts = decorators
        .filter(({ row }) => row === "gear")
        .flatMap(({ block, themed }) =>
          linesOf(themed, "SetTextColor").map((line) => ({
            rarity: linesOf(block, "Rarity").map(({ tail }) => tail.trim()),
            colour: { ...readColour(line.tail), alpha: undefined },
          })),
        );
      expect(gearTexts.length).toBeGreaterThan(0);
      for (const { rarity, colour } of gearTexts) {
        expect(rarity).toHaveLength(1);
        expect(["Normal", "Magic", "Rare"]).toContain(rarity[0]);
        expect(colour).toEqual(
          colourOf(theme.gearText[rarity[0] as "Normal" | "Magic" | "Rare"]),
        );
      }
    });

    it("writes the font sizes of the scale, where NeverSink writes a size", () => {
      const sizes = (block: Block) =>
        linesOf(block, "SetFontSize").map((line) => readFontSize(line.tail));
      const wrong = pairs.filter(
        ({ block, themed }) =>
          JSON.stringify(sizes(themed)) !==
          JSON.stringify(sizes(block).map((size) => themedFontSize(size ?? 0))),
      );
      expect(wrong).toEqual([]);
      // And the scale shows: some sizes went down, none went up.
      const all = pairs.flatMap(({ block, themed }) =>
        sizes(block).map((size, index) => [
          size ?? 0,
          sizes(themed)[index] ?? 0,
        ]),
      );
      expect(
        all.filter(([size, themedSize]) => themedSize < size).length,
      ).toBeGreaterThan(200);
      expect(all.filter(([size, themedSize]) => themedSize > size)).toEqual([]);
    });

    it("gives the S tier alone a white ground and a lasting white beam", () => {
      // Read on the text, without the parser nor the rows; the `Hide` blocks count too.
      const written = writeFilter(themedFile)
        .split(/^(?=#?(?:Show|Hide)\b)/m)
        .slice(1);
      const isTop = (block: string) => / !apex_stier( |$)/m.test(block);
      const isWhite = (block: string) =>
        /^#?\tSetBackgroundColor 255 255 255( \d+)?$/m.test(block);
      const hasBeam = (block: string) => /^#?\tPlayEffect White$/m.test(block);
      const top = written.filter(isTop);
      expect(top.length).toBeGreaterThan(10);
      expect(written.filter(isWhite)).toEqual(top);
      expect(written.filter(hasBeam)).toEqual(top);
    });

    it("keeps a lasting beam only where NeverSink's is red, white on the S tier", () => {
      const beams = pairs.flatMap(({ block, themed, row }) =>
        linesOf(block, "PlayEffect").map((line, index) => ({
          before: readPlayEffect(line.tail),
          after: readPlayEffect(linesOf(themed, "PlayEffect")[index].tail),
          isTop: row === "topTier",
        })),
      );
      const lasting = (beam: ReturnType<typeof readPlayEffect>) =>
        beam !== undefined && beam !== "off" && !beam.temporary;
      const wrong = beams.filter(({ before, after, isTop }) => {
        if (before === undefined || after === undefined) return true;
        if (before === "off" || after === "off") return before !== after;
        if (isTop) return after.colour !== "White" || after.temporary;
        const red = before.colour === "Red";
        return (
          after.colour !== before.colour ||
          after.temporary !== (red ? before.temporary : true)
        );
      });
      expect(wrong).toEqual([]);
      // 43 blocks in each file of 1.0.3a, 17 of them of the S tier, turned on or off: counted on
      // the text, in the `Show` blocks alone.
      const lastingAfter = beams.filter(({ after }) => lasting(after));
      expect(lastingAfter.length).toBeGreaterThan(0);
      expect(lastingAfter).toHaveLength(lastingBeamsOf(source));
      expect(
        beams.filter(({ before }) => lasting(before)).length,
      ).toBeGreaterThan(lastingAfter.length);
    });

    it("writes every style action so that it is read", () => {
      const READERS: Record<string, (tail: string) => unknown> = {
        SetFontSize: readFontSize,
        SetTextColor: readColour,
        SetBorderColor: readColour,
        SetBackgroundColor: readColour,
        PlayEffect: readPlayEffect,
        MinimapIcon: readMinimapIcon,
      };
      const lines = themedBlocks.flatMap((block) =>
        block.lines.filter((line) => isStyleKeyword(line.keyword)),
      );
      expect(lines.length).toBeGreaterThan(1500);
      const unread = lines.filter(
        (line) => READERS[line.keyword](line.tail) === undefined,
      );
      expect(written(unread)).toEqual([]);
      // And the way NeverSink writes his: a tab, then a space before each value.
      const odd = lines.filter(
        (line) => line.indent !== "\t" || !/^( [\w-]+)+$/.test(line.tail),
      );
      expect(written(odd)).toEqual([]);
    });

    it("writes no style action twice in a block, and keeps NeverSink's order of the lines", () => {
      const twice = themedBlocks.filter((block) => {
        const styles = block.lines.filter((line) =>
          isStyleKeyword(line.keyword),
        );
        return (
          new Set(styles.map((line) => line.keyword)).size !== styles.length
        );
      });
      expect(twice).toEqual([]);
      const unordered = themedBlocks.filter((block) =>
        block.lines.some(
          (line, index) =>
            index > 0 && rank(line) < rank(block.lines[index - 1]),
        ),
      );
      expect(unordered).toEqual([]);
    });
  });

  it("differs from one theme to another by its colours alone", () => {
    const colourless = (theme: Theme) =>
      applyTheme(file, theme).entries.map((entry) =>
        isBlock(entry)
          ? written(
              entry.lines.filter((line) => !/^Set\w+Color$/.test(line.keyword)),
            )
          : entry,
      );
    const [first, ...others] = THEMES.map(colourless);
    for (const other of others) expect(other).toEqual(first);
    // And the colours do differ.
    const texts = THEMES.map((theme) => writeFilter(applyTheme(file, theme)));
    expect(new Set(texts).size).toBe(3);
  });
});
