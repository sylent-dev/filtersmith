// The honeycomb of the background (docs/branding.md, Principles), its measures and its geometry:
// the lines at rest are one SVG pattern (src/components/honeycomb.astro), and the fluid that runs
// along them under a mouse (src/scripts/honeycomb-fluid.ts) needs the corners and the edges in
// sight. Both are computed here, from the same measures, so that the light falls on the lines.

/** The side of a hexagon, in pixels. */
export const SIDE = 18;
/** How far the honeycomb is turned, in degrees, clockwise. */
export const TURN = 15;

/** The width of a hexagon, whose points are at the top and at the bottom. */
const ACROSS = SIDE * Math.sqrt(3);

/** What repeats in the honeycomb: a hexagon and the edge under it; its neighbours draw the rest. */
export const PATTERN = {
  width: ACROSS,
  height: SIDE * 3,
  path:
    `M${ACROSS / 2} ${SIDE * 3}V${SIDE * 2}L0 ${SIDE * 1.5}V${SIDE / 2}` +
    `L${ACROSS / 2} 0L${ACROSS} ${SIDE / 2}V${SIDE * 1.5}L${ACROSS / 2} ${SIDE * 2}`,
};

export interface Corner {
  x: number;
  y: number;
  /** The corners at the other end of its edges, as indexes. */
  near: number[];
}

export interface Honeycomb {
  corners: Corner[];
  /** The two corners of each edge, as indexes. */
  edges: [number, number][];
}

/** The four corners each repeat of the pattern brings, in widths and in sides from its origin. */
const OWN = {
  left: [0, 0.5],
  top: [0.5, 0],
  low: [0, 1.5],
  bottom: [0.5, 2],
} as const;

/** The corners and the edges of the honeycomb in a zone of this size, and just around it. */
export const honeycomb = (width: number, height: number): Honeycomb => {
  const turn = (TURN * Math.PI) / 180;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const corners: Corner[] = [];
  const edges: [number, number][] = [];
  const known = new Map<string, number | undefined>();

  // The index of a corner, or nothing when it is out of sight.
  const corner = (column: number, row: number, name: keyof typeof OWN) => {
    const key = `${column},${row},${name}`;
    if (known.has(key)) return known.get(key);
    const [dx, dy] = OWN[name];
    const [across, down] = [
      (column + dx) * ACROSS,
      row * PATTERN.height + dy * SIDE,
    ];
    const [x, y] = [across * cos - down * sin, across * sin + down * cos];
    const inSight =
      x > -SIDE && y > -SIDE && x < width + SIDE && y < height + SIDE;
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

  // The repeats of the pattern that may be in sight: the four corners of the zone, turned back.
  const zone = [
    [0, 0],
    [width, 0],
    [0, height],
    [width, height],
  ] as const;
  const columns = zone.map(([x, y]) => (x * cos + y * sin) / ACROSS);
  const rows = zone.map(([x, y]) => (y * cos - x * sin) / PATTERN.height);
  const [firstRow, lastRow] = [Math.min(...rows), Math.max(...rows)];
  const [firstColumn, lastColumn] = [
    Math.min(...columns),
    Math.max(...columns),
  ];
  for (let row = Math.floor(firstRow) - 1; row <= lastRow + 1; row++) {
    for (
      let column = Math.floor(firstColumn) - 1;
      column <= lastColumn + 1;
      column++
    ) {
      const left = corner(column, row, "left");
      const top = corner(column, row, "top");
      const low = corner(column, row, "low");
      const bottom = corner(column, row, "bottom");
      join(left, top);
      join(top, corner(column + 1, row, "left"));
      join(left, low);
      join(low, bottom);
      join(bottom, corner(column + 1, row, "low"));
      join(bottom, corner(column, row + 1, "top"));
    }
  }
  return { corners, edges };
};
