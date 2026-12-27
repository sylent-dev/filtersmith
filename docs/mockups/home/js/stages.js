// Open decision (2026-12-27): the stages of the progression shown together, each with the loot level
// of its filter, and the slider under them, which moves the six at once. Three layouts beside the one
// online, and two sliders; the viewer sets both (?stages=&slider=).
const chosenIn = new URLSearchParams(location.search);
const CHOICES = { stages: chosenIn.get("stages") ?? "tiles", slider: chosenIn.get("slider") ?? "centred" };
const isTogether = () => CHOICES.stages !== "today";
/** The centred slider: its middle is the suggestion, three notches on each side, for the six filters. */
const isCentred = () => isTogether() && CHOICES.slider === "centred";
const markOf = (answers) => isCentred() ? Math.min(6, Math.max(0, answers.shift + 3)) : levelOf(answers);
const shiftOf = (answers, mark) => isCentred() ? mark - 3 : mark - stageIndex(answers);

const stageTile = ({ id }) => tile("radio", "stage", id, `${text.stages[id]}<small data-level-of="${id}"></small>`, image(id));
const stageRow = ({ id }) => `<label class="fs-rung" data-stage="${id}"><input type="radio" name="stage" value="${id}">
  <span class="fs-rung-art">${image(id)}</span><span class="fs-rung-name">${text.stages[id]}</span>
  <span class="fs-rung-line" aria-hidden="true">${LEVELS.map((_, index) => `<i style="--mark:${index}"></i>`).join("")}<b></b></span><span class="fs-rung-level" data-level-of="${id}"></span></label>`;
const LAYOUTS = {
  tiles: () => ["campaign", "maps"].map((place) => `<h4>${place === "maps" ? text.endgame : text.campaign}</h4>
    <div class="fs-tiles fs-stages fs-${place === "maps" ? "waystones" : "acts"}" style="--columns:${place === "maps" ? 4 : 2};--phone:2">${STAGES.filter((stage) => stage.place === place).map(stageTile).join("")}</div>`).join(""),
  path: () => `<div class="fs-tiles fs-stages fs-trail" style="--columns:6;--phone:3">${STAGES.map(stageTile).join("")}</div>`,
  ladder: () => `<div class="fs-ladder">${STAGES.map(stageRow).join("")}</div>`,
};
const stagesQuestion = () => isTogether()
  ? question("where", text.where, text.stagesHint, `${LAYOUTS[CHOICES.stages]()}
      <h4 class="fs-amount" id="amount">${text.amountAll}</h4>${slider()}<div class="fs-level" id="level" aria-live="polite"></div>`)
  : question("where", text.where, "", `${choices("radio", "place", [["campaign", text.campaign], ["maps", text.endgame]])}
      <div data-place="campaign">${tiles("acts", "radio", "stage", stagesOf("campaign"), 2, 1)}</div>
      <div data-place="maps">${tiles("waystones", "radio", "stage", stagesOf("maps"), 4)}</div>
      <p class="fs-note">${text.allStages}</p>`);

/** Writes the loot level of each of the six filters on its stage. */
function drawStageLevels() {
  for (const { id } of STAGES) {
    const level = levelOf({ ...state, stage: id });
    const place = $(`[data-level-of="${id}"]`);
    if (!place) continue;
    if (place.textContent && place.textContent !== LEVELS[level]) place.animate([{ opacity: 0, transform: "translateY(5px)" }, {}], { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260, easing: "ease-out" });
    place.textContent = LEVELS[level];
    place.closest(".fs-rung")?.style.setProperty("--level", level);
  }
}
/** The card under the slider: the level of the stage chosen; for whom it is, only once moved. */
function levelCard() {
  const level = levelOf(state);
  const [hides, forWhom] = text.levels[level];
  return `<strong>${LEVELS[level]}</strong> <em>${text.forStage(text.stages[state.stage])}</em><p>${hides}${state.shift ? `<br>${forWhom}` : ""}</p>${
    state.shift ? `<button type="button" class="fs-link" id="reset-level">${text.backAll}</button>` : ""}`;
}
