// The titles of the groups, each with a unique weapon of the game lying behind it, on the same line,
// dimmed under the letters. Twelve ways to bring them in are compared on the viewer, from calm to
// explosive, then three explorations; the one kept will be the only one built. Without motion
// (prefers-reduced-motion), each shows its state at rest at once.
const HEADINGS = {
  glide: { heat: "Normal", name: "Glide", about: "The weapon glides in from the right, the title comes down in a fade." },
  mist: { heat: "Normal", name: "Mist", about: "Both come out of a mist, the letters closing up." },
  engraving: { heat: "Normal", name: "Engraving", about: "The weapon is engraved in beige by a line that crosses the title; the words rise from their baseline." },
  unsheathed: { heat: "High", name: "Unsheathed", about: "The blade is drawn and uncovers the title as its tip goes by, then a glint runs along it." },
  echoes: { heat: "High", name: "Echoes", about: "The weapon arrives with its own ghosts, the letters fall one after the other." },
  scroll: { heat: "High", name: "Scroll", about: "The weapon comes in behind the title with the scroll of the page: your hand moves it." },
  impact: { heat: "Explosive", name: "Impact", about: "Thrown, it hits the title: sparks, a shock wave, the letters blown away then back." },
  slash: { heat: "Explosive", name: "Slash", about: "One cut goes through the title, whose two halves slide apart then close." },
  forge: { heat: "Explosive", name: "Forge", about: "Three blows of the hammer: the title comes out white-hot, cools down, embers rise." },
  honeycomb: { heat: "Exploration", name: "Honeycomb", about: "The weapon is put together cell by cell, on the hexagons of the background." },
  torch: { heat: "Exploration", name: "Torch", about: "In the dark, a torch goes by and lights the weapon; then your mouse holds it." },
  drop: { heat: "Exploration", name: "Loot drop", about: "The weapon drops as loot, its beam lights up, the title is its label on the ground." },
};
const WEAPONS = { loot: "fire", look: "frost", items: "vine", install: "star" };
// The colour of the light each weapon gives (the beam of the loot drop, the sparks of the impact).
const LIGHTS = { fire: "255 140 60", frost: "110 215 205", vine: "160 205 110", star: "240 170 190" };

const stillness = matchMedia("(prefers-reduced-motion: reduce)");

const lettersOf = (words) => words.split(" ").map((word) => `<span class="fs-word"><span>${[...word].map((letter) => `<i>${letter}</i>`).join("")}</span></span>`).join(" ");
/** The title of a group: read whole by a screen reader, its letters drawn apart for the motion.
 * `aside` follows it in the same letters, in grey. */
const heading = (title, weapon = "", variant = headingVariant, aside = "") => `<div class="fs-heading" data-heading="${variant}"${weapon ? ` data-weapon="${weapon}" style="--light:${LIGHTS[weapon]};--weapon-image:url(${new URL(`home/images/blade-${weapon}.webp`, location.href)})"` : ""}>
  ${weapon ? `<div class="fs-weapon" aria-hidden="true"><img src="home/images/blade-${weapon}.webp" alt=""></div>` : ""}<div class="fs-fx" aria-hidden="true"></div>
  <h2><span class="fs-unseen">${title}${aside && ` (${aside})`}</span><span class="fs-letters" aria-hidden="true">${lettersOf(title)}${aside && ` <span class="fs-aside">${lettersOf(aside)}</span>`}</span></h2></div>`;

const EASE = { out: "cubic-bezier(.16, 1, .3, 1)", soft: "cubic-bezier(.22, .8, .3, 1)", back: "cubic-bezier(.3, 1.6, .5, 1)" };

/** What a variant plays with: the parts of one heading, and the means to move them. */
function stage(host) {
  const fx = host.querySelector(".fs-fx");
  const box = host.getBoundingClientRect();
  const letters = [...host.querySelectorAll(".fs-letters i")];
  const kit = {
    host, fx, letters,
    weapon: host.querySelector(".fs-weapon img"),
    title: host.querySelector(".fs-letters"),
    words: [...host.querySelectorAll(".fs-word > span")],
    width: box.width,
    titleWidth: host.querySelector(".fs-letters").getBoundingClientRect().width,
    line: host.querySelector(".fs-word").getBoundingClientRect().height / 2,
    light: LIGHTS[host.dataset.weapon] ?? "236 224 200",
    move(target, frames, options) {
      if (!target) return null;
      const played = target.animate(frames, { fill: "backwards", easing: EASE.out, ...options });
      host.played.push(played);
      return played;
    },
    add(className, style = "", parent = fx) {
      const part = document.createElement("div");
      part.className = className;
      part.style.cssText = style;
      parent.append(part);
      return part;
    },
    /** A canvas over the heading and around it; `draw(context, seconds)` returns false once done. */
    paint(draw, { top = 150, side = 0 } = {}) {
      const canvas = document.createElement("canvas");
      const [width, height] = [box.width + side * 2, box.height + top * 2];
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.cssText = `position:absolute;left:${-side}px;top:${-top}px;width:${width}px;height:${height}px`;
      fx.append(canvas);
      const context = canvas.getContext("2d");
      let start = 0;
      const frame = (now) => {
        if (!canvas.isConnected) return;
        start ||= now;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.clearRect(0, 0, width, height);
        context.translate(side, top);
        if (draw(context, (now - start) / 1000) === false) canvas.remove();
        else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },
  };
  return kit;
}

/** Sparks or embers: `at` seconds after the start, from a point, `rise` upwards or falling. */
function sparks({ paint, light }, bursts, { colour = light } = {}) {
  const all = bursts.flatMap(({ at, x, y, count, speed, angle = Math.PI * 2, towards = -Math.PI / 2, gravity = 620, life = 0.9, wide = 0 }) =>
    Array.from({ length: count }, () => {
      const way = towards + (Math.random() - 0.5) * angle;
      const pace = speed * (0.25 + Math.random() ** 2);
      return { at: at + Math.random() * 0.03, x: x + (Math.random() - 0.5) * wide, y, vx: Math.cos(way) * pace, vy: Math.sin(way) * pace, gravity, life: life * (0.4 + Math.random() * 0.8), size: 0.8 + Math.random() * 1.6 };
    }));
  const end = Math.max(...all.map((spark) => spark.at + spark.life));
  paint((context, time) => {
    context.globalCompositeOperation = "lighter";
    context.lineCap = "round";
    for (const { at, x, y, vx, vy, gravity, life, size } of all) {
      const age = time - at;
      if (age < 0 || age > life) continue;
      const place = (t) => [x + vx * t * (1 - t * 0.35), y + vy * t * (1 - t * 0.35) + (gravity * t * t) / 2];
      const left = 1 - age / life;
      context.strokeStyle = `rgb(${age < 0.09 ? "255 250 235" : colour} / ${left})`;
      context.lineWidth = size * left + 0.3;
      context.beginPath();
      context.moveTo(...place(Math.max(0, age - 0.028)));
      context.lineTo(...place(age));
      context.stroke();
    }
    return time < end;
  }, { side: 40 });
}

const PLAY = {
  glide({ weapon, title, move }) {
    move(weapon, [{ translate: "62% 0", opacity: 0 }, {}], { duration: 1900, easing: EASE.soft });
    move(title, [{ translate: "0 -30px", opacity: 0 }, {}], { duration: 1000, delay: 260 });
  },

  mist({ weapon, letters, move }) {
    move(weapon, [{ filter: "blur(22px) brightness(1.8)", scale: 1.12, opacity: 0 }, {}], { duration: 2300, easing: EASE.soft });
    letters.forEach((letter, index) => {
      const apart = (index - letters.length / 2) * 9;
      move(letter, [{ translate: `${apart}px 0`, filter: "blur(9px)", opacity: 0 }, { filter: "blur(0)", opacity: 1, offset: 0.8 }, { filter: "blur(0)" }], { duration: 1500, delay: 150 });
    });
  },

  engraving({ weapon, words, add, move, width }) {
    move(weapon, [{ clipPath: "inset(-60% 0 -60% 100%)" }, { clipPath: "inset(-60% 0 -60% 0%)" }], { duration: 1700, easing: "cubic-bezier(.6, 0, .2, 1)" });
    if (weapon) {
      const line = add("fs-burin");
      move(line, [{ translate: `${width}px 0`, opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.85 }, { translate: "0 0", opacity: 0 }], { duration: 1700, easing: "cubic-bezier(.6, 0, .2, 1)", fill: "both" });
    }
    words.forEach((word, index) => move(word, [{ translate: "0 112%" }, {}], { duration: 1100, delay: 420 + index * 130 }));
  },

  unsheathed({ weapon, title, add, move, width, titleWidth }) {
    const time = 950;
    move(weapon, [{ translate: "104% 0", filter: "brightness(1.9)" }, {}], { duration: time, easing: "cubic-bezier(.3, .7, .15, 1)" });
    move(title, [{ clipPath: "inset(-30% 0 -30% 100%)" }, { clipPath: "inset(-30% 0 -30% 0%)" }], { duration: 460, delay: weapon ? 150 : 0, easing: "linear" });
    if (!weapon) return;
    // The glint has the shape of the weapon: its image is the mask of a light that goes by.
    const glint = add("fs-glint", "", weapon.parentElement);
    glint.dataset.fx = "";
    move(glint, [{ backgroundPosition: "250% 0" }, { backgroundPosition: "-150% 0" }], { duration: 1100, delay: time - 150, easing: "cubic-bezier(.4, 0, .3, 1)", fill: "both" });
    const tip = add("fs-flare", `left:${Math.min(titleWidth, width) * 0.02}px`);
    move(tip, [{ scale: 0, rotate: "0deg", opacity: 0 }, { scale: 1, opacity: 1, offset: 0.35 }, { scale: 0, rotate: "70deg", opacity: 0 }], { duration: 520, delay: time + 700, fill: "both" });
  },

  echoes({ weapon, letters, move }) {
    if (weapon) {
      for (let ghost = 4; ghost > 0; ghost--) {
        const copy = weapon.cloneNode();
        copy.dataset.fx = "";
        weapon.before(copy);
        move(copy, [{ translate: `${85 + ghost * 24}% ${ghost % 2 ? -26 : 26}px`, opacity: 0 }, { opacity: 0.55 - ghost * 0.09, offset: 0.45 }, { translate: "0 0", opacity: 0 }], { duration: 1100 + ghost * 210, fill: "both" });
      }
      move(weapon, [{ translate: "85% 0", opacity: 0 }, {}], { duration: 1100 });
    }
    letters.forEach((letter, index) => move(letter, [{ translate: "0 -58px", rotate: `${index % 2 ? 14 : -14}deg`, opacity: 0 }, { opacity: 1, offset: 0.4 }, {}], { duration: 720, delay: 240 + index * 42, easing: EASE.back }));
  },

  // Played by the scroll of the page (followScroll).
  scroll() {},

  impact({ host, weapon, letters, add, move, titleWidth, line, ...kit }) {
    const hit = weapon ? 240 : 0;
    move(weapon, [{ translate: "150% 0", filter: "brightness(2.4) blur(5px)", opacity: 1, easing: "cubic-bezier(.5, 0, .9, .6)" }, { translate: "-3% 0", filter: "brightness(3) blur(0)", opacity: 1, offset: 0.2, easing: "ease-out" }, { translate: "1.4% 0", rotate: "1.5deg", offset: 0.3 }, { translate: "-.8% 0", rotate: "-1deg", offset: 0.42 }, { rotate: ".5deg", offset: 0.56, filter: "brightness(1.6)" }, {}], { duration: 1200, easing: "linear" });
    move(host, [0, -9, 7, -5, 3, -1, 0].map((x, index) => ({ transform: `translate(${x}px, ${index % 2 ? x * 0.4 : -x * 0.3}px)` })), { duration: 430, delay: hit, easing: "linear" });
    letters.forEach((letter, index) => {
      const far = (Math.random() - 0.3) * 60;
      move(letter, [{ opacity: 0, offset: 0 }, { opacity: 1, translate: `${-14 - Math.random() * 34}px ${far}px`, rotate: `${(Math.random() - 0.5) * 90}deg`, scale: 1.35, offset: 0.001 }, { opacity: 1, offset: 0.2 }, {}], { duration: 900 + Math.random() * 260, delay: hit + index * 4, easing: EASE.back });
    });
    const ring = add("fs-ring", `left:${titleWidth * 0.5}px;top:${line}px`);
    move(ring, [{ scale: 0, opacity: 0.9 }, { scale: 1, opacity: 0 }], { duration: 720, delay: hit, fill: "both" });
    const flash = add("fs-flash", `left:${titleWidth * 0.5}px;top:${line}px`);
    move(flash, [{ opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, offset: 0.08 }, { opacity: 0, scale: 1.3 }], { duration: 420, delay: hit - 30, fill: "both" });
    sparks(kit, [{ at: hit / 1000, x: titleWidth * 0.5, y: line, count: 90, speed: 760, life: 0.95 }, { at: hit / 1000 + 0.02, x: titleWidth * 0.1, y: line, count: 45, speed: 620, angle: 1.9, towards: Math.PI, life: 0.8 }]);
  },

  slash({ weapon, title, add, move, width, titleWidth, line, ...kit }) {
    const cut = 170;
    if (weapon) {
      const thrown = weapon.cloneNode();
      thrown.dataset.fx = "";
      weapon.after(thrown);
      move(thrown, [{ translate: "150% -10px", filter: "brightness(3) blur(3px)", opacity: 1 }, { translate: "-140% 10px", filter: "brightness(3) blur(3px)", opacity: 1 }], { duration: 330, easing: "linear", fill: "both" });
      move(weapon, [{ translate: "16% 0", opacity: 0 }, {}], { duration: 1300, delay: 620 });
    }
    // Two copies of the title, each one side of the cut, take its place until they meet again.
    move(title, [{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], { duration: 1080, easing: "linear" });
    for (const [side, away] of [["polygon(-5% -40%, 105% -40%, 105% 34%, -5% 66%)", -1], ["polygon(-5% 66%, 105% 34%, 105% 140%, -5% 140%)", 1]]) {
      const half = title.cloneNode(true);
      half.dataset.fx = "";
      half.classList.add("fs-half");
      half.style.clipPath = side;
      title.after(half);
      move(half, [{ opacity: 0, translate: "0 0" }, { opacity: 1, translate: `${away * 3}px ${away * 2}px`, offset: 0.16, easing: EASE.out }, { opacity: 1, translate: `${away * -26}px ${away * 13}px`, offset: 0.42, easing: "cubic-bezier(.7, 0, .2, 1)" }, { opacity: 1, translate: "0 0", offset: 0.99 }, { opacity: 0, translate: "0 0" }], { duration: 1090, easing: "linear", fill: "both" });
    }
    const blade = add("fs-slash", `top:${line}px;width:${titleWidth + 160}px`);
    move(blade, [{ clipPath: "inset(0 0 0 100%)", opacity: 1 }, { clipPath: "inset(0 0 0 0)", opacity: 1, offset: 0.22 }, { clipPath: "inset(0 0 0 0)", opacity: 0 }], { duration: 620, delay: cut - 110, fill: "both", easing: "ease-out" });
    sparks(kit, [{ at: cut / 1000, x: titleWidth * 0.5, y: line, count: 60, speed: 520, angle: 1.2, towards: Math.PI * 0.95, wide: titleWidth, gravity: 380, life: 0.8 }], { colour: "236 224 200" });
  },

  forge({ host, weapon, letters, move, titleWidth, line, paint, ...kit }) {
    const blows = [0.12, 0.5, 0.88];
    const hot = (glow, colour) => ({ color: colour, textShadow: `0 0 ${glow}px rgb(255 120 30 / .95), 0 0 ${glow * 2.4}px rgb(255 80 10 / .6)` });
    letters.forEach((letter, index) => {
      move(letter, [{ scale: "1 .2", opacity: 0, transformOrigin: "50% 80%" }, { scale: "1.1 .5", opacity: 1, offset: 0.1 }, { scale: "1.1 .5", offset: 0.4 }, { scale: "1.05 .78", offset: 0.48 }, { scale: "1.05 .78", offset: 0.78 }, { scale: "1 1.06", offset: 0.88 }, {}], { duration: 1080, easing: "ease-out" });
      move(letter, [hot(18, "#fff6dc"), { ...hot(22, "#fff0c4"), offset: 0.34 }, { ...hot(14, "#ffb35c"), offset: 0.58 }, { ...hot(6, "#ffd9ae"), offset: 0.8 }, {}], { duration: 2700 + index * 60, easing: "linear" });
    });
    move(weapon, [{ filter: "brightness(0) blur(4px)", opacity: 0 }, { filter: "sepia(1) saturate(7) hue-rotate(-18deg) brightness(2.6) blur(1px)", opacity: 0.95, offset: 0.3 }, { filter: "sepia(.8) saturate(4) hue-rotate(-14deg) brightness(1.6)", offset: 0.6 }, {}], { duration: 3200, easing: "linear" });
    for (const blow of blows) move(host, [{ transform: "translateY(0)" }, { transform: "translateY(5px)", offset: 0.25 }, { transform: "translateY(-2px)", offset: 0.6 }, { transform: "translateY(0)" }], { duration: 190, delay: blow * 1000, fill: "none", easing: "ease-out" });
    sparks({ paint, ...kit }, blows.map((at, index) => ({ at, x: titleWidth * (0.25 + index * 0.25), y: line * 1.5, count: 45 + index * 15, speed: 560 + index * 90, angle: 2.6, gravity: 900, life: 0.9 })), { colour: "255 150 50" });
    // The embers go up slowly, swaying, once the blows are over.
    const embers = Array.from({ length: 46 }, () => ({ x: Math.random() * titleWidth * 1.25, at: 0.3 + Math.random() * 1.9, pace: 26 + Math.random() * 60, sway: Math.random() * 6, life: 1.2 + Math.random() * 1.3, size: 0.7 + Math.random() * 1.3 }));
    paint((context, time) => {
      context.globalCompositeOperation = "lighter";
      for (const { x, at, pace, sway, life, size } of embers) {
        const age = time - at;
        if (age < 0 || age > life) continue;
        context.fillStyle = `rgb(255 ${Math.round(190 - (age / life) * 110)} 70 / ${1 - age / life})`;
        context.beginPath();
        context.arc(x + Math.sin(age * 3 + sway) * 9, line * 1.4 - pace * age, size, 0, 7);
        context.fill();
      }
      return time < 5;
    }, { side: 40 });
  },

  honeycomb({ weapon, letters, move, paint, width, line }) {
    const size = 18;
    const across = size * Math.sqrt(3);
    const turn = (15 * Math.PI) / 180;
    letters.forEach((letter, index) => move(letter, [{ opacity: 0 }, { opacity: 0.25, offset: 0.2 }, { opacity: 0.05, offset: 0.4 }, {}], { duration: 620, delay: (weapon ? 520 : 0) + (letters.length - index) * 48, easing: "linear" }));
    if (!weapon) return;
    const [wide, high] = [weapon.offsetWidth, weapon.offsetHeight];
    const cells = [];
    for (let row = -9; row < 9; row++) {
      for (let column = -4; column < wide / across + 4; column++) {
        const [u, v] = [(column + (row % 2 ? 0.5 : 0)) * across, row * size * 1.5];
        const x = u * Math.cos(turn) - v * Math.sin(turn);
        const y = u * Math.sin(turn) + v * Math.cos(turn);
        const yy = y - (wide / 2) * Math.sin(turn);
        if (Math.abs(yy) < high / 2 + size && x > -size && x < wide + size) cells.push({ x, y: yy, at: (1 - x / wide) * 0.95 + Math.random() * 0.45 });
      }
    }
    const shape = (context, { x, y }, radius) => {
      context.beginPath();
      for (let corner = 0; corner < 6; corner++) context.lineTo(x + Math.sin((corner * Math.PI) / 3 - turn) * radius, line + y + Math.cos((corner * Math.PI) / 3 - turn) * radius);
      context.closePath();
    };
    const end = 2.1;
    // The picture itself stays hidden until its cells are all there, then takes over.
    move(weapon, [{ opacity: 0 }, { opacity: 0, offset: 0.86 }, {}], { duration: end * 1000 + 250, easing: "linear" });
    const rest = Number(getComputedStyle(weapon).opacity) || 0.6;
    paint((context, time) => {
      for (const cell of cells) {
        const age = (time - cell.at) / 0.5;
        if (age <= 0) continue;
        const grown = Math.min(1, age);
        const under = cell.x < width * 0.45 ? 0.45 : 1;
        context.save();
        shape(context, cell, size * (0.3 + 0.72 * (1 - (1 - grown) ** 3)));
        context.clip();
        context.globalAlpha = rest * under * grown * Math.max(0, Math.min(1, (end + 0.25 - time) / 0.3)) * Math.max(0, Math.min(1, (width - cell.x) / (width * 0.28)));
        context.drawImage(weapon, 0, line - high / 2, wide, high);
        context.restore();
        if (age < 1.5) {
          context.strokeStyle = `rgb(236 224 200 / ${0.42 * (1 - age / 1.5)})`;
          shape(context, cell, size);
          context.stroke();
        }
      }
      return time < end + 0.3;
    });
  },

  torch({ host, weapon, letters, move, width }) {
    // The torch goes by at an even pace: each letter lights up as it passes in front of it.
    const [from, to, time] = [width + 160, 20, 1700];
    const left = host.getBoundingClientRect().left;
    for (const letter of letters) {
      const reached = ((from - (letter.getBoundingClientRect().left - left)) / (from - to)) * time;
      move(letter, [{ color: "#2b2822", textShadow: "none" }, { color: "#ffe9c2", textShadow: "0 0 22px rgb(255 190 110 / .8)", offset: 0.4 }, {}], { duration: 1000, delay: weapon ? reached - 380 : 0, easing: "ease-out" });
    }
    if (weapon) move(host, [{ "--torch-x": `${from}px`, easing: "linear" }, { "--torch-x": `${to}px`, offset: 0.55, easing: "ease-in-out" }, { "--torch-x": "440px" }], { duration: time / 0.55, easing: "linear" });
  },

  drop({ host, weapon, title, add, move, width, titleWidth, line, ...kit }) {
    const landed = weapon ? 480 : 0;
    move(weapon, [{ translate: "14% -190px", rotate: "-220deg", scale: 0.45, opacity: 0, easing: "cubic-bezier(.5, 0, .9, .6)" }, { translate: "0 0", rotate: "0deg", scale: 1, opacity: 1, offset: 0.36, easing: "ease-out" }, { opacity: 1, translate: "0 -26px", rotate: "3deg", offset: 0.5, easing: "ease-in" }, { translate: "0 0", rotate: "0deg", offset: 0.64, easing: "ease-out" }, { translate: "0 -6px", offset: 0.72, easing: "ease-in" }, { translate: "0 0", offset: 0.8 }, {}], { duration: 1330, easing: "linear" });
    move(title, [{ scale: 0.4, opacity: 0 }, {}], { duration: 460, delay: landed + 90, easing: EASE.back });
    if (!weapon) return;
    const beam = add("fs-beam", `left:${Math.min(titleWidth + (width - titleWidth) * 0.45, width - 60)}px;top:${line}px`);
    move(beam, [{ scale: "1 0", opacity: 0 }, { scale: "2.6 1", opacity: 1, offset: 0.3 }, {}], { duration: 900, delay: landed });
    sparks(kit, [{ at: landed / 1000, x: Math.min(titleWidth + (width - titleWidth) * 0.45, width - 60), y: line + 12, count: 34, speed: 330, angle: 2.4, life: 0.7 }]);
  },
};

function clearHeading(host) {
  for (const played of host.played ?? []) played.cancel();
  host.played = [];
  host.querySelectorAll("[data-fx]").forEach((part) => part.remove());
  host.querySelector(".fs-fx").replaceChildren();
}
function playHeading(host) {
  clearHeading(host);
  host.classList.remove("is-waiting");
  host.style.setProperty("--title-width", `${host.querySelector(".fs-letters").getBoundingClientRect().width}px`);
  if (!stillness.matches) PLAY[host.dataset.heading](stage(host));
}

// The scroll brings the weapon and the title in, up to their place, which they reach at mid-screen.
function followScroll() {
  for (const host of document.querySelectorAll('.fs-heading[data-heading="scroll"]')) {
    const { top, height } = host.getBoundingClientRect();
    const way = stillness.matches ? 0.5 : Math.min(1, Math.max(0, 1 - (top + height / 2) / innerHeight));
    host.style.setProperty("--way", way.toFixed(4));
  }
}
addEventListener("scroll", () => requestAnimationFrame(followScroll), { passive: true });
addEventListener("resize", followScroll);
// The torch follows the mouse around its heading.
addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || stillness.matches) return;
  for (const host of document.querySelectorAll('.fs-heading[data-heading="torch"][data-weapon]')) {
    const box = host.getBoundingClientRect();
    if (event.clientY < box.top - 90 || event.clientY > box.bottom + 90 || event.clientX < box.left - 60 || event.clientX > box.right + 60) continue;
    host.played?.forEach((played) => { if (played.effect.target === host) played.cancel(); });
    host.style.setProperty("--torch-x", `${event.clientX - box.left}px`);
    host.style.setProperty("--torch-y", `${event.clientY - box.top}px`);
  }
}, { passive: true });

// A heading plays once it is well in sight. In the mock-up it plays again each time it comes back, to
// be judged without a reload; on the site, once a visit.
let headingWatcher = null;
function drawHeadings() {
  headingWatcher?.disconnect();
  headingWatcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (intersectionRatio === 0 && !isIntersecting) { clearHeading(target); if (!stillness.matches) target.classList.add("is-waiting"); }
      else if (target.classList.contains("is-waiting") && intersectionRatio >= 0.98) playHeading(target);
    }
  }, { rootMargin: "0px 0px -14% 0px", threshold: [0, 0.98] });
  for (const host of document.querySelectorAll(".fs-heading")) {
    clearHeading(host);
    host.style.setProperty("--title-width", `${host.querySelector(".fs-letters").getBoundingClientRect().width}px`);
    if (!stillness.matches) host.classList.add("is-waiting");
    headingWatcher.observe(host);
  }
  followScroll();
}
