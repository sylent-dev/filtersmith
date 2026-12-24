// The four steps of the installation, for each system: a short order, then one line; the path, when
// there is one, is copied with a click. The last step names the file of the stage the player chose.
// The number is a watermark on the right, and one spear runs behind the four steps, its point under the last.

const copyPath = (system) => `<button type="button" class="fs-path" data-copy="${FOLDERS[system]}"><code>${FOLDERS[system].replaceAll(/([\\/])/g, "$1<wbr>")}</code><span>${text.copy}</span></button>`;
// One filter alone isn't in an archive: nothing to unzip, and one file to drop (owner, 2026-12-23).
// Either may come after a former one: a line says what to do with it (owner, 2026-12-24).
const guideOf = (system, alone) => alone ? text.guide[system].slice(1).map((step, index) => index === 1 ? [text.dropOne, ...step.slice(1)] : step) : text.guide[system];
const againOf = (index, alone) => (alone ? [null, text.againOne] : [text.againUnzip, null, text.againDrop])[index];
const drawSteps = (system, alone) => `<ol class="fs-steps">${guideOf(system, alone).map(([order, line, path], index) => `<li data-number="${index + 1}"><h3>${order}</h3><p>${line}</p>${path ? copyPath(system) : ""}${againOf(index, alone) ? `<p class="fs-again">${againOf(index, alone)}</p>` : ""}</li>`).join("")}</ol>`;
