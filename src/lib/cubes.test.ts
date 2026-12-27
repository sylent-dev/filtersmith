// The geometry of the cubes: the light must fall on the lines of the SVG pattern, everywhere in the
// zone, on every one of them, and spread from each corner to its neighbours.
import { describe, expect, it } from "vitest";
import { cubes, PATTERN, SIDE } from "./cubes";

const [width, height] = [640, 360];
const { corners, edges } = cubes(width, height);

interface Point {
  x: number;
  y: number;
}
interface Line {
  from: Point;
  to: Point;
}

/** The lines of the pattern, from its path (M, L and V only). */
const LINES = [...PATTERN.path.matchAll(/([MLV])([\d. ]+)/g)].reduce<{
  at: Point;
  lines: Line[];
}>(
  ({ at, lines }, [, command, numbers]) => {
    const values = numbers!.trim().split(" ").map(Number);
    const to =
      command === "V"
        ? { x: at.x, y: values[0]! }
        : { x: values[0]!, y: values[1]! };
    return {
      at: to,
      lines: command === "M" ? lines : [...lines, { from: at, to }],
    };
  },
  { at: { x: 0, y: 0 }, lines: [] },
).lines;

/** Whether a point lies on a line, one of its two halves included. */
const isOn = (point: Point, { from, to }: Line) =>
  Math.hypot(point.x - from.x, point.y - from.y) +
    Math.hypot(point.x - to.x, point.y - to.y) -
    Math.hypot(to.x - from.x, to.y - from.y) <
  0.001;

/** Whether a point lies on a line of the pattern, wherever it repeats. */
const onPattern = ({ x, y }: Point) => {
  const column = Math.floor(x / PATTERN.width);
  const row = Math.floor(y / PATTERN.height);
  return [-1, 0, 1].some((right) =>
    [-1, 0, 1].some((down) => {
      const inPattern = {
        x: x - (column + right) * PATTERN.width,
        y: y - (row + down) * PATTERN.height,
      };
      return LINES.some((line) => isOn(inPattern, line));
    }),
  );
};

/** The two corners of each edge. */
const EDGES: Line[] = edges.map(([a, b]) => ({
  from: corners[a]!,
  to: corners[b]!,
}));

/** Points all along a line: its middle alone would let a line too short go by. */
const along = ({ from, to }: Line) =>
  [0.1, 0.3, 0.5, 0.7, 0.9].map((part) => ({
    x: from.x + (to.x - from.x) * part,
    y: from.y + (to.y - from.y) * part,
  }));

describe("the cubes", () => {
  it("draws edges as long as the side of a cube, each one once", () => {
    for (const { from, to } of EDGES) {
      expect(Math.hypot(from.x - to.x, from.y - to.y)).toBeCloseTo(SIDE);
    }
    const names = edges.map((edge) => edge.toSorted((a, b) => a - b).join());
    expect(new Set(names).size).toBe(edges.length);
  });

  it("lays every edge on a line of the pattern", () => {
    expect(EDGES.flatMap(along).filter((one) => !onPattern(one))).toEqual([]);
  });

  it("lights every line of the pattern, wherever it repeats", () => {
    for (let column = 1; column < 5; column++)
      for (let row = 1; row < 3; row++)
        for (const { x, y } of LINES.flatMap(along)) {
          const point = {
            x: x + column * PATTERN.width,
            y: y + row * PATTERN.height,
          };
          expect(EDGES.some((edge) => isOn(point, edge))).toBe(true);
        }
  });

  it("draws a line on one side of the pattern on the other side too", () => {
    // Each side cuts it in half: without the other half, it would be thinner than the rest.
    const on = (side: number) =>
      LINES.filter(({ from, to }) => from.x === side && to.x === side)
        .map(({ from, to }) => [from.y, to.y].toSorted((a, b) => a - b).join())
        .toSorted();
    expect(on(0)).toHaveLength(3);
    expect(on(PATTERN.width)).toEqual(on(0));
  });

  it("gives three or six neighbours to every corner of the zone", () => {
    const inside = corners.filter(
      ({ x, y }) => x >= 0 && y >= 0 && x <= width && y <= height,
    );
    const withNear = (count: number) =>
      inside.filter(({ near }) => near.length === count).length;
    expect(withNear(3) + withNear(6)).toBe(inside.length);
    // Six corners for each repeat of the pattern, one in three where the lines of six faces meet.
    const repeats = (width * height) / (PATTERN.width * PATTERN.height);
    expect(Math.abs(inside.length / (repeats * 6) - 1)).toBeLessThan(0.1);
    expect(Math.abs(withNear(6) / (repeats * 2) - 1)).toBeLessThan(0.1);
  });

  it("spreads from each corner to the other end of its edges", () => {
    const ends = edges.flatMap(([a, b]) => [`${a},${b}`, `${b},${a}`]);
    const spreads = corners.flatMap(({ near }, a) =>
      near.map((b) => `${a},${b}`),
    );
    expect(spreads.toSorted()).toEqual(ends.toSorted());
  });

  it("holds nothing far from an empty zone", () => {
    expect(
      cubes(0, 0).corners.every(({ x, y }) => Math.hypot(x, y) < SIDE * 2),
    ).toBe(true);
  });
});
