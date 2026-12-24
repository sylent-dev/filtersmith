// Open decisions (step 10f): where « Install in my game folder » goes, and where the prompt for an
// AI agent goes. The button is for Chrome, Edge and Opera on Windows alone: Firefox and Safari can't
// write in a folder, and Chrome refuses the folders where Steam is on Linux and where a Mac keeps
// the settings of the games. Everyone else keeps the guide as it is.
const asked = new URLSearchParams(location.search);
const options = { button: asked.get("button") ?? "1", prompt: asked.get("prompt") ?? "4" };

const canInstall = () => Boolean(moment.folder) && system === "windows" && innerWidth >= 1000;
const folderButton = () => `<button type="button" class="fs-button fs-folder-button" data-folder>${moment.folder === "known" ? text.folderUpdate : text.folderButton}</button>`;
const folderSays = () => ({ done: `<p class="fs-folder-done">${text.folderDone}</p>`, wrong: `<p class="is-error">${text.folderWrong}</p>` })[moment.folder] ?? "";
const folderLines = () => `<p>${moment.folder === "known" ? text.folderKnown : text.folderLine}</p>${folderButton()}<div aria-live="polite">${folderSays()}</div><p class="fs-again">${text.folderAdds}</p>`;

const agentBlock = () => `<details class="fs-agent"><summary>${text.agent}</summary><p>${text.agentLine}</p>
  <pre tabindex="0">${text.agentPrompt()}</pre><button type="button" class="fs-button" data-prompt>${text.agentCopy}</button></details>`;

// 1: a block over the four steps. 2: two steps, the four others folded. 3: under the download button.
const guide = () => {
  const steps = drawSteps(system, moment.alone);
  const byHand = !canInstall() || options.button === "3" ? steps
    : options.button === "1" ? `<div class="fs-folder"><h3>${text.folderOrder}</h3>${folderLines()}</div><h3 class="fs-by-hand">${text.byHand}</h3>${steps}`
      : `<ol class="fs-steps"><li data-number="1"><h3>${text.folderOrder}</h3>${folderLines()}</li><li data-number="2"><h3>${text.guide.windows[3][0]}</h3><p>${text.folderPick}</p></li></ol><details class="fs-agent"><summary>${text.byHand}</summary>${steps}</details>`;
  return options.prompt === "4" ? byHand + agentBlock() : agentBlock() + byHand;
};
const drawFolderSide = () => {
  $("#folder-side")?.remove();
  if (!canInstall() || options.button !== "3") return;
  $("#result").insertAdjacentHTML("beforebegin", `<div id="folder-side">${folderButton()}<div aria-live="polite">${folderSays()}</div></div>`);
};

document.addEventListener("click", ({ target }) => {
  // A sample: the window of the browser that asks for the folder isn't drawn.
  if ("folder" in (target.dataset ?? {})) {
    moment = { ...moment, folder: "done" };
    showSystem(system);
    document.querySelector("[data-folder]").focus({ preventScroll: true });
  }
  if ("prompt" in (target.dataset ?? {})) navigator.clipboard?.writeText(text.agentPrompt()).then(() => {
    target.textContent = text.copied;
    setTimeout(() => { target.textContent = text.agentCopy; }, 1600);
  });
});
window.setOption = (name, value) => { options[name] = value; showSystem(system); };
