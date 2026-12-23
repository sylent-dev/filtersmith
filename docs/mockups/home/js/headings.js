// The titles of the groups, each with a unique weapon of the game behind it. The scroll of the page
// brings the weapon in from the right, up to its place; its tip is a torch, which lights the letters
// as it goes by: dark, then warm, then white. Under a mouse, the letters near it warm up again.
// Without motion (prefers-reduced-motion), everything is in its place, lit.
const WEAPONS = { loot: "fire", look: "frost", items: "vine", install: "star" };
const stillness = matchMedia("(prefers-reduced-motion: reduce)");

const lettersOf = (words) => words.split(" ").map((word) => `<span class="fs-word">${[...word].map((letter) => `<i>${letter}</i>`).join("")}</span>`).join(" ");
/** The title of a group: read whole by a screen reader, its letters drawn apart for the light. */
const heading = (title, weapon = "") => `<div class="fs-heading"${weapon ? ` data-weapon="${weapon}"` : ""}>
  ${weapon ? `<div class="fs-weapon" aria-hidden="true"><img src="home/images/blade-${weapon}.webp" alt=""></div>` : ""}
  <h2><span class="fs-unseen">${title}</span><span class="fs-letters" aria-hidden="true">${lettersOf(title)}</span></h2></div>`;

// The place of a heading on the screen, from 0 at the bottom to 1 at the top: the weapon and the
// light have arrived at ARRIVED, a little under the middle, where one starts reading.
const ARRIVED = 0.4;
let headings = [];
let running = false;

/** Finds the headings of the page and measures them: at each drawing, and when the width changes. */
function drawHeadings() {
  headings = [...document.querySelectorAll(".fs-heading")].map((host) => {
    const left = host.getBoundingClientRect().left;
    const letters = [...host.querySelectorAll(".fs-letters i")].map((letter) => {
      const box = letter.getBoundingClientRect();
      return { letter, x: box.left + box.width / 2 - left };
    });
    const weapon = host.querySelector(".fs-weapon img");
    host.style.setProperty("--title-width", `${host.querySelector(".fs-letters").getBoundingClientRect().width}px`);
    return { host, weapon, letters, reach: host.clientWidth, way: null };
  });
  follow();
}

function wantedWay({ host, weapon }) {
  if (stillness.matches || !weapon) return 1;
  const { top, height } = host.getBoundingClientRect();
  // At the end of the page, what can't go higher has arrived all the same.
  const left = document.documentElement.scrollHeight - innerHeight - scrollY;
  return Math.max(Math.min(1, Math.max(0, 1 - (top + height / 2) / innerHeight)), left < 260 && top < innerHeight ? ARRIVED * (1 - left / 260) : 0);
}

function follow() {
  running = false;
  let moving = false;
  for (const entry of headings) {
    const wanted = wantedWay(entry);
    // The weapon follows the scroll with a little delay, so that a wheel doesn't make it jump.
    entry.way = entry.way === null || stillness.matches ? wanted : entry.way + (wanted - entry.way) * 0.16;
    if (Math.abs(wanted - entry.way) > 0.0006) moving = true;
    else entry.way = wanted;
    const missing = Math.max(0, 1 - entry.way / ARRIVED);
    // At rest, the light is far enough past the first letter for it to be white.
    const tip = missing * (entry.reach * 1.25 + 190) - 190;
    if (entry.weapon) {
      entry.weapon.style.translate = `${missing * entry.reach * 1.25}px 0`;
      entry.weapon.parentElement.style.opacity = Math.min(1, (1 - missing) * 3);
    }
    for (const { letter, x } of entry.letters) {
      const passed = (x - tip) / 130;
      letter.style.setProperty("--lit", Math.min(1, Math.max(0, passed)).toFixed(3));
      letter.style.setProperty("--warm", entry.weapon ? Math.max(0, 1 - Math.abs(passed - 0.45) / 1.1).toFixed(3) * (missing > 0 ? 1 : 0) : 0);
    }
  }
  if (moving) ask();
}
const ask = () => { if (!running) { running = true; requestAnimationFrame(follow); } };
addEventListener("scroll", ask, { passive: true });
addEventListener("resize", () => drawHeadings());
document.fonts.ready.then(() => drawHeadings());

addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || stillness.matches) return;
  for (const { host, letters } of headings) {
    const box = host.getBoundingClientRect();
    const away = Math.max(0, box.top - event.clientY, event.clientY - box.bottom);
    for (const { letter, x } of letters) letter.style.setProperty("--near", away > 90 ? 0 : Math.max(0, 1 - Math.hypot(box.left + x - event.clientX, away * 1.4) / 120).toFixed(3));
  }
}, { passive: true });
