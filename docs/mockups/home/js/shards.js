// The burst of shards of Exile Market behind the first screen, one in five in beige: octahedra
// drawn on a plain 2D canvas, about 1 KB compressed where its Three.js weighs 132 KB. They leave the
// centre when the page is shown and at each download, then drift; still with reduced motion.
(() => {
  const canvas = document.querySelector(".fs-shards");
  const context = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const POINTS = [[1, 0, 0], [-1, 0, 0], [0, 1.25, 0], [0, -1.25, 0], [0, 0, 1], [0, 0, -1]];
  const FACES = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]];
  const LIGHT = [0.38, -0.56, 0.74];
  const count = innerWidth < 720 ? 34 : 110;
  // A fixed seed: the same picture at each visit, and no shard hides the title by chance.
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const shards = Array.from({ length: count }, (_, index) => {
    const angle = random() * Math.PI * 2;
    const far = 0.3 + 0.75 * Math.sqrt(random());
    return { x: Math.cos(angle) * far, y: Math.sin(angle) * far, size: 3 + 24 * random() ** 4, spin: [random() - 0.5, random() - 0.5], turn: random() * 6, beige: index % 5 === 0 };
  });
  let startedAt = 0;
  let frame = 0;
  let accent = [224, 201, 166];
  const readAccent = () => {
    context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim();
    accent = [1, 3, 5].map((start) => parseInt(context.fillStyle.slice(start, start + 2), 16));
  };

  function draw(now) {
    frame = 0;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.5);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    startedAt ||= now;
    const out = still.matches ? 1 : 1 - Math.exp((-3.4 * (now - startedAt)) / 1000);
    const time = still.matches ? 0 : now / 1000;
    for (const [index, shard] of shards.entries()) {
      const centreX = width / 2 + shard.x * out * width * 0.56;
      const centreY = height * 0.45 + shard.y * out * height * 0.62 + Math.sin(time / 2.4 + index) * 5;
      const [a, b] = [shard.turn + time * shard.spin[0], shard.turn * 2 + time * shard.spin[1]];
      const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
      const points = POINTS.map(([x, y, z]) => {
        const across = x * ca + z * sa;
        const deep = z * ca - x * sa;
        return [across, y * cb - deep * sb, y * sb + deep * cb];
      });
      // Behind the title and its line, the shards are dimmed.
      const middle = Math.abs(centreX - width / 2) < width * 0.33 ? 0.22 : 1;
      for (const [i, j, k] of FACES) {
        const [p, q, r] = [points[i], points[j], points[k]];
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
        const v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        let normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const length = Math.hypot(...normal);
        // The normal points outwards, whatever the order of the corners.
        const outwards = normal[0] * p[0] + normal[1] * p[1] + normal[2] * p[2] < 0 ? -1 : 1;
        normal = normal.map((value) => (value / length) * outwards);
        if (normal[2] <= 0) continue;
        const lit = 0.2 + 0.8 * Math.max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]);
        const colour = (shard.beige ? accent : [255, 255, 255]).map((value) => Math.round(value * lit));
        context.fillStyle = `rgba(${colour}, ${middle})`;
        context.beginPath();
        for (const point of [p, q, r]) context.lineTo(centreX + point[0] * shard.size, centreY + point[1] * shard.size);
        context.fill();
      }
    }
    if (!still.matches && !document.hidden && canvas.getBoundingClientRect().bottom > 0) ask();
  }
  const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
  window.burst = () => { startedAt = 0; ask(); };
  addEventListener("fs-update", () => { readAccent(); ask(); });
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  document.addEventListener("visibilitychange", ask);
  readAccent();
  ask();
})();
