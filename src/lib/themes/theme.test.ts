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
  themedBeam,
  themedFontSize,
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

  it("hold the colours of the specifications", () => {
    // A few cells of the tables of specs.md (The rows), a second time: the first and the last
    // row of each theme, and the text of the gear.
    expect(darkFantasy.rows.majorCurrency).toEqual({
      text: "#f0dfb4",
      background: "#4a1a16",
      border: "#c9a45c",
    });
    expect(darkFantasy.rows.flask).toEqual({
      text: "#a8b39a",
      background: "#181d17",
      border: "#4c5a44",
    });
    expect(inkAndVellum.rows.majorCurrency).toEqual({
      text: "#1d1712",
      background: "#e6d8b8",
      border: "#6b4a2b",
    });
    expect(inkAndVellum.rows.flask).toEqual({
      text: "#b0bb9c",
      background: "#1a1d16",
      border: "#55604a",
    });
    expect(grimoire.rows.majorCurrency).toEqual({
      text: "#3a0a0a",
      background: "#f2e2b8",
      border: "#b8860b",
    });
    expect(grimoire.rows.flask).toEqual({
      text: "#1a2a10",
      background: "#d8e4c0",
      border: "#5a7a3a",
    });
    expect(darkFantasy.gearText).toEqual({
      Normal: "#b8b2a2",
      Magic: "#8e9cc0",
      Rare: "#d2bd6a",
    });
    expect(inkAndVellum.gearText).toEqual({
      Normal: "#c4bba8",
      Magic: "#9aa8c8",
      Rare: "#dcc87a",
    });
    expect(grimoire.gearText).toEqual({
      Normal: "#c0b8a0",
      Magic: "#98a6c4",
      Rare: "#d8c070",
    });
  });
});

describe.each(THEMES)("the theme $id", (theme) => {
  it("has the 12 rows and the three texts of the gear", () => {
    expect(Object.keys(theme.rows)).toEqual([...ROWS]);
    expect(Object.keys(theme.gearText)).toEqual(["Normal", "Magic", "Rare"]);
  });

  it("writes every colour as six hexadecimal digits in small letters", () => {
    const colours = [
      ...Object.values(theme.rows).flatMap((row) => Object.values(row)),
      ...Object.values(theme.gearText),
    ];
    expect(colours).toHaveLength(12 * 3 + 3);
    expect(colours.filter((colour) => !/^#[0-9a-f]{6}$/.test(colour))).toEqual(
      [],
    );
  });

  it("has a text that reads on its background in every row", () => {
    // WCAG AA for a text: 4.5. The lowest of the three themes is 6.1.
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
  it("keeps a lasting beam only where NeverSink's is red", () => {
    expect(LASTING_BEAM).toBe("Red");
    expect(themedBeam({ colour: "Red", temporary: false })).toEqual({
      colour: "Red",
      temporary: false,
    });
  });

  it.each(EFFECT_COLOURS.filter((colour) => colour !== "Red"))(
    "makes a lasting %s beam temporary, in its colour",
    (colour) => {
      expect(themedBeam({ colour, temporary: false })).toEqual({
        colour,
        temporary: true,
      });
    },
  );

  it.each(EFFECT_COLOURS)("leaves a temporary %s beam as it is", (colour) => {
    expect(themedBeam({ colour, temporary: true })).toEqual({
      colour,
      temporary: true,
    });
  });
});
