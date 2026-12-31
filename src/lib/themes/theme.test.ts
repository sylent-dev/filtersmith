// The three themes and what they share: every colour is one, readable on its background, the
// font scale and the beams are those of the specifications (specs.md, The themes).
import { describe, expect, it } from "vitest";
import { EFFECT_COLOURS } from "../parser/style";
import { darkFantasy } from "./dark-fantasy";
import { grimoire } from "./grimoire";
import { inkAndVellum } from "./ink-and-vellum";
import { ROWS } from "./rows";
import {
  colourOf,
  LASTING_BEAM,
  THEME_IDS,
  themedBeam,
  themedFontSize,
  TOP_TIER_BEAM,
  type Hex,
} from "./theme";
import { DEFAULT_THEME, THEMES } from "./themes";

/** The contrast of two colours, from 1 to 21 (WCAG 2, relative luminance). */
function contrast(one: Hex, other: Hex): number {
  const [light, dark] = [luminance(one), luminance(other)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

function luminance(hex: Hex): number {
  const { red, green, blue } = colourOf(hex);
  const [r, g, b] = [red, green, blue].map((byte) => {
    const part = byte / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * The tables of specs.md (The rows), written a second time: each row as its text, its background
 * and its border, then the text of the gear by rarity (normal, magic, rare). A colour changed in
 * a theme file alone still reads on its background, and nothing else would notice it.
 */
const SPECIFIED: Record<string, string> = {
  "dark-fantasy": `
    topTier #8c1712 #ffffff #c9a45c
    majorCurrency #f0dfb4 #4a1a16 #c9a45c
    usefulCurrency #d9bd82 #2b2114 #8f7240
    commonCurrency #ab9a78 #1c1814 #4a4030
    unique #cf8a58 #2a170e #8c4f2b
    buildRare #d6c78f #24211a #857a4e
    gear #a39a74 #1a1815 #3d392c
    craftBase #c9cdc6 #20262a #6f7f86
    gem #8fb0a6 #14211f #476b63
    waystone #c8bba6 #2a2420 #7d6b58
    fragment #b7a3c2 #1f1626 #6e5480
    gold #c2a468 #1d1810 #6b5a35
    flask #a8b39a #181d17 #4c5a44
    gearText #b8b2a2 #8e9cc0 #d2bd6a
  `,
  "ink-and-vellum": `
    topTier #8a4a14 #ffffff #a0703c
    majorCurrency #f3e6c8 #6b4426 #d0a878
    usefulCurrency #e9dcc0 #2a241c #a08a64
    commonCurrency #b5a88e #1c1915 #4d4537
    unique #e0a670 #2b1c12 #9a6a42
    buildRare #ede1b8 #26231a #9e9466
    gear #aaa190 #1a1816 #403b33
    craftBase #d8d4c8 #22221f #7d7a70
    gem #9cc2b5 #16211e #557a6e
    waystone #d2c3a8 #29231c #7f6d55
    fragment #c3b0cc #211b25 #75628a
    gold #d6b46a #221c10 #806637
    flask #b0bb9c #1a1d16 #55604a
    gearText #c4bba8 #9aa8c8 #dcc87a
  `,
  grimoire: `
    topTier #7a0f2a #ffffff #d09a10
    majorCurrency #f7e6b8 #6e1616 #d9a520
    usefulCurrency #2a1f10 #e0cfa0 #8a6a2a
    commonCurrency #c8b890 #2a2418 #5a4c30
    unique #5a1e00 #f0c898 #a0501a
    buildRare #1e2a10 #e6e0a8 #6a7a2a
    gear #b0a888 #1e1c16 #4a4636
    craftBase #1a2430 #d8dce0 #4a5a6a
    gem #0a3028 #c8e8dc #2a6a5a
    waystone #2a2018 #d8c8b0 #6a5640
    fragment #2a1438 #e0d0ec #6a4a8a
    gold #3a2800 #f0d888 #a07a10
    flask #1a2a10 #d8e4c0 #5a7a3a
    gearText #c0b8a0 #98a6c4 #d8c070
  `,
};

describe("the themes", () => {
  it("are the three of the questionnaire, dark fantasy first and by default", () => {
    expect(THEMES).toEqual([darkFantasy, inkAndVellum, grimoire]);
    expect(THEMES.map((theme) => theme.id)).toEqual([
      "dark-fantasy",
      "ink-and-vellum",
      "grimoire",
    ]);
    expect(DEFAULT_THEME).toBe(darkFantasy);
  });

  it("are one for each name an answer may hold", () => {
    expect(THEMES.map((theme) => theme.id)).toEqual(THEME_IDS);
  });

  it.each(THEMES)("$id holds the colours of the specifications", (theme) => {
    const lines = SPECIFIED[theme.id].trim().split(/\n\s*/);
    const cells = lines.map((line) => line.split(" "));
    const rows = Object.fromEntries(
      cells
        .filter(([name]) => name !== "gearText")
        .map(([name, text, background, border]) => [
          name,
          { text, background, border },
        ]),
    );
    const [, Normal, Magic, Rare] =
      cells.find(([name]) => name === "gearText") ?? [];
    expect(lines).toHaveLength(14);
    expect(theme.rows).toEqual(rows);
    expect(theme.gearText).toEqual({ Normal, Magic, Rare });
  });
});

describe.each(THEMES)("the theme $id", (theme) => {
  it("has the 13 rows and the three texts of the gear", () => {
    expect(Object.keys(theme.rows)).toEqual([...ROWS]);
    expect(Object.keys(theme.gearText)).toEqual(["Normal", "Magic", "Rare"]);
  });

  it("writes every colour as six hexadecimal digits in small letters", () => {
    const colours = [
      ...Object.values(theme.rows).flatMap((row) => Object.values(row)),
      ...Object.values(theme.gearText),
    ];
    expect(colours).toHaveLength(13 * 3 + 3);
    expect(colours.filter((colour) => !/^#[0-9a-f]{6}$/.test(colour))).toEqual(
      [],
    );
  });

  it("has a text that reads on its background in every row", () => {
    // WCAG AA for a text: 4.5. The lowest of the three themes is 6.05, the unique of dark
    // fantasy.
    const faint = ROWS.filter((row) => {
      const { text, background } = theme.rows[row];
      return contrast(text, background) < 4.5;
    });
    expect(faint).toEqual([]);
  });

  it("keeps the background of the gear dark, for the text of each rarity", () => {
    const { background } = theme.rows.gear;
    for (const text of Object.values(theme.gearText))
      expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
    // The game draws the item in the colour of its rarity when the block writes no text: a
    // light one each time (specs.md, The rows).
    expect(contrast("#ffffff", background)).toBeGreaterThanOrEqual(15);
  });
});

describe("colourOf", () => {
  it("reads the three bytes of a colour, and leaves the alpha to the game", () => {
    expect(colourOf("#f0dfb4")).toEqual({
      red: 240,
      green: 223,
      blue: 180,
      alpha: undefined,
    });
    expect(colourOf("#000000")).toEqual({
      red: 0,
      green: 0,
      blue: 0,
      alpha: undefined,
    });
    expect(colourOf("#ffffff")).toMatchObject({
      red: 255,
      green: 255,
      blue: 255,
    });
    expect(colourOf("#0a1b2c")).toMatchObject({ red: 10, green: 27, blue: 44 });
  });

  it.each([
    "#fff",
    "#F0DFB4",
    "#f0dfb4ff",
    "#f0dfbg",
    "#",
    "# f0dfb4",
    "#f0dfb4 ",
    "#f0dfb4\n",
  ] satisfies Hex[])("refuses a text that isn't a colour: %j", (hex) => {
    expect(() => colourOf(hex)).toThrow(RangeError);
  });
});

describe("the font scale", () => {
  // The table of specs.md (What the theme writes), a second time.
  const SCALE = [
    [45, 45],
    [42, 40],
    [40, 36],
    [38, 34],
    [35, 32],
    [32, 30],
    [30, 28],
    [26, 26],
    [18, 18],
  ];

  it.each(SCALE)("writes NeverSink's %i as %i", (size, themed) => {
    expect(themedFontSize(size)).toBe(themed);
  });

  it("has no size for one NeverSink doesn't write", () => {
    const written = new Set(SCALE.map(([size]) => size));
    for (let size = 0; size <= 46; size++)
      if (!written.has(size)) expect(themedFontSize(size)).toBeUndefined();
  });

  it("keeps the order of the tiers and grows nothing", () => {
    const themed = SCALE.map(([size]) => themedFontSize(size) ?? NaN);
    expect(themed).toEqual([...new Set(themed)].sort((a, b) => b - a));
    for (const [size] of SCALE)
      expect(themedFontSize(size)).toBeLessThanOrEqual(size);
  });
});

describe("the beams", () => {
  const OTHER_ROWS = ROWS.filter((row) => row !== "topTier");

  it("keeps a lasting beam only where NeverSink's is red, outside the S tier", () => {
    expect(LASTING_BEAM).toBe("Red");
    for (const row of OTHER_ROWS)
      expect(themedBeam({ colour: "Red", temporary: false }, row)).toEqual({
        colour: "Red",
        temporary: false,
      });
  });

  it.each(EFFECT_COLOURS.filter((colour) => colour !== "Red"))(
    "makes a lasting %s beam temporary, in its colour",
    (colour) => {
      for (const row of OTHER_ROWS)
        expect(themedBeam({ colour, temporary: false }, row)).toEqual({
          colour,
          temporary: true,
        });
    },
  );

  it.each(EFFECT_COLOURS)("leaves a temporary %s beam as it is", (colour) => {
    for (const row of OTHER_ROWS)
      expect(themedBeam({ colour, temporary: true }, row)).toEqual({
        colour,
        temporary: true,
      });
  });

  it.each(EFFECT_COLOURS)(
    "gives the S tier a lasting white beam in place of a %s one",
    (colour) => {
      expect(TOP_TIER_BEAM).toEqual({ colour: "White", temporary: false });
      for (const temporary of [false, true])
        expect(themedBeam({ colour, temporary }, "topTier")).toEqual(
          TOP_TIER_BEAM,
        );
    },
  );
});
