// The cubes of the background (docs/branding.md, Principles), their measures and their geometry: a
// honeycomb whose hexagons each hold three lines, which make a cube of it. The lines at rest are
// one SVG pattern (src/components/cubes.astro), and the fluid that runs along them under a mouse
// (src/scripts/cubes-fluid.ts) needs the corners and the edges in sight. Both are computed here,
// from the same measures, so that the light falls on the lines.

/** The side of a cube, in pixels. */
export const SIDE = 25;

/** The width of a cube, which stands on a corner of its hexagon. */
const ACROSS = SIDE * Math.sqrt(3);

/**
 * What repeats: a cube, and the parts in sight of the four around its lower corner. A line on the
 * side of the pattern is drawn on both, since each one shows half of it.
 */
export const PATTERN = {
  width: ACROSS,
  height: SIDE * 3,
  path:
    // The hexagon, and the edge under it.
    `M${ACROSS / 2} ${SIDE * 3}V${SIDE * 2}L0 ${SIDE * 1.5}V${SIDE / 2}` +
    `L${ACROSS / 2} 0L${ACROSS} ${SIDE / 2}V${SIDE * 1.5}L${ACROSS / 2} ${SIDE * 2}` +
    // The three lines of its cube, then those of the cubes on its lower left and lower right.
    `V${SIDE}L0 ${SIDE / 2}V0M${ACROSS / 2} ${SIDE}L${ACROSS} ${SIDE / 2}V0` +
    `M0 ${SIDE * 3}V${SIDE * 2.5}L${ACROSS / 2} ${SIDE * 2}L${ACROSS} ${SIDE * 2.5}V${SIDE * 3}`,
};

export interface Corner {
  x: number;
  y: number;
  /** The corners at the other end of its edges, as indexes. */
  near: number[];
}

export interface Cubes {
  corners: Corner[];
  /** The two corners of each edge, as indexes. */
  edges: [number, number][];
}

/** The six corners each repeat of the pattern brings, in widths and in sides from its origin. */
const OWN = {
  left: [0, 0.5],
  top: [0.5, 0],
  low: [0, 1.5],
  bottom: [0.5, 2],
  /** The middle of its cube, and of the one on its lower left. */
  middle: [0.5, 1],
  lowMiddle: [0, 2.5],
} as const;

/** The corners and the edges of the cubes in a zone of this size, and just around it. */
export const cubes = (width: number, height: number): Cubes => {
  const corners: Corner[] = [];
  const edges: [number, number][] = [];
  const known = new Map<string, number | undefined>();

  // The index of a corner, or nothing when it is out of sight.
  const corner = (column: number, row: number, name: keyof typeof OWN) => {
    const key = `${column},${row},${name}`;
    if (known.has(key)) return known.get(key);
    const [dx, dy] = OWN[name];
    const [x, y] = [(column + dx) * ACROSS, row * PATTERN.height + dy * SIDE];
    const inSight =
      x >= -SIDE && y >= -SIDE && x <= width + SIDE && y <= height + SIDE;
    const index = inSight ? corners.push({ x, y, near: [] }) - 1 : undefined;
    known.set(key, index);
    return index;
  };

  const join = (a: number | undefined, b: number | undefined) => {
    if (a === undefined || b === undefined) return;
    edges.push([a, b]);
    corners[a]!.near.push(b);
    corners[b]!.near.push(a);
  };

  for (let row = -1; row <= height / PATTERN.height + 1; row++) {
    for (let column = -1; column <= width / ACROSS + 1; column++) {
      const left = corner(column, row, "left");
      const top = corner(column, row, "top");
      const low = corner(column, row, "low");
      const bottom = corner(column, row, "bottom");
      const middle = corner(column, row, "middle");
      const lowMiddle = corner(column, row, "lowMiddle");
      const nextLeft = corner(column + 1, row, "left");
      // The hexagon, and the edge under it.
      join(left, top);
      join(top, nextLeft);
      join(left, low);
      join(low, bottom);
      join(bottom, corner(column + 1, row, "low"));
      join(bottom, corner(column, row + 1, "top"));
      // The three lines of each cube.
      join(middle, left);
      join(middle, nextLeft);
      join(middle, bottom);
      join(lowMiddle, bottom);
      join(lowMiddle, corner(column - 1, row, "bottom"));
      join(lowMiddle, corner(column, row + 1, "left"));
    }
  }
  return { corners, edges };
};
