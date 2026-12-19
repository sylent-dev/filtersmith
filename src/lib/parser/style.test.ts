// The style actions read into typed values: the lines NeverSink writes, the other lines the
// official reference allows, and the lines that give nothing.
import { describe, expect, it } from "vitest";
import { parseFilter } from "./parse";
import {
  colourValues,
  EFFECT_COLOURS,
  fontSizeValues,
  ICON_SHAPES,
  isStyleKeyword,
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  minimapIconValues,
  playEffectValues,
  readColour,
  readFontSize,
  readMinimapIcon,
  readPlayEffect,
  STYLE_KEYWORDS,
} from "./style";
import { writeValues } from "./values";

describe("the values of the reference", () => {
  // Copied from https://www.pathofexile.com/item-filter/about (read on 2026-12-19), a second
  // time: the other tests draw their values from the lists, and wouldn't miss a word cut from one.
  it("lists the 11 colours of a beam and of a minimap icon", () => {
    expect([...EFFECT_COLOURS].sort()).toEqual([
      "Blue",
      "Brown",
      "Cyan",
      "Green",
      "Grey",
      "Orange",
      "Pink",
      "Purple",
      "Red",
      "White",
      "Yellow",
    ]);
  });

  it("lists the 12 shapes of a minimap icon", () => {
    expect([...ICON_SHAPES].sort()).toEqual([
      "Circle",
      "Cross",
      "Diamond",
      "Hexagon",
      "Kite",
      "Moon",
      "Pentagon",
      "Raindrop",
      "Square",
      "Star",
      "Triangle",
      "UpsideDownHouse",
    ]);
  });

  it("allows the font sizes 1 to 45", () => {
    expect([MIN_FONT_SIZE, MAX_FONT_SIZE]).toEqual([1, 45]);
  });
});

describe("the style actions", () => {
  it("are the six actions that draw an item", () => {
    expect([...STYLE_KEYWORDS].sort()).toEqual([
      "MinimapIcon",
      "PlayEffect",
      "SetBackgroundColor",
      "SetBorderColor",
      "SetFontSize",
      "SetTextColor",
    ]);
    expect(STYLE_KEYWORDS.filter(isStyleKeyword)).toEqual(STYLE_KEYWORDS);
  });

  it.each(["PlayAlertSound", "DisableDropSound", "Class", "Continue", "Show"])(
    "don't count %s",
    (keyword) => {
      expect(isStyleKeyword(keyword)).toBe(false);
    },
  );
});

describe("a block of the base", () => {
  it("has its style read line by line", () => {
    // 3-strict.filter, section of the currency, its list of names shortened.
    const text = [
      "Show # %H8 $type->currency $tier->a !currency_a",
      '\tClass == "Incubators" "Stackable Currency"',
      '\tBaseType == "Architect\'s Orb" "Orb of Annulment"',
      "\tSetFontSize 45",
      "\tSetTextColor 255 255 255 255",
      "\tSetBorderColor 255 255 255 255",
      "\tSetBackgroundColor 245 105 90 255",
      "\tPlayAlertSound 1 300",
      "\tPlayEffect Red",
      "\tMinimapIcon 0 Red Circle",
      "",
    ].join("\n");
    const [block] = parseFilter(text).entries;
    const tailOf = (keyword: string): string => {
      const line =
        block.kind === "block" &&
        block.lines.find((line) => line.keyword === keyword);
      if (!line) throw new Error(`no ${keyword} line in the block`);
      return line.tail;
    };

    expect(readFontSize(tailOf("SetFontSize"))).toBe(45);
    expect(readColour(tailOf("SetTextColor"))).toEqual({
      red: 255,
      green: 255,
      blue: 255,
      alpha: 255,
    });
    expect(readColour(tailOf("SetBorderColor"))).toEqual({
      red: 255,
      green: 255,
      blue: 255,
      alpha: 255,
    });
    expect(readColour(tailOf("SetBackgroundColor"))).toEqual({
      red: 245,
      green: 105,
      blue: 90,
      alpha: 255,
    });
    expect(readPlayEffect(tailOf("PlayEffect"))).toEqual({
      colour: "Red",
      temporary: false,
    });
    expect(readMinimapIcon(tailOf("MinimapIcon"))).toEqual({
      size: 0,
      colour: "Red",
      shape: "Circle",
    });
  });
});

describe("readFontSize", () => {
  it("reads the sizes of the reference, 1 to 45", () => {
    expect(readFontSize(" 45")).toBe(45);
    expect(readFontSize(" 18")).toBe(18);
    expect(readFontSize(" 1")).toBe(1);
  });

  it("reads a size whatever surrounds it", () => {
    expect(readFontSize("\t38")).toBe(38);
    expect(readFontSize("   38  ")).toBe(38);
    expect(readFontSize(" 38 # the rares")).toBe(38);
    expect(readFontSize(" 38\r")).toBe(38);
  });

  it.each([
    ["no size", ""],
    ["no size", " # 38"],
    ["a size under the range", " 0"],
    ["a size over the range", " 46"],
    ["a size far over the range", " 99999999999999999999999"],
    ["a negative size", " -38"],
    ["a size with a sign", " +38"],
    ["a size with a point", " 38.5"],
    ["a size with a zero in front", " 038"],
    ["a size with a zero in front", " 01"],
    ["a size in another notation", " 0x26"],
    ["a size in another notation", " 3e1"],
    ["a size between quotes", ' "38"'],
    ["a word", " Large"],
    ["two sizes", " 38 40"],
    ["a size glued to the keyword", "38"],
  ])("gives nothing for %s: %j", (_, tail) => {
    expect(readFontSize(tail)).toBeUndefined();
  });
});

describe("readColour", () => {
  it("reads three numbers, the alpha left to the game", () => {
    // `SetBorderColor 0 200 95`, in 3-strict.filter.
    expect(readColour(" 0 200 95")).toEqual({
      red: 0,
      green: 200,
      blue: 95,
      alpha: undefined,
    });
  });

  it("reads four numbers, the last one the alpha", () => {
    expect(readColour(" 20 20 0 0")).toEqual({
      red: 20,
      green: 20,
      blue: 0,
      alpha: 0,
    });
    expect(readColour(" 0 255 255 240")).toEqual({
      red: 0,
      green: 255,
      blue: 255,
      alpha: 240,
    });
  });

  it("reads a colour whatever surrounds it", () => {
    const colour = { red: 1, green: 2, blue: 3, alpha: 4 };
    expect(readColour("\t1\t2\t3\t4")).toEqual(colour);
    expect(readColour("  1  2  3  4  ")).toEqual(colour);
    expect(readColour(" 1 2 3 4 # dark")).toEqual(colour);
    expect(readColour(" 1 2 3 4\r")).toEqual(colour);
    expect(readColour(" 1 2 3 # 4")).toEqual({ ...colour, alpha: undefined });
  });

  it.each([
    ["no number", ""],
    ["one number", " 255"],
    ["two numbers", " 255 255"],
    ["five numbers", " 255 255 255 255 255"],
    ["a red over the range", " 256 0 0"],
    ["a green over the range", " 0 256 0"],
    ["a blue over the range", " 0 0 256"],
    ["an alpha over the range", " 0 0 0 256"],
    ["a negative number", " 0 -1 0"],
    ["an alpha that isn't a number", " 0 0 0 Temp"],
    ["a number that isn't one", " 0 0 x"],
    ["a number with a point", " 0 0 0.5"],
    ["a number with a zero in front", " 0255 0 0"],
    ["a number with a zero in front", " 0 00 0"],
    ["an alpha with a zero in front", " 0 0 0 0240"],
    ["a number between quotes", ' 0 0 "0"'],
    ["a colour by its name", " Red"],
    ["a colour in another notation", " #f0dfb4"],
  ])("gives nothing for %s: %j", (_, tail) => {
    expect(readColour(tail)).toBeUndefined();
  });
});

describe("readPlayEffect", () => {
  it.each(EFFECT_COLOURS)("reads a beam of each colour: %s", (colour) => {
    expect(readPlayEffect(` ${colour}`)).toEqual({ colour, temporary: false });
    expect(readPlayEffect(` ${colour} Temp`)).toEqual({
      colour,
      temporary: true,
    });
  });

  it("reads None as a beam turned off", () => {
    expect(readPlayEffect(" None")).toBe("off");
  });

  it("reads a beam whatever surrounds it", () => {
    expect(readPlayEffect("\tOrange\tTemp # the gold\r")).toEqual({
      colour: "Orange",
      temporary: true,
    });
    expect(readPlayEffect(" Orange # Temp")).toEqual({
      colour: "Orange",
      temporary: false,
    });
  });

  it.each([
    ["no colour", ""],
    ["a colour the game doesn't have", " Black"],
    ["a colour in another case", " red"],
    ["a colour in another case", " RED"],
    ["a colour between quotes", ' "Red"'],
    ["Temp alone", " Temp"],
    ["Temp first", " Temp Red"],
    ["Temp in another case", " Red temp"],
    ["Temp between quotes", ' Red "Temp"'],
    ["another word after the colour", " Red Blue"],
    ["a word too many", " Red Temp Temp"],
    ["None with Temp", " None Temp"],
    ["None in another case", " none"],
    ["None between quotes", ' "None"'],
    ["the off value of the minimap icon", " -1"],
    ["a name of an object", " constructor"],
  ])("gives nothing for %s: %j", (_, tail) => {
    expect(readPlayEffect(tail)).toBeUndefined();
  });
});

describe("readMinimapIcon", () => {
  it("reads the size, the colour and the shape", () => {
    expect(readMinimapIcon(" 0 Red Circle")).toEqual({
      size: 0,
      colour: "Red",
      shape: "Circle",
    });
    expect(readMinimapIcon(" 1 Cyan Triangle")).toEqual({
      size: 1,
      colour: "Cyan",
      shape: "Triangle",
    });
    expect(readMinimapIcon(" 2 Grey UpsideDownHouse")).toEqual({
      size: 2,
      colour: "Grey",
      shape: "UpsideDownHouse",
    });
  });

  it.each(ICON_SHAPES)("reads each shape: %s", (shape) => {
    expect(readMinimapIcon(` 2 White ${shape}`)).toEqual({
      size: 2,
      colour: "White",
      shape,
    });
  });

  it.each(EFFECT_COLOURS)("reads each colour: %s", (colour) => {
    expect(readMinimapIcon(` 1 ${colour} Star`)).toEqual({
      size: 1,
      colour,
      shape: "Star",
    });
  });

  it("reads -1 as an icon turned off", () => {
    expect(readMinimapIcon(" -1")).toBe("off");
  });

  it("reads an icon whatever surrounds it", () => {
    expect(readMinimapIcon("\t0\tPink  Pentagon # the emotions\r")).toEqual({
      size: 0,
      colour: "Pink",
      shape: "Pentagon",
    });
  });

  it.each([
    ["no value", ""],
    ["a size alone", " 0"],
    ["a size and a colour alone", " 0 Red"],
    ["a size over the range", " 3 Red Circle"],
    ["a negative size", " -1 Red Circle"],
    ["a size written another way", " 00 Red Circle"],
    ["a size written another way", " 02 Red Circle"],
    ["a size written another way", " 1e0 Red Circle"],
    ["a size written another way", " 0x1 Red Circle"],
    ["a size written another way", " 1.0 Red Circle"],
    ["a size between quotes", ' "0" Red Circle'],
    ["no size", " Red Circle"],
    ["the shape before the colour", " 0 Circle Red"],
    ["a colour the game doesn't have", " 0 Black Circle"],
    ["a colour in another case", " 0 red Circle"],
    ["a shape the game doesn't have", " 0 Red Heart"],
    ["a shape in another case", " 0 Red circle"],
    ["a shape between quotes", ' 0 Red "Circle"'],
    ["a value too many", " 0 Red Circle Temp"],
    ["the off value of the beam", " None"],
    ["an off value with an icon", " -1 Red Circle"],
    ["another negative number", " -2"],
    ["the off value written another way", " -01"],
    ["the off value written another way", " -1.0"],
    ["the off value between quotes", ' "-1"'],
  ])("gives nothing for %s: %j", (_, tail) => {
    expect(readMinimapIcon(tail)).toBeUndefined();
  });
});

describe("the values written back", () => {
  // Each typed value to the tail NeverSink writes, which its reader reads as the same value.
  it("writes a font size", () => {
    expect(writeValues(fontSizeValues(45))).toBe(" 45");
    expect(readFontSize(writeValues(fontSizeValues(1)))).toBe(1);
  });

  it("writes a colour with its alpha, or without when it has none", () => {
    const opaque = { red: 245, green: 105, blue: 90, alpha: 255 };
    const bare = { red: 0, green: 7, blue: 255, alpha: undefined };
    const clear = { red: 20, green: 20, blue: 0, alpha: 0 };
    expect(writeValues(colourValues(opaque))).toBe(" 245 105 90 255");
    expect(writeValues(colourValues(bare))).toBe(" 0 7 255");
    // An alpha of 0 is an alpha: the label is see-through, not left to the game.
    expect(writeValues(colourValues(clear))).toBe(" 20 20 0 0");
    for (const colour of [opaque, bare, clear])
      expect(readColour(writeValues(colourValues(colour)))).toEqual(colour);
  });

  it("writes a beam, lasting or not, and a beam turned off", () => {
    expect(
      writeValues(playEffectValues({ colour: "Red", temporary: false })),
    ).toBe(" Red");
    expect(
      writeValues(playEffectValues({ colour: "Cyan", temporary: true })),
    ).toBe(" Cyan Temp");
    expect(writeValues(playEffectValues("off"))).toBe(" None");
  });

  it("writes a minimap icon, and an icon turned off", () => {
    expect(
      writeValues(
        minimapIconValues({ size: 0, colour: "Red", shape: "Circle" }),
      ),
    ).toBe(" 0 Red Circle");
    expect(writeValues(minimapIconValues("off"))).toBe(" -1");
  });

  it.each(EFFECT_COLOURS)("writes each beam as it is read: %s", (colour) => {
    for (const temporary of [false, true]) {
      const beam = { colour, temporary };
      expect(readPlayEffect(writeValues(playEffectValues(beam)))).toEqual(beam);
    }
  });

  it.each(ICON_SHAPES)("writes each icon as it is read: %s", (shape) => {
    for (const size of [0, 1, 2] as const) {
      const icon = { size, colour: "Purple" as const, shape };
      expect(readMinimapIcon(writeValues(minimapIconValues(icon)))).toEqual(
        icon,
      );
    }
  });

  it("reads back the two values turned off", () => {
    expect(readPlayEffect(writeValues(playEffectValues("off")))).toBe("off");
    expect(readMinimapIcon(writeValues(minimapIconValues("off")))).toBe("off");
  });
});
