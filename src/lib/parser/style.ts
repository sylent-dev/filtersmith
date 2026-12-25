// The style actions read into typed values, from the `tail` of their line (syntax.ts): the font
// size, the three colours, the beam and the minimap icon. These are the actions the theme may
// replace (specs.md, Generation pipeline).
//
// The values allowed are those of the official reference
// (https://www.pathofexile.com/item-filter/about, read on 2026-12-19), in its exact case. A line
// that doesn't follow it gives nothing (`undefined`) rather than a guess: a size out of range, a
// colour of two numbers, a value too many, a number written another way (`045`, `4e1`). The test of the base reads every style action of the
// 7 files: a value NeverSink starts using shows there, and is added to the right list.
//
// Each typed value also goes back to the values of its line (`colourValues` and the others), for
// the lines the theme writes: `writeValues` makes their tail, `buildRule` their line (build.ts).
import { bare } from "./build";
import type { ActionKeyword } from "./syntax";
import { readValues, type Value } from "./values";

/** The actions that draw an item, which the theme may replace; the others are its sounds. */
export const STYLE_KEYWORDS = [
  "SetFontSize",
  "SetTextColor",
  "SetBorderColor",
  "SetBackgroundColor",
  "PlayEffect",
  "MinimapIcon",
] as const satisfies readonly ActionKeyword[];

export type StyleKeyword = (typeof STYLE_KEYWORDS)[number];

export function isStyleKeyword(keyword: string): keyword is StyleKeyword {
  return (STYLE_KEYWORDS as readonly string[]).includes(keyword);
}

/** The font sizes of the reference: 1 to 45. */
export const MIN_FONT_SIZE = 1;
export const MAX_FONT_SIZE = 45;

/** The colours of a beam (`PlayEffect`) and of a minimap icon (`MinimapIcon`). */
export const EFFECT_COLOURS = [
  "Red",
  "Green",
  "Blue",
  "Brown",
  "White",
  "Yellow",
  "Cyan",
  "Grey",
  "Orange",
  "Pink",
  "Purple",
] as const;

/** The shapes of a minimap icon. */
export const ICON_SHAPES = [
  "Circle",
  "Diamond",
  "Hexagon",
  "Square",
  "Star",
  "Triangle",
  "Cross",
  "Moon",
  "Raindrop",
  "Kite",
  "Pentagon",
  "UpsideDownHouse",
] as const;

export type EffectColour = (typeof EFFECT_COLOURS)[number];
export type IconShape = (typeof ICON_SHAPES)[number];

/** `SetTextColor 255 255 255 255`: red, green, blue and an optional alpha, each 0 to 255. */
export interface Colour {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
  /**
   * Absent when the line holds three numbers: the game then uses 255, or 240 for a background
   * (the reference).
   */
  readonly alpha: number | undefined;
}

/** `PlayEffect Red Temp`: a beam of light above the item. */
export interface Beam {
  readonly colour: EffectColour;
  /** `Temp`: the beam shows only while the item drops. */
  readonly temporary: boolean;
}

/** `MinimapIcon 0 Red Circle`: an icon on the minimap. */
export interface Icon {
  /** 0 to 2; the reference doesn't say which one is the largest. */
  readonly size: 0 | 1 | 2;
  readonly colour: EffectColour;
  readonly shape: IconShape;
}

/** A whole number within a range, written with digits alone and no zero in front: `45`. */
function readInteger(
  value: Value,
  min: number,
  max: number,
): number | undefined {
  if (value.quoted || !/^(?:0|[1-9]\d*)$/.test(value.text)) return undefined;
  const number = Number(value.text);
  return number >= min && number <= max ? number : undefined;
}

/** One word of a closed list, in its exact case. */
function readWord<Word extends string>(
  value: Value,
  words: readonly Word[],
): Word | undefined {
  return value.quoted ? undefined : words.find((word) => word === value.text);
}

/** `SetFontSize 45` → 45. */
export function readFontSize(tail: string): number | undefined {
  const values = readValues(tail);
  if (values?.length !== 1) return undefined;
  return readInteger(values[0], MIN_FONT_SIZE, MAX_FONT_SIZE);
}

/** `SetTextColor`, `SetBorderColor`, `SetBackgroundColor`: three or four numbers. */
export function readColour(tail: string): Colour | undefined {
  const values = readValues(tail);
  if (values?.length !== 3 && values?.length !== 4) return undefined;
  const [red, green, blue, alpha] = values.map((value) =>
    readInteger(value, 0, 255),
  );
  if (red === undefined || green === undefined || blue === undefined)
    return undefined;
  // A fourth value that isn't a number is a mistake, not a colour without alpha.
  if (values.length === 4 && alpha === undefined) return undefined;
  return { red, green, blue, alpha };
}

/** `PlayEffect Red`, `PlayEffect Red Temp`, or `PlayEffect None` → `"off"`: no beam. */
export function readPlayEffect(tail: string): Beam | "off" | undefined {
  const values = readValues(tail);
  if (values?.length !== 1 && values?.length !== 2) return undefined;
  const [first, second] = values;
  if (values.length === 1 && !first.quoted && first.text === "None")
    return "off";
  const colour = readWord(first, EFFECT_COLOURS);
  if (!colour) return undefined;
  if (values.length === 1) return { colour, temporary: false };
  return readWord(second, ["Temp"]) ? { colour, temporary: true } : undefined;
}

/** `MinimapIcon 0 Red Circle`, or `MinimapIcon -1` → `"off"`: no icon. */
export function readMinimapIcon(tail: string): Icon | "off" | undefined {
  const values = readValues(tail);
  if (values?.length === 1)
    return !values[0].quoted && values[0].text === "-1" ? "off" : undefined;
  if (values?.length !== 3) return undefined;
  const size = readWord(values[0], ["0", "1", "2"]);
  const colour = readWord(values[1], EFFECT_COLOURS);
  const shape = readWord(values[2], ICON_SHAPES);
  if (!size || !colour || !shape) return undefined;
  return { size: Number(size) as Icon["size"], colour, shape };
}

/** The values of a line, each one a number or a word written without quotes. */
function bareValues(...values: readonly (string | number)[]): Value[] {
  return values.map((value) => bare(String(value)));
}

/** 45 → the values of `SetFontSize 45`. */
export function fontSizeValues(size: number): Value[] {
  return bareValues(size);
}

/** A colour → the values of its line: three numbers, and the alpha when the colour has one. */
export function colourValues({ red, green, blue, alpha }: Colour): Value[] {
  return alpha === undefined
    ? bareValues(red, green, blue)
    : bareValues(red, green, blue, alpha);
}

/** A beam → the values of `PlayEffect Red Temp`; `"off"` → those of `PlayEffect None`. */
export function playEffectValues(beam: Beam | "off"): Value[] {
  if (beam === "off") return bareValues("None");
  return beam.temporary
    ? bareValues(beam.colour, "Temp")
    : bareValues(beam.colour);
}

/** An icon → the values of `MinimapIcon 0 Red Circle`; `"off"` → those of `MinimapIcon -1`. */
export function minimapIconValues(icon: Icon | "off"): Value[] {
  return icon === "off"
    ? bareValues(-1)
    : bareValues(icon.size, icon.colour, icon.shape);
}
