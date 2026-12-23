// The torch of the titles of the groups (docs/branding.md, Principles): the scroll brings a weapon
// in from the right, behind the title, and its tip lights the letters as it goes by: dark, then
// warm, then white. Here, where the weapon is and what each letter gets; src/scripts/title-torch.ts
// draws it. The values were tuned on the mock-up (docs/mockups/home/js/headings.js).

/** Where the weapon has arrived, from 0 (the foot of the screen) to 1 (its top): a little under
    the middle, where one starts reading. */
export const ARRIVED = 0.4;
/** From how far of the end of the page the last titles are brought in, in pixels. */
const END_OF_PAGE = 260;
/** How far the weapon starts from its place, for the width of the title's line. */
const START = 1.25;
/** How far past the start of the line the light goes, for the first letter to be white too. */
const PAST = 190;
/** The length over which a letter is lit once the tip has reached it. */
const FADE = 130;

/** How late the weapon is on the scroll, in milliseconds, so that a wheel doesn't make it jump: it
    makes 95 % of its way in three times that. As the owner saw it on their screen, at 165 Hz. */
const DELAY = 35;
/** Under this distance, the weapon is where it must be. */
const CLOSE = 0.0006;

/** Where a title is on the screen, in pixels. */
export interface TitlePlace {
  top: number;
  height: number;
  screenHeight: number;
  /** What is left to scroll under the screen. */
  below: number;
}

/** How high the title is on the screen, from 0 (its foot, or under it) to 1 (its top). */
export function heightOnScreen(place: TitlePlace): number {
  const { top, height, screenHeight, below } = place;
  const raised = 1 - (top + height / 2) / screenHeight;
  // At the end of the page, a title that can't go higher arrives all the same.
  const atTheEnd = top < screenHeight ? ARRIVED * (1 - below / END_OF_PAGE) : 0;
  return Math.min(1, Math.max(0, raised, atTheEnd));
}

/** What is left of the way of the weapon: 1 when it waits on the right, 0 in its place. */
export const wayLeft = (onScreen: number): number =>
  Math.max(0, 1 - onScreen / ARRIVED);

/** How far the weapon is from its place, in pixels, for the width of the title's line. */
export const weaponShift = (left: number, lineWidth: number): number =>
  left * lineWidth * START;

/** How much of the weapon shows, from 0 to 1. */
export const weaponShown = (left: number): number =>
  Math.min(1, (1 - left) * 3);

/** The light of a letter whose middle is `x` pixels from the start of the line, from 0 to 1. */
export function letterLight(
  x: number,
  left: number,
  lineWidth: number,
): { lit: number; warm: number } {
  const tip = weaponShift(left, lineWidth) - (1 - left) * PAST;
  const passed = (x - tip) / FADE;
  return {
    lit: Math.min(1, Math.max(0, passed)),
    // The warmth goes once the weapon is in its place.
    warm: left > 0 ? Math.max(0, 1 - Math.abs(passed - 0.45) / 1.1) : 0,
  };
}

/**
 * Where the weapon is after `elapsed` milliseconds, on its way from a height on the screen to
 * another: counted in time, not in frames, so that it is as late on every screen.
 */
export function follow(from: number, to: number, elapsed: number): number {
  const next = to + (from - to) * Math.exp(-elapsed / DELAY);
  return Math.abs(to - next) < CLOSE ? to : next;
}
