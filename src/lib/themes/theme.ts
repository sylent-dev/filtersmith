// What a theme is: its colours, one file per theme (dark-fantasy.ts, ink-and-vellum.ts,
// grimoire.ts), and what the three share: the font scale and the beams (specs.md, The themes).
// The preview of the site and the generator both read these values; apply.ts writes them on a
// parsed filter.
import type { Rarity } from "../parser/rarity";
import type { Beam, Colour, EffectColour } from "../parser/style";
import type { Row } from "./rows";

/** A colour as the design writes it: `#f0dfb4`, six hexadecimal digits in small letters. */
export type Hex = `#${string}`;

/** The look of a row: the three colours of the label of an item. */
export interface RowColours {
  readonly text: Hex;
  readonly background: Hex;
  readonly border: Hex;
}

/** The rarities of a piece of gear the themes have a text colour for; a unique has its own row. */
export type GearRarity = Exclude<Rarity, "Unique">;

/** The names of the themes, in the order the questionnaire shows them (themes.ts, `THEMES`). */
export const THEME_IDS = [
  "dark-fantasy",
  "ink-and-vellum",
  "grimoire",
] as const;

/** The name of a theme in the code and in the answers of the player. */
export type ThemeId = (typeof THEME_IDS)[number];

export interface Theme {
  readonly id: ThemeId;
  readonly rows: Readonly<Record<Row, RowColours>>;
  /**
   * The text of the row `gear` by the rarity of the item, in muted tones: a block of that row
   * gets one of these, or no text colour at all, never `rows.gear.text` (apply.ts).
   */
  readonly gearText: Readonly<Record<GearRarity, Hex>>;
}

const HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/;

/**
 * `#f0dfb4` → the colour of a filter line, with no alpha: the game then uses its default (255,
 * or 240 for a background). It throws for a text that isn't a colour, which only a mistyped
 * theme file can hold: the test of the themes reads every colour of every theme.
 */
export function colourOf(hex: Hex): Colour {
  const match = HEX.exec(hex);
  if (!match) throw new RangeError(`Not a colour of a theme: ${hex}`);
  const [red, green, blue] = match.slice(1).map((byte) => parseInt(byte, 16));
  return { red, green, blue, alpha: undefined };
}

/**
 * The font scale: NeverSink's size to the theme's. It keeps the order of his tiers and pulls
 * the lower ones down, so that rarity reads through size, without growing anything.
 */
const FONT_SCALE: ReadonlyMap<number, number> = new Map([
  [45, 45],
  [42, 40],
  [40, 36],
  [38, 34],
  [35, 32],
  [32, 30],
  [30, 28],
  [26, 26],
  [18, 18],
]);

/**
 * The size the theme writes in place of NeverSink's, or nothing for a size he doesn't write
 * today: the line then stays as it is, and the test of the themes fails on the size.
 */
export function themedFontSize(size: number): number | undefined {
  return FONT_SCALE.get(size);
}

/** The beam of the row `topTier`, which nothing else has: white, and it lasts. */
export const TOP_TIER_BEAM: Beam = { colour: "White", temporary: false };

/** The colour of the one beam of NeverSink's that lasts in the other rows: his best drops. */
export const LASTING_BEAM: EffectColour = "Red";

/**
 * The beam the theme writes in place of NeverSink's, on a block of a row. The top tier has its
 * own. Elsewhere, a lasting beam stays only where his is red, every other one becomes temporary
 * (it flashes when the item drops, then goes out), his lasting white ones included; the colour
 * stays his.
 */
export function themedBeam(beam: Beam, row: Row): Beam {
  if (row === "topTier") return TOP_TIER_BEAM;
  return beam.colour === LASTING_BEAM ? beam : { ...beam, temporary: true };
}
