// The fluid of the honeycomb, after the one of Exile Market (its src/lib/grid-fluid.ts, written for
// squares). Under a mouse, the cream runs along the edges: each corner holds some energy, the
// pointer pours energy into the corners around it, more as it moves faster, the energy spreads to
// the next corners and fades out in about a second, and each edge glows with the energy of its two
// ends. A mouse only, since the fluid follows a pointer that hovers, which a finger or a pen
// doesn't; never with reduced motion.
import { honeycomb, PATTERN, type Honeycomb } from "../lib/honeycomb";

/** How far from the pointer the energy is poured, in pixels. */
const REACH = PATTERN.width * 1.6;

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

/** The pixels of the canvas for each one of the page, twice as many at most. */
const pixelRatio = () => Math.min(devicePixelRatio, 2);

const startFluid = (canvas: HTMLCanvasElement, colour: string) => {
  const context = canvas.getContext("2d");
  if (!context) return;
  let drawing: Honeycomb | undefined;
  let energy = new Float32Array(0);
  let next = new Float32Array(0);
  let running = false;
  let last: { x: number; y: number } | undefined;
  let ratio = 0;
  // The build may shorten a colour (#ffffff to #fff): the canvas gives its six digits back.
  context.fillStyle = colour;
  const opaque = String(context.fillStyle);
  const channels = [1, 3, 5].map((start) =>
    parseInt(opaque.slice(start, start + 2), 16),
  );
  /** The cream at the strength of a corner. */
  const cream = (index: number) =>
    `rgb(${channels.join(" ")} / ${Math.min(1, energy[index]! * 1.3)})`;

  // The honeycomb is only computed once a mouse comes over it, so that it costs nothing on a phone,
  // and again after the zone changed its size, which empties the canvas.
  new ResizeObserver(() => {
    drawing = undefined;
    canvas.width = 0;
  }).observe(canvas);

  const build = () => {
    ratio = pixelRatio();
    const { clientWidth, clientHeight } = canvas;
    canvas.width = Math.round(clientWidth * ratio);
    canvas.height = Math.round(clientHeight * ratio);
    context.scale(ratio, ratio);
    drawing = honeycomb(clientWidth, clientHeight);
    energy = new Float32Array(drawing.corners.length);
    next = new Float32Array(drawing.corners.length);
    return drawing;
  };

  const clear = () =>
    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

  /** Each corner moves towards the mean of its neighbours, then fades a little. */
  const spread = ({ corners }: Honeycomb) => {
    let total = 0;
    corners.forEach(({ near }, index) => {
      let sum = 0;
      for (const other of near) sum += energy[other]!;
      const mean = near.length ? sum / near.length : 0;
      const here = energy[index]!;
      const value = (here + (mean - here) * 0.42) * 0.968;
      next[index] = value < 0.004 ? 0 : value;
      total += next[index]!;
    });
    [energy, next] = [next, energy];
    return total;
  };

  const draw = ({ corners, edges }: Honeycomb) => {
    clear();
    const lit = edges.filter(([a, b]) => energy[a]! + energy[b]! >= 0.02);
    // A soft wide stroke for the glow, then the thin line itself.
    for (const [lineWidth, strength] of [
      [4, 0.22],
      [1, 1],
    ] as const) {
      context.lineWidth = lineWidth;
      context.globalAlpha = strength;
      for (const [a, b] of lit) {
        const [from, to] = [corners[a]!, corners[b]!];
        const line = context.createLinearGradient(from.x, from.y, to.x, to.y);
        line.addColorStop(0, cream(a));
        line.addColorStop(1, cream(b));
        context.strokeStyle = line;
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
      }
    }
  };

  // The loop stops once the fluid is gone, or when the zone has just changed its size: only the
  // pointer starts it again.
  const step = () => {
    running = drawing !== undefined && spread(drawing) > 0.01;
    if (!drawing) return;
    if (!running) return clear();
    draw(drawing);
    requestAnimationFrame(step);
  };

  // Followed over the whole page, since the canvas lies under the content.
  addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
    const box = canvas.getBoundingClientRect();
    const [x, y] = [clientX - box.left, clientY - box.top];
    const over = x >= 0 && y >= 0 && x <= box.width && y <= box.height;
    if (!over || pointerType !== "mouse" || reducedMotion.matches) {
      last = undefined;
      return;
    }
    const moved = last ? Math.hypot(x - last.x, y - last.y) : 0;
    last = { x, y };
    const amount = Math.min(0.9, 0.12 + moved / 60);
    // The window may have moved to a screen of another density, at the same size.
    const current = drawing && ratio === pixelRatio() ? drawing : build();
    current.corners.forEach((corner, index) => {
      const distance = Math.hypot(corner.x - x, corner.y - y);
      if (distance < REACH) {
        energy[index] = Math.min(
          1,
          energy[index]! + amount * (1 - distance / REACH),
        );
      }
    });
    if (!running) requestAnimationFrame(step);
    running = true;
  });
  // The mouse that comes back from outside the window starts afresh, without a jump.
  document.documentElement.addEventListener("pointerleave", () => {
    last = undefined;
  });
};

/** Lays the fluid over every honeycomb of the page (src/components/honeycomb.astro). */
export const startHoneycombFluids = () => {
  const colour = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-accent")
    .trim();
  for (const canvas of document.querySelectorAll<HTMLCanvasElement>(
    ".honeycomb canvas",
  )) {
    startFluid(canvas, colour);
  }
};
