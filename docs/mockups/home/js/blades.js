// The separators of the groups: unique weapons of the game laid flat, coming from one side of the
// column or from both, the grip cut off, passing behind the title that follows. Their settings are the
// sliders of the viewer (tokens --blade-*).
const BLADES = ["fire", "frost", "blood", "star", "rose", "thorn", "ivory", "vine"];
const blade = () => `<div class="fs-blade" aria-hidden="true"><span><img alt="" loading="lazy"></span><span><img alt="" loading="lazy"></span></div>`;

let bladeWatcher = null;
function drawBlades() {
  const { sides } = document.documentElement.dataset;
  const perSeparator = sides === "both" ? 2 : 1;
  bladeWatcher?.disconnect();
  // A weapon slides in once its separator comes into sight.
  bladeWatcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) if (isIntersecting) target.classList.add("is-seen");
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".fs-blade").forEach((separator, index) => {
    separator.classList.toggle("is-right", sides === "one" && index % 2 === 1);
    [...separator.querySelectorAll("img")].forEach((picture, side) => { picture.src = `home/images/blade-${BLADES[(index * perSeparator + side) % BLADES.length]}.webp`; });
    bladeWatcher.observe(separator);
  });
}
