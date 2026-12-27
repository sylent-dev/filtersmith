// The slider of the loot level: the hand of the level slider of Pathweaver, finer and in cream. A thin
// bar on a thread, which lifts when it is taken, leaves its ghost where it was and a short trail behind
// it, then settles. The real <input type="range"> lies over the drawing, unseen: the keyboard, the
// finger and the screen reader use that one.
// Its middle is the suggestion: it moves the six filters, by three notches at most on each side.
const REACH = 3;
const slider = () => `<div class="fs-slider"><input type="range" name="level" min="0" max="6" step="1" aria-labelledby="amount">
  <div class="fs-track" aria-hidden="true"><span class="fs-line"></span>${LEVELS.map((_, index) => `<i style="--mark:${index}"></i>`).join("")}<span class="fs-ghost" hidden></span><span class="fs-tail"></span><span class="fs-cursor"></span></div>
  <div class="fs-ends"><span>${text.more}</span><span>${text.suggested}</span><span>${text.less}</span></div></div>`;

let sliderLevel = null;
/** Shows a notch, from 0 to 6: the cursor slides there, its trail shrinks back to it. */
function moveSlider(level) {
  const host = document.querySelector(".fs-slider");
  host.style.setProperty("--level", level);
  const from = sliderLevel;
  sliderLevel = level;
  if (from === null || from === level || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const place = (value) => (value / 6) * 100;
  const tail = host.querySelector(".fs-tail");
  tail.style.setProperty("--towards", level < from ? "to left" : "to right");
  tail.animate([
    { left: `${place(Math.min(from, level))}%`, width: `${Math.abs(place(level) - place(from))}%`, opacity: 1 },
    { left: `${place(level)}%`, width: "0%", opacity: 1 },
  ], { duration: 420, delay: 60, easing: "ease-out", fill: "backwards" });
}

document.addEventListener("pointerdown", ({ target }) => {
  if (target.name !== "level") return;
  const host = target.closest(".fs-slider");
  const ghost = host.querySelector(".fs-ghost");
  ghost.style.setProperty("--mark", sliderLevel);
  ghost.hidden = false;
  host.classList.remove("is-landing");
  host.classList.add("is-dragged");
  const drop = () => {
    ghost.hidden = true;
    host.classList.replace("is-dragged", "is-landing");
    removeEventListener("pointerup", drop);
    removeEventListener("pointercancel", drop);
  };
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);
});
