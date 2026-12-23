// The four steps of the installation, for each system, in six layouts compared on the viewer. Each
// step is a short order, then one line; the path, when there is one, is copied with a click.
const STEPS = {
  timeline: "Timeline",
  cards: "Cards",
  numbers: "Big numbers",
  windows: "Small screens",
  one: "One at a time",
  strip: "Strip",
};

const copyPath = (system) => FOLDERS[system] ? `<button type="button" class="fs-path" data-copy="${FOLDERS[system].replaceAll('"', "&quot;")}"><code>${FOLDERS[system].replaceAll(/([\\/])/g, "$1<wbr>")}</code><span>${text.copy}</span></button>` : "";

/** The steps of a system: its order, its line, and the path if this step needs it. */
const stepsOf = (system) => text.guide[system].map(([order, line, path]) => ({ order, line, path: path ? copyPath(system) : "" }));

// The small screens: what the player sees at each step, drawn with a few boxes.
const FILES = ["1-acts-1-to-3", "2-acts-4-to-6", "3-maps-tier-1-to-5", "4-maps-tier-6-to-10", "5-maps-tier-11-to-14", "6-maps-tier-15-up"];
const bar = (system, title) => `<div class="fs-bar is-on-${system}">${system === "mac" ? "<b></b><b></b><b></b>" : ""}<span>${title}</span>${system === "mac" ? "" : system === "windows" ? "<u>–</u><u>□</u><u>×</u>" : "<u>×</u>"}</div>`;
const file = (name) => `<span class="fs-doc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l5 5v15H6z M14 2v5h5"/></svg>${name}</span>`;
const zipScreen = (system) => `${bar(system, text.downloads)}<div class="fs-inside is-zip"><span class="fs-doc is-chosen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l5 5v15H6z M14 2v5h5 M11 4h2 M11 8h2 M11 12h2 M11 16h2"/></svg>filtersmith-filters.zip</span>${system === "mac" ? "" : `<div class="fs-menu"><span>${text.openWith}</span><span class="is-chosen">${system === "windows" ? text.extractAll : text.extract}</span></div>`}</div>`;
const gameScreen = (chosen) => `<div class="fs-game-screen"><div class="fs-game-title">Item Filter</div><div class="fs-game-row"><span class="fs-select">${chosen ? "filtersmith-1-acts-1-to-3" : "—"} ▾</span><span class="fs-knob${chosen ? " is-chosen" : ""}">↻</span><span class="fs-knob${chosen ? "" : " is-chosen"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h7l2 3h9v11H3z"/></svg></span></div>
  ${chosen ? `<div class="fs-options"><span class="is-chosen">filtersmith-1-acts-1-to-3</span><span>filtersmith-2-acts-4-to-6</span></div>` : ""}</div>`;
const folderScreen = (system, full) => `${bar(system, "Path of Exile 2")}<div class="fs-inside">${full ? FILES.map((name) => file(`filtersmith-${name}`)).join("") : `<div class="fs-tree"><span>compatdata</span><span>2694490</span><span>…</span><span>My Games</span><span class="is-chosen">Path of Exile 2</span></div>`}</div>`;
const screens = (system) => [zipScreen(system), system === "linux" ? folderScreen(system, false) : gameScreen(false), folderScreen(system, true), gameScreen(true)].map((inside) => `<div class="fs-screen" aria-hidden="true">${inside}</div>`);

let stepShown = 0;
function drawSteps(system, layout) {
  const steps = stepsOf(system);
  const body = ({ order, line, path }) => `<h3>${order}</h3><p>${line}</p>${path}`;
  const pictures = layout === "windows" || layout === "one" ? screens(system) : [];
  const list = (inside) => `<ol class="fs-steps is-${layout}">${steps.map((step, index) => `<li>${inside(step, index)}</li>`).join("")}</ol>`;
  const number = (index) => `<span class="fs-step-number" aria-hidden="true">${index + 1}</span>`;
  if (layout !== "one") return list((step, index) => layout === "windows" ? `${pictures[index]}<div>${number(index)}${body(step)}</div>` : `${number(index)}<div>${body(step)}</div>`);
  return `<div class="fs-steps is-one"><div class="fs-step-tabs" role="tablist">${steps.map((step, index) => `<button type="button" role="tab" aria-selected="${index === stepShown}" data-step="${index}">${number(index)}<span>${step.order}</span></button>`).join("")}</div>
    <div class="fs-step-panel" role="tabpanel">${pictures[stepShown]}<div>${body(steps[stepShown])}<div class="fs-step-moves">${stepShown ? `<button type="button" class="fs-link" data-step="${stepShown - 1}">← ${text.previous}</button>` : "<span></span>"}${stepShown < 3 ? `<button type="button" class="fs-link" data-step="${stepShown + 1}">${text.following} →</button>` : `<span class="fs-ready">${text.ready}</span>`}</div></div></div></div>`;
}
