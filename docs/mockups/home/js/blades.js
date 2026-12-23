// The separators of the groups: a weapon of the game laid flat, coming from one side of the column or
// from both, its grip cut off, in place of a line. The length, the cut, the fade, the opacity and the
// tilt are set by the sliders of the viewer (tokens --blade-*).
const BLADES = {
  mixed: ["longsword", "spear-pale", "flamberge", "spear-winged", "golden", "spear-jade"],
  swords: ["longsword", "flamberge", "curved", "golden"],
  spears: ["spear-pale", "spear-steel", "spear-jade", "spear-winged", "quarterstaff"],
  uniques: ["unique-fire", "unique-frost", "unique-rose", "unique-blood"],
};
const blade = () => `<div class="fs-blade" aria-hidden="true"><span><img alt="" loading="lazy"></span><span><img alt="" loading="lazy"></span></div>`;

let bladeWatcher = null;
function drawBlades() {
  const { blades, sides } = document.documentElement.dataset;
  const set = BLADES[blades];
  const perSeparator = sides === "both" ? 2 : 1;
  bladeWatcher?.disconnect();
  // A weapon slides in once its separator comes into sight.
  bladeWatcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) if (isIntersecting) target.classList.add("is-seen");
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".fs-blade").forEach((separator, index) => {
    separator.classList.toggle("is-right", index % 2 === 1);
    [...separator.querySelectorAll("img")].forEach((picture, side) => { picture.src = `home/images/blade-${set[(index * perSeparator + side) % set.length]}.webp`; });
    bladeWatcher.observe(separator);
  });
}
