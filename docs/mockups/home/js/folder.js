// « Install in my game folder », the first of two steps, the four by hand folded under them, and the
// prompt for an AI agent, under the systems (owner, 2026-12-24). The button is for Chrome, Edge and
// Opera on Windows alone: Firefox and Safari can't write in a folder, and Chrome refuses the folders
// where Steam is on Linux and where a Mac keeps the settings of the games. Everyone else keeps the
// four steps. What was downloaded is installed by hand: the four steps are then unfolded.
const canInstall = () => Boolean(moment.folder) && system === "windows" && innerWidth >= 1000;
const isKnown = () => moment.folder === "known" || moment.folder === "done";
const folderSays = () => ({ done: `<p class="fs-folder-done">${text.folderDone}</p>`, wrong: `<p class="is-error">${text.folderWrong}</p>`, failed: `<p class="is-error">${text.folderFailed}</p>` })[moment.folder] ?? "";
const twoSteps = () => `<ol class="fs-steps"><li data-number="1"><h3>${text.folderOrder}</h3><p>${isKnown() ? text.folderKnown : text.folderLine}</p>
  <button type="button" class="fs-button fs-folder-button" data-folder>${isKnown() ? text.folderUpdate : text.folderButton}</button>
  <div aria-live="polite">${folderSays()}</div><p class="fs-again">${text.folderAdds}</p></li>
  <li data-number="2"><h3>${text.guide.windows[3][0]}</h3><p>${text.folderPick}</p></li></ol>`;

// The card: its title, the first lines of the prompt, which fade, and one click copies it whole; a
// link unfolds the rest in place.
const agentCard = () => `<section class="fs-agent" aria-labelledby="agent-title"><h3 id="agent-title">${text.agent}</h3>
  <button type="button" class="fs-agent-copy" data-prompt aria-label="${text.agentCopy}"><span class="fs-agent-start">${text.agentPrompt()}</span><span class="fs-agent-says">${text.agentCopy}</span></button>
  <p><span>${text.agentLine}</span> <button type="button" class="fs-link" data-read aria-expanded="false">${text.agentRead}</button></p></section>`;

const guide = () => {
  const byHand = drawSteps(system, moment.alone);
  const steps = canInstall() ? `${twoSteps()}<details class="fs-by-hand"${moment.download === "done" ? " open" : ""}><summary>${text.byHand}</summary>${byHand}</details>` : byHand;
  // The prompt is about the pack: gone after the download of one filter alone (owner, 2026-12-24).
  return (moment.alone ? "" : agentCard()) + steps;
};

document.addEventListener("click", ({ target }) => {
  // A sample: the window of the browser that asks for the folder isn't drawn.
  if ("folder" in (target.dataset ?? {})) {
    moment = { ...moment, folder: "done" };
    showSystem(system);
    document.querySelector("[data-folder]").focus({ preventScroll: true });
  }
  const copy = target.closest?.("[data-prompt]");
  if (copy) navigator.clipboard?.writeText(text.agentPrompt()).then(() => {
    const says = copy.querySelector(".fs-agent-says") ?? copy;
    says.textContent = text.copied;
    setTimeout(() => { says.textContent = text.agentCopy; }, 1600);
  }, () => {
    const says = copy.querySelector(".fs-agent-says") ?? copy;
    says.textContent = text.selected;
    setTimeout(() => { says.textContent = text.agentCopy; }, 6000);
  });
  const read = target.closest?.("[data-read]");
  if (read) {
    const isWhole = document.querySelector(".fs-agent").classList.toggle("is-whole");
    read.textContent = isWhole ? text.agentLess : text.agentRead;
    read.setAttribute("aria-expanded", isWhole);
  }
});
