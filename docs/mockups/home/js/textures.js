// The textures compared for the background (owner, 2026-12-27), before one takes the place of the
// honeycomb or not. Each one is a cell that repeats: its size, its points, and its lines from one
// point to another, the second one in the cell `right` and `down` of the first; `light` marks the
// thin lines of the graph paper. Its unit is the size chosen, the side of a hexagon. The pattern and
// the light of the mouse are both drawn from it (hexagons.js).
const R3 = Math.sqrt(3);
const scaled = (factor, { cell, points, lines }) => ({ cell: cell.map((side) => side * factor), points: points.map((point) => point.map((side) => side * factor)), lines });
const HONEYCOMB = { cell: [R3, 3], points: [[0, 0.5], [R3 / 2, 0], [0, 1.5], [R3 / 2, 2]], lines: [[0, 1], [1, 0, 1, 0], [0, 2], [2, 3], [3, 2, 1, 0], [3, 1, 0, 1]] };

// A curve is a row of short lines: `count` of them, from one angle to another, in turns.
function curve(shape, [x, y], radius, from, to, count, ends = []) {
  const first = shape.points.length;
  const isRing = to - from === 1;
  const inside = [];
  for (let step = isRing ? 0 : 1; step < count; step++) {
    const angle = (from + ((to - from) * step) / count) * 2 * Math.PI;
    inside.push([x + radius * Math.cos(angle), y + radius * Math.sin(angle)]);
  }
  shape.points.push(...inside);
  for (let index = 1; index < inside.length; index++) shape.lines.push([first + index - 1, first + index]);
  if (isRing) shape.lines.push([first + inside.length - 1, first]);
  else {
    const [[start, right, down], [end, endRight, endDown]] = ends;
    shape.lines.push([first, start, right, down], [first + inside.length - 1, end, endRight, endDown]);
  }
}

const TEXTURES = {
  hexagons: { label: "1 Hexagons", shape: () => HONEYCOMB },
  squares: { label: "2 Squares", shape: () => scaled(1.6, { cell: [1, 1], points: [[0, 0]], lines: [[0, 0, 1, 0], [0, 0, 0, 1]] }) },
  graph: {
    label: "3 Graph paper",
    shape: ({ count }) => {
      const points = [], lines = [];
      for (let row = 0; row < count; row++) for (let column = 0; column < count; column++) {
        const here = points.push([column, row]) - 1;
        const isLast = [column === count - 1, row === count - 1];
        lines.push([here, isLast[0] ? row * count : here + 1, isLast[0] ? 1 : 0, 0, row === 0 ? "" : "light"]);
        lines.push([here, isLast[1] ? column : here + count, 0, isLast[1] ? 1 : 0, column === 0 ? "" : "light"]);
      }
      return scaled(0.55, { cell: [count, count], points, lines });
    },
  },
  triangles: { label: "4 Triangles", shape: () => scaled(1.9, { cell: [1, R3], points: [[0, 0], [0.5, R3 / 2]], lines: [[0, 0, 1, 0], [1, 1, 1, 0], [0, 1], [0, 1, -1, 0], [1, 0, 0, 1], [1, 0, 1, 1]] }) },
  diamonds: { label: "5 Diamonds", shape: () => scaled(1.7, { cell: [1, 1.7], points: [[0.5, 0], [0, 0.85]], lines: [[0, 1], [0, 1, 1, 0], [1, 0, 0, 1], [1, 0, -1, 1]] }) },
  cubes: {
    label: "6 Cubes",
    shape: () => scaled(1.25, { ...HONEYCOMB, points: [...HONEYCOMB.points, [R3 / 2, 1], [0, 2.5]], lines: [...HONEYCOMB.lines, [4, 0], [4, 0, 1, 0], [4, 3], [5, 3], [5, 3, -1, 0], [5, 0, 0, 1]] }),
  },
  stars: {
    label: "7 Stars",
    shape: () => scaled(1.3, { cell: [2, 2 * R3], points: [[1, 0], [0.5, R3 / 2], [1.5, R3 / 2], [0, R3], [0.5, 1.5 * R3], [1.5, 1.5 * R3]], lines: [[1, 2], [2, 1, 1, 0], [4, 5], [5, 4, 1, 0], [0, 1], [0, 2], [1, 3], [2, 3, 1, 0], [3, 4], [3, 5, -1, 0], [4, 0, 0, 1], [5, 0, 0, 1]] }),
  },
  octagons: {
    label: "8 Octagons",
    shape: () => {
      const [side, cut] = [1 + Math.SQRT2, Math.SQRT1_2];
      return scaled(1.1, { cell: [side, side], points: [[cut, 0], [0, cut], [side - cut, 0], [0, side - cut]], lines: [[0, 1], [1, 2, -1, 0], [0, 3, 0, -1], [2, 3, 1, -1], [0, 2], [1, 3]] });
    },
  },
  mail: {
    label: "9 Chain mail",
    shape: () => {
      const shape = { cell: [2, 2], points: [], lines: [] };
      curve(shape, [0.5, 0.5], 0.86, 0, 1, 24);
      curve(shape, [1.5, 1.5], 0.86, 0, 1, 24);
      return scaled(1.15, shape);
    },
  },
  scales: {
    label: "10 Scales",
    shape: () => {
      const shape = { cell: [2, 2], points: [[1, 0], [0, 1]], lines: [] };
      curve(shape, [0, 0], 1, 0, 0.25, 6, [[0, 0, 0], [1, 0, 0]]);
      curve(shape, [0, 0], 1, 0.25, 0.5, 6, [[1, 0, 0], [0, -1, 0]]);
      curve(shape, [1, 1], 1, 0, 0.25, 6, [[1, 1, 0], [0, 0, 1]]);
      curve(shape, [1, 1], 1, 0.25, 0.5, 6, [[0, 0, 1], [1, 0, 0]]);
      return scaled(1.05, shape);
    },
  },
  none: { label: "11 None", shape: () => ({ cell: [4, 4], points: [], lines: [] }) },
};

// The controls of the page of the title (docs/mockups/header.html): what each one changes, its value on the
// site, and its reach. `variable`: a CSS variable of home/css/page.css, set only once it is changed.
const CONTROLS = {
  "Spaces": {
    leadGap: { label: "Title → « Ramasse ce qui compte »", now: 8, min: -10, max: 60, unit: "px", variable: "--lead-gap" },
    discordGap: { label: "« Ramasse ce qui compte » → Discord", now: 20, min: 0, max: 80, unit: "px", variable: "--discord-gap" },
    gameGap: { label: "« Path of Exile 2 » → title", now: 10, min: -10, max: 50, unit: "px", variable: "--game-gap" },
    heroTop: { label: "Header → « Path of Exile 2 »", now: 40, min: 0, max: 140, unit: "px", variable: "--hero-top", computer: true },
    heroBottom: { label: "Discord → « Ton personnage »", now: 48, min: 0, max: 160, unit: "px", variable: "--hero-bottom", computer: true },
  },
  "Texture": {
    turn: { label: "Rotation", now: 15, min: -90, max: 90, unit: "°" },
    size: { label: "Size", now: 18, min: 6, max: 60, unit: "px" },
    stretch: { label: "Stretch, in height", now: 1, min: 0.4, max: 3, step: 0.05, unit: "×" },
    count: { label: "Small squares in a large one", now: 5, min: 2, max: 10, only: "graph" },
    light: { label: "Small squares, strength", now: 45, min: 0, max: 100, unit: "%", only: "graph" },
  },
  "Line and light": {
    strength: { label: "Strength of the lines", now: 9, min: 0, max: 40, unit: "%" },
    thick: { label: "Thickness", now: 1, min: 0.5, max: 4, step: 0.25, unit: "px" },
    cream: { label: "Cream in the lines", now: 0, min: 0, max: 100, step: 5, unit: "%" },
    reach: { label: "Light under the mouse", now: 50, min: 0, max: 160, unit: "px" },
    fadeFrom: { label: "The fade starts at", now: 45, min: 0, max: 100, unit: "%", variable: "--fade-from" },
    fadeUnder: { label: "Goes under the title by", now: 120, min: 0, max: 400, unit: "px", variable: "--fade-under" },
  },
};
const ALL_CONTROLS = Object.assign({}, ...Object.values(CONTROLS));
const ON_THE_SITE = { texture: "hexagons", ...Object.fromEntries(Object.entries(ALL_CONTROLS).map(([name, { now }]) => [name, now])) };
/** The choices an address holds, and those of the site for the rest. */
function lookOf(search) {
  const params = new URLSearchParams(search);
  const look = { ...ON_THE_SITE };
  if (Object.hasOwn(TEXTURES, params.get("texture") ?? "")) look.texture = params.get("texture");
  for (const [name, { min, max }] of Object.entries(ALL_CONTROLS)) {
    const value = params.has(name) ? Number(params.get(name)) : NaN;
    if (Number.isFinite(value)) look[name] = Math.min(max, Math.max(min, value));
  }
  return look;
}
