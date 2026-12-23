// The separators of the groups: unique weapons of the game laid flat, coming from the right, the grip
// cut off, their tip passing behind the title that follows. Their settings are the sliders of the
// viewer (tokens --blade-*).
const BLADES = { first: ["fire", "frost", "blood", "star"], second: ["thorn", "rose", "vine", "ivory"] };
const blade = () => `<div class="fs-blade" aria-hidden="true"><span><img alt="" loading="lazy"></span></div>`;

let bladeWatcher = null;
function drawBlades() {
  bladeWatcher?.disconnect();
  // A weapon slides in once its separator comes into sight.
  bladeWatcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) if (isIntersecting) target.classList.add("is-seen");
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".fs-blade").forEach((separator, index) => {
    separator.querySelector("img").src = `home/images/blade-${BLADES[document.documentElement.dataset.blades][index]}.webp`;
    bladeWatcher.observe(separator);
  });
}
