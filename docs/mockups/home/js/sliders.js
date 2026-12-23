// The slider of the loot level, in six drawings compared on the viewer. They share the hand of the
// level slider of Pathweaver: a thin bar that lifts when it is taken, leaves its ghost where it was
// and a short trail behind it, then settles. The real <input type="range"> lies over the drawing,
// unseen: the keyboard, the finger and the screen reader use that one.
const SLIDERS = {
  thread: "Thread",
  filled: "Filled thread",
  names: "Named levels",
  cells: "Cells",
  amount: "The loot left",
  torch: "Torch",
};
const sliderMarks = (kind) => {
  const at = (index) => `style="--mark:${index}"`;
  if (kind === "amount") return `<span class="fs-bars"></span><span class="fs-bars is-lit"></span>`;
  if (kind === "torch") return `<span class="fs-rule"></span><span class="fs-rule is-lit"></span>`;
  return LEVELS.map((name, index) => `<i ${at(index)} data-mark="${index}">${kind === "names" ? name : ""}</i>`).join("");
};
const sliderDrawing = (kind) => `<span class="fs-line"></span>${sliderMarks(kind)}<span class="fs-ghost" hidden></span><span class="fs-tail"></span><span class="fs-cursor"></span>`;
const slider = (kind) => `<div class="fs-slider" data-slider="${kind}"><input type="range" name="level" min="0" max="6" step="1" aria-labelledby="amount"><div class="fs-track" aria-hidden="true">${sliderDrawing(kind)}</div>
  <div class="fs-ends"><span>${text.more}</span><span>${text.less}</span></div></div>`;

let sliderLevel = null;
/** Shows a level: the cursor slides there, its trail shrinks back to it. */
function moveSlider(level) {
  const host = document.querySelector(".fs-slider");
  host.style.setProperty("--level", level);
  for (const mark of host.querySelectorAll("[data-mark]")) {
    mark.classList.toggle("is-shown", Number(mark.dataset.mark) === level);
    mark.classList.toggle("is-passed", Number(mark.dataset.mark) < level);
  }
  const from = sliderLevel;
  sliderLevel = level;
  if (from === null || from === level || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const span = Number(getComputedStyle(host).getPropertyValue("--span"));
  const place = (value) => (value / 6) * span * 100;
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
