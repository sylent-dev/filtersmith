// The background: cubes of thin lines (chosen by the owner on 2026-12-27), and the fluid of Exile Market
// (its src/lib/grid-fluid.ts, written for squares) running along its edges. Each corner holds some
// energy; a mouse pours energy into the corners around it, more as it moves faster; the energy
// spreads to the next corners and fades out in about a second, and each edge glows with the energy of
// its two ends. A mouse only, and never with reduced motion.
const CUBES = { side: 25, strength: 9, reach: 50 };

// The lines themselves are one SVG pattern: no image to load, and nothing to run without a mouse.
const cubes = (id) => `<div class="fs-cubes" aria-hidden="true"><svg><defs><pattern id="${id}" patternUnits="userSpaceOnUse"><path fill="none" stroke="#fff"></path></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"></rect></svg><canvas></canvas></div>`;

let fluids = [];
function drawCubes() {
  const { side, strength } = CUBES;
  const width = side * Math.sqrt(3);
  for (const pattern of document.querySelectorAll(".fs-cubes pattern")) {
    pattern.setAttribute("width", width);
    pattern.setAttribute("height", side * 3);
    // The hexagon in the middle of the pattern and the edge under it, the three lines of its cube, then
    // those of the cubes around its lower corner.
    const [half, at] = [width / 2, (sides) => side * sides];
    pattern.firstChild.setAttribute("d", `M${half} ${at(3)}V${at(2)}L0 ${at(1.5)}V${at(0.5)}L${half} 0L${width} ${at(0.5)}V${at(1.5)}L${half} ${at(2)}V${at(1)}L0 ${at(0.5)}V0M${half} ${at(1)}L${width} ${at(0.5)}V0M0 ${at(3)}V${at(2.5)}L${half} ${at(2)}L${width} ${at(2.5)}V${at(3)}`);
    pattern.firstChild.setAttribute("stroke-opacity", strength / 100);
  }
  for (const fluid of fluids) fluid.stop();
  fluids = matchMedia("(prefers-reduced-motion: reduce)").matches ? [] : [...document.querySelectorAll(".fs-cubes canvas")].map(cubesFluid);
}

function cubesFluid(canvas) {
  const context = canvas.getContext("2d");
  const { side, reach } = CUBES;
  const across = side * Math.sqrt(3);
  const colour = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim();
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16));
  let width = 0, height = 0, corners = [], edges = [], energy = new Float32Array(0), next = energy, running = false, last = null;

  // The corners and the edges in sight.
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
      const [dx, dy] = [[0, 0.5], [0.5, 0], [0, 1.5], [0.5, 2], [0.5, 1], [0, 2.5]][kind];
      const place = { x: (column + dx) * across, y: (row * 3 + dy) * side, near: [] };
      const inside = place.x >= -side && place.y >= -side && place.x <= width + side && place.y <= height + side;
      known.set(key, inside ? corners.push(place) - 1 : -1);
      return known.get(key);
    };
    const join = (a, b) => {
      if (a < 0 || b < 0) return;
      edges.push([a, b]);
      corners[a].near.push(b);
      corners[b].near.push(a);
    };
    for (let row = -1; row <= height / (side * 3) + 1; row++) {
      for (let column = -1; column <= width / across + 1; column++) {
        const [left, top, low, bottom, middle, lowMiddle] = [0, 1, 2, 3, 4, 5].map((kind) => corner(column, row, kind));
        join(left, top);
        join(top, corner(column + 1, row, 0));
        join(left, low);
        join(low, bottom);
        join(bottom, corner(column + 1, row, 2));
        join(bottom, corner(column, row + 1, 1));
        for (const end of [left, corner(column + 1, row, 0), bottom]) join(middle, end);
        for (const end of [bottom, corner(column - 1, row, 3), corner(column, row + 1, 0)]) join(lowMiddle, end);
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
    // A soft wide stroke for the glow, then the thin line itself, on the line of the cubes.
    for (const [lineWidth, alpha] of [[4, 0.22], [1, 1]]) {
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
