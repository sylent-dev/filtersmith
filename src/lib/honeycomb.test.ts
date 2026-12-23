// The geometry of the honeycomb: the light must fall on the lines of the SVG pattern, everywhere in
// the zone, and spread from each corner to its three neighbours.
import { describe, expect, it } from "vitest";
import { honeycomb, PATTERN, SIDE, TURN } from "./honeycomb";

const [width, height] = [640, 360];
const { corners, edges } = honeycomb(width, height);

/** A point of the page in the axes of the pattern, before it is turned. */
const turnedBack = ({ x, y }: { x: number; y: number }) => {
  const turn = (-TURN * Math.PI) / 180;
  return {
    x: x * Math.cos(turn) - y * Math.sin(turn),
    y: x * Math.sin(turn) + y * Math.cos(turn),
  };
};

/** The lines of the pattern, from its path (M, L and V only). */
const lines = () => {
  const points: { x: number; y: number }[] = [];
  for (const [, command, numbers] of PATTERN.path.matchAll(
    /([MLV])([\d. ]+)/g,
  )) {
    const values = numbers!.trim().split(" ").map(Number);
    points.push(
      command === "V"
        ? { x: points.at(-1)!.x, y: values[0]! }
        : { x: values[0]!, y: values[1]! },
    );
  }
  return points.slice(1).map((to, index) => ({ from: points[index]!, to }));
};

/** Whether a point lies on a line of the pattern, wherever it repeats. */
const onPattern = (point: { x: number; y: number }) => {
  const back = turnedBack(point);
  const [column, row] = [
    Math.floor(back.x / PATTERN.width),
    Math.floor(back.y / PATTERN.height),
  ];
  return lines().some(({ from, to }) =>
    [-1, 0, 1].some((right) =>
      [-1, 0, 1].some((down) => {
        const x = back.x - (column + right) * PATTERN.width;
        const y = back.y - (row + down) * PATTERN.height;
        const past =
          Math.hypot(x - from.x, y - from.y) + Math.hypot(x - to.x, y - to.y);
        return past - Math.hypot(to.x - from.x, to.y - from.y) < 0.001;
      }),
    ),
  );
};

describe("honeycomb", () => {
  it("draws edges as long as the side of a hexagon, each one once", () => {
    for (const [a, b] of edges) {
      const [from, to] = [corners[a]!, corners[b]!];
      expect(Math.hypot(from.x - to.x, from.y - to.y)).toBeCloseTo(SIDE);
    }
    const names = edges.map((edge) => edge.toSorted((a, b) => a - b).join());
    expect(new Set(names).size).toBe(edges.length);
  });

  it("lays every edge on a line of the pattern", () => {
    const middles = edges.map(([a, b]) => ({
      x: (corners[a]!.x + corners[b]!.x) / 2,
      y: (corners[a]!.y + corners[b]!.y) / 2,
    }));
    expect(middles.filter((middle) => !onPattern(middle))).toEqual([]);
  });

  it("gives three neighbours to every corner of the zone", () => {
    const inside = corners.filter(
      ({ x, y }) => x >= 0 && y >= 0 && x <= width && y <= height,
    );
    expect(inside.every(({ near }) => near.length === 3)).toBe(true);
    // Two corners for each hexagon, whose surface is 3√3/2 × the side squared.
    const expected = (width * height * 4) / (3 * Math.sqrt(3) * SIDE ** 2);
    expect(Math.abs(inside.length / expected - 1)).toBeLessThan(0.05);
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
      honeycomb(0, 0).corners.every(({ x, y }) => Math.hypot(x, y) < SIDE * 2),
    ).toBe(true);
  });
});
