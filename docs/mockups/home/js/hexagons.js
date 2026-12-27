// The background: a texture of thin lines, turned, and the fluid of Exile Market
// (its src/lib/grid-fluid.ts, written for squares) running along them. Each corner holds some
// energy; a mouse pours energy into the corners around it, more as it moves faster; the energy
// spreads to the next corners and fades out in about a second, and each line glows with the energy of
// its two ends. A mouse only, and never with reduced motion.
// The site has the honeycomb; the other textures are compared on docs/mockups/header.html (textures.js).
let look = lookOf(location.search);

// The lines themselves are one SVG pattern: no image to load, and nothing to run without a mouse.
const hexagons = (id) => `<div class="fs-hexagons" aria-hidden="true"><svg><defs><pattern id="${id}" patternUnits="userSpaceOnUse"><path fill="none"></path><path fill="none"></path></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"></rect></svg><canvas></canvas></div>`;

/** The cell of the texture chosen, in pixels. */
function cellOf({ texture, size, stretch, count }) {
  const { cell, points, lines } = TEXTURES[texture].shape({ count });
  const inPixels = ([x, y]) => [x * size, y * size * stretch];
  return { cell: inPixels(cell), points: points.map(inPixels), lines };
}

/** The lines the pattern shows, those of the cells around it too, which may come in. */
function pathOf({ cell: [width, height], points, lines }, kind) {
  let path = "";
  for (const [a, b, right = 0, down = 0, weight = ""] of lines) {
    if (weight !== kind) continue;
    for (const row of [-1, 0, 1]) for (const column of [-1, 0, 1]) {
      const from = [points[a][0] + column * width, points[a][1] + row * height];
      const to = [points[b][0] + (column + right) * width, points[b][1] + (row + down) * height];
      const isOut = [width, height].some((side, axis) => Math.max(from[axis], to[axis]) < -4 || Math.min(from[axis], to[axis]) > side + 4);
      if (!isOut) path += `M${from.map((value) => +value.toFixed(3)).join(" ")}L${to.map((value) => +value.toFixed(3)).join(" ")}`;
    }
  }
  return path;
}

let fluids = [];
function drawHexagons() {
  const { turn, strength, thick, cream, light } = look;
  const shape = cellOf(look);
  for (const [name, { now, variable }] of Object.entries(ALL_CONTROLS)) {
    if (!variable) continue;
    if (look[name] === now) document.documentElement.style.removeProperty(variable);
    else document.documentElement.style.setProperty(variable, `${look[name]}${ALL_CONTROLS[name].unit}`);
  }
  for (const pattern of document.querySelectorAll(".fs-hexagons pattern")) {
    pattern.setAttribute("width", shape.cell[0]);
    pattern.setAttribute("height", shape.cell[1]);
    pattern.setAttribute("patternTransform", `rotate(${turn})`);
    ["", "light"].forEach((kind, index) => {
      const path = pattern.children[index];
      path.setAttribute("d", pathOf(shape, kind));
      path.setAttribute("stroke-opacity", (strength / 100) * (kind ? light / 100 : 1));
      path.setAttribute("stroke-width", thick);
      path.style.stroke = `color-mix(in srgb, var(--color-accent) ${cream}%, #fff)`;
    });
  }
  for (const fluid of fluids) fluid.stop();
  fluids = matchMedia("(prefers-reduced-motion: reduce)").matches || !look.reach || !shape.points.length ? [] : [...document.querySelectorAll(".fs-hexagons canvas")].map((canvas) => hexagonFluid(canvas, shape));
}
/** The page of the title calls this at each move of a control. */
window.setLook = (_, chosen) => { look = { ...ON_THE_SITE, ...chosen }; drawHexagons(); };

function hexagonFluid(canvas, { cell: [across, down], points, lines }) {
  const context = canvas.getContext("2d");
  const { turn, thick, reach } = look;
  const margin = Math.max(across, down);
  const colour = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim();
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16));
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  let width = 0, height = 0, corners = [], edges = [], energy = new Float32Array(0), next = energy, running = false, last = null;

  // The corners and the edges in sight, in the axes of the pattern, then turned as it is.
  function build() {
    const ratio = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    corners = [];
    edges = [];
    const known = new Map();
    const corner = (column, row, kind) => {
      const key = `${column},${row},${kind}`;
      if (known.has(key)) return known.get(key);
      const [x, y] = [column * across + points[kind][0], row * down + points[kind][1]];
      const place = { x: x * cos - y * sin, y: x * sin + y * cos, near: [] };
      const inside = place.x > -margin && place.y > -margin && place.x < width + margin && place.y < height + margin;
      known.set(key, inside ? corners.push(place) - 1 : -1);
      return known.get(key);
    };
    const join = (a, b) => {
      if (a < 0 || b < 0) return;
      edges.push([a, b]);
      corners[a].near.push(b);
      corners[b].near.push(a);
    };
    const back = [[0, 0], [width, 0], [0, height], [width, height]].map(([x, y]) => [(x * cos + y * sin) / across, (y * cos - x * sin) / down]);
    const [columns, rows] = [0, 1].map((axis) => back.map((point) => point[axis]));
    for (let row = Math.floor(Math.min(...rows)) - 1; row <= Math.max(...rows) + 1; row++) {
      for (let column = Math.floor(Math.min(...columns)) - 1; column <= Math.max(...columns) + 1; column++) {
        for (const [a, b, right = 0, below = 0] of lines) join(corner(column, row, a), corner(column + right, row + below, b));
      }
    }
    energy = new Float32Array(corners.length);
    next = new Float32Array(corners.length);
  }
  const watcher = new ResizeObserver(build);
  watcher.observe(canvas);

  function pour(event) {
    const box = canvas.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    if (event.pointerType !== "mouse" || x < 0 || y < 0 || x > box.width || y > box.height) return void (last = null);
    const amount = Math.min(0.9, 0.12 + (last ? Math.hypot(x - last.x, y - last.y) : 0) / 60);
    last = { x, y };
    corners.forEach((place, index) => {
      const distance = Math.hypot(place.x - x, place.y - y);
      if (distance < reach) energy[index] = Math.min(1, energy[index] + amount * (1 - distance / reach));
    });
    if (!running) requestAnimationFrame(step);
    running = true;
  }
  addEventListener("pointermove", pour);

  function step() {
    let total = 0;
    corners.forEach(({ near }, index) => {
      let sum = 0;
      for (const other of near) sum += energy[other];
      const value = (energy[index] + ((near.length ? sum / near.length : 0) - energy[index]) * 0.42) * 0.968;
      next[index] = value < 0.004 ? 0 : value;
      total += next[index];
    });
    [energy, next] = [next, energy];
    context.clearRect(0, 0, width, height);
    // A soft wide stroke for the glow, then the thin line itself, on the line of the honeycomb.
    for (const [lineWidth, alpha] of [[thick + 3, 0.22], [thick, 1]]) {
      context.lineWidth = lineWidth;
      context.globalAlpha = alpha;
      for (const [a, b] of edges) {
        if (energy[a] + energy[b] < 0.02) continue;
        const [from, to] = [corners[a], corners[b]];
        const gradient = context.createLinearGradient(from.x, from.y, to.x, to.y);
        gradient.addColorStop(0, `rgb(${red} ${green} ${blue} / ${Math.min(1, energy[a] * 1.3)})`);
        gradient.addColorStop(1, `rgb(${red} ${green} ${blue} / ${Math.min(1, energy[b] * 1.3)})`);
        context.strokeStyle = gradient;
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
      }
    }
    running = total > 0.01;
    if (running) requestAnimationFrame(step);
    else context.clearRect(0, 0, width, height);
  }
  return { stop() { watcher.disconnect(); removeEventListener("pointermove", pour); energy.fill(0); } };
}
