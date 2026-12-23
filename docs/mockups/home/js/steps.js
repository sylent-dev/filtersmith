// The four steps of the installation, for each system: a short order, then one line; the path, when
// there is one, is copied with a click. The last step names the file of the stage the player chose.
// The number is a watermark behind its step, in three ways compared on the viewer.
const WATERMARKS = { left: "Behind the title", right: "On the right", outline: "On the right, outlined" };

const copyPath = (system) => `<button type="button" class="fs-path" data-copy="${FOLDERS[system]}"><code>${FOLDERS[system].replaceAll(/([\\/])/g, "$1<wbr>")}</code><span>${text.copy}</span></button>`;
const drawSteps = (system) => `<ol class="fs-steps">${text.guide[system].map(([order, line, path], index) => `<li data-number="${index + 1}"><h3>${order}</h3><p>${line}</p>${path ? copyPath(system) : ""}</li>`).join("")}</ol>`;
