// The torch of the titles: dark at the foot of the screen, lit and in place where one reads, for
// every title of the page, the last ones included.
import { describe, expect, it } from "vitest";
import {
  ARRIVED,
  follow,
  heightOnScreen,
  letterLight,
  wayLeft,
  weaponShift,
  weaponShown,
} from "./title-torch";

const SCREEN = { screenHeight: 800, below: 2000 };
const LINE = 660;
/** The middles of the letters of a title, from the first to the last. */
const LETTERS = [9, 60, 120, 180, 240];

describe("the height of a title on the screen", () => {
  it("goes from the foot to the top, and stays there", () => {
    const at = (top: number) => heightOnScreen({ ...SCREEN, top, height: 40 });
    expect(at(1200)).toBe(0);
    expect(at(780)).toBe(0);
    expect(at(380)).toBe(0.5);
    expect(at(-20)).toBe(1);
    expect(at(-900)).toBe(1);
  });

  it("is enough at the end of the page for a title that can’t go higher", () => {
    const at = (top: number, below: number) =>
      heightOnScreen({ screenHeight: 800, top, height: 40, below });
    expect(at(700, 260)).toBeCloseTo(0.1);
    expect(at(700, 130)).toBeCloseTo(ARRIVED / 2);
    expect(at(700, 0)).toBe(ARRIVED);
    // Never lower than where it is, and nothing for a title still under the screen.
    expect(at(180, 0)).toBe(0.75);
    expect(at(800, 0)).toBe(0);
  });
});

describe("the weapon", () => {
  it("waits on the right, unseen, and is in its place from 40 % of the screen", () => {
    expect(wayLeft(0)).toBe(1);
    expect(weaponShown(1)).toBe(0);
    expect(weaponShift(1, LINE)).toBeGreaterThan(LINE);
    for (const onScreen of [ARRIVED, 0.7, 1]) {
      expect(wayLeft(onScreen)).toBe(0);
      expect(weaponShift(wayLeft(onScreen), LINE)).toBe(0);
      expect(weaponShown(wayLeft(onScreen))).toBe(1);
    }
  });
});

describe("the letters", () => {
  it("are all dark before the weapon comes, and all white once it is there", () => {
    for (const x of LETTERS) {
      expect(letterLight(x, 1, LINE)).toEqual({ lit: 0, warm: 0 });
      expect(letterLight(x, 0, LINE)).toEqual({ lit: 1, warm: 0 });
    }
  });

  it("turn warm, then white, from the last to the first, and never dim again", () => {
    const whiteAt = LETTERS.map((x) => {
      let before = 0;
      let warmest = 0;
      let white = 0;
      for (let step = 0; step <= 1000; step++) {
        const { lit, warm } = letterLight(x, 1 - step / 1000, LINE);
        expect(lit).toBeGreaterThanOrEqual(before);
        before = lit;
        warmest = Math.max(warmest, warm);
        if (lit < 1) white = step;
      }
      expect(warmest).toBeGreaterThan(0.95);
      return white;
    });
    expect(whiteAt).toEqual([...whiteAt].sort((a, b) => b - a));
    expect(new Set(whiteAt).size).toBe(LETTERS.length);
  });
});

it("keeps the values tuned on the mock-up", () => {
  // Worked out with the formulas of docs/mockups/home/js/headings.js.
  expect(weaponShift(0.8, LINE)).toBeCloseTo(660);
  expect(weaponShown(0.8)).toBeCloseTo(0.6);
  const light = letterLight(180, 0.3, LINE);
  expect(light.lit).toBeCloseTo(0.504, 3);
  expect(light.warm).toBeCloseTo(0.951, 3);
});

describe("the delay on the scroll", () => {
  const after = (milliseconds: number, rate: number) => {
    let at = 0;
    for (let frame = 0; frame < (milliseconds * rate) / 1000; frame++)
      at = follow(at, 1, 1000 / rate);
    return at;
  };

  it("is the same on every screen: 95 % of the way in 105 ms", () => {
    for (const rate of [60, 120, 240])
      expect(after(100, rate)).toBeCloseTo(after(100, 1000), 5);
    expect(after(105, 1000)).toBeCloseTo(0.95, 2);
  });

  it("ends in its place, and starts from where it is", () => {
    expect(follow(0, 1, 1000)).toBe(1);
    expect(follow(1, 0, 1000)).toBe(0);
    expect(follow(0.2, 1, 0)).toBeCloseTo(0.2);
  });
});
