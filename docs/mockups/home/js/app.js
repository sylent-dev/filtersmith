// The page itself: drawn once, then only what an answer changes is updated, so that the focus stays.
const root = document.documentElement;
const params = new URLSearchParams(location.search);
const LOOK = { accent: "sand", ground: "plain", button: "outline" };
for (const [key, fallback] of Object.entries(LOOK)) root.dataset[key] = params.get(key) ?? fallback;
let state = structuredClone(params.get("answers") === "suggested" ? SUGGESTED : SAMPLE);

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const tile = (type, name, value, label, art) => `<label class="fs-tile"><input type="${type}" name="${name}" value="${value}">
  <span class="fs-tile-art">${art}</span><span class="fs-tile-name">${label}</span></label>`;
const choice = (type, name, value, label) => `<label class="fs-choice"><input type="${type}" name="${name}" value="${value}"><span>${label}</span></label>`;
const image = (file) => `<img src="home/images/${file}.webp" alt="" loading="lazy" decoding="async">`;
// `kind`: portraits, acts, waystones or gear; `phone`: the columns at phone width.
const tiles = (kind, type, name, entries, columns, phone = 4) => `<div class="fs-tiles fs-${kind}" style="--columns:${columns};--phone:${phone}">${entries.map(([value, label]) => tile(type, name, value, label, image(kind === "portraits" ? `class-${value}` : value))).join("")}</div>`;
const groundOf = (theme) => `url(${new URL(`home/images/ground-${theme}.webp`, location.href)})`;
const question = (number, title, hint, body, several = "") => `<div class="fs-question" role="group" aria-labelledby="q${number}">
  <h3 id="q${number}"><span class="fs-number">${number}</span><span class="fs-title">${title}</span>${several ? `<span class="fs-count" data-count="${several}"></span>` : ""}</h3>
  ${hint ? `<p class="fs-hint">${hint}</p>` : ""}${body}</div>`;
const names = (table) => Object.entries(table).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]);

const themeTile = (id) => {
  const rows = FILTER_THEMES[id].rows;
  const chip = (row, label) => `<i class="fs-chip" style="font-style:normal;color:${rows[row].text};background:${rows[row].background};border-color:${rows[row].border}">${label}</i>`;
  return tile("radio", "theme", id, THEME_NAMES[id], `${chip("majorCurrency", "Divine Orb")}${chip("unique", "Unique")}${chip("gem", "Gem")}${chip("waystone", "Waystone")}`)
    .replace('class="fs-tile-art"', `class="fs-tile-art" style="--ground-image:${groundOf(id)}"`);
};

const page = () => `
<div class="fs-top" id="top"><canvas class="fs-shards" aria-hidden="true"></canvas>
  <header class="fs-header fs-wrap"><a class="fs-logo" href="#top">Filtersmith</a><span class="fs-for">Windows · Linux · Mac</span></header>
  <section class="fs-hero fs-wrap">
    <h1>Forge your PoE2 loot filter <em>in a minute.</em></h1>
    <p>Answer nine questions, download your filters built on NeverSink’s. Nothing leaves your browser.</p>
    <p class="fs-phone-note">The filter is installed on a computer: open this page there, on Windows, Linux or Mac, to download it.</p>
  </section></div>
<main>
  <div class="fs-columns fs-wrap">
    <form class="fs-questions" onsubmit="return false">
      <section class="fs-group"><h2>Your character<span class="fs-reset" id="reset" aria-live="polite"></span></h2>
        ${question(1, "Where you play", "", `
          <div class="fs-choices">${choice("radio", "place", "campaign", "Campaign")}${choice("radio", "place", "maps", "Maps (atlas)")}</div>
          <div data-place="campaign">${tiles("acts", "radio", "stage", STAGES.filter((s) => s.place === "campaign").map((s) => [s.id, s.label]), 2, 1)}</div>
          <div data-place="maps">${tiles("waystones", "radio", "stage", STAGES.filter((s) => s.place === "maps").map((s) => [s.id, s.label]), 4)}</div>
          <p class="fs-note">One filter for each of the six stages: you get them all.</p>`)}
        ${question(2, "Class", "Pick one or more: fills in the weapons and the defence.", tiles("portraits", "checkbox", "classes", names(CLASSES), 5, 3), "classes")}
        ${question(3, "Weapons you use", "Pick one or more: their rares stand out, and the other weapons are hidden from act 2 (rare ones in maps only). Pick none and nothing is hidden.", `
          <h4>Main hand</h4>${tiles("gear", "checkbox", "weapons", names(MAIN_HAND), 7)}<h4>Off hand</h4>${tiles("gear", "checkbox", "weapons", names(OFF_HAND), 7)}`, "weapons")}
        ${question(4, "Defence of your armour", "Pick one or more: their rares stand out, and armour of the other families is hidden from act 2 (rare pieces in maps only). Pick none and nothing is hidden.", `
          <div class="fs-choices">${names(DEFENCES).map(([value, label]) => choice("checkbox", "defences", value, label)).join("")}</div>`, "defences")}
      </section>
      <section class="fs-group"><h2>Your loot</h2>
        ${question(5, "Trade or SSF", "SSF shows more: the small shards, the rares of your build, the craft bases.", `<div class="fs-choices">${choice("radio", "league", "trade", "Trade")}${choice("radio", "league", "ssf", "SSF (solo self-found)")}</div>`)}
        ${question(6, "Do you craft?", `<span id="craft-hint"></span>`, `<div class="fs-choices">${choice("radio", "craft", "yes", "Yes")}${choice("radio", "craft", "no", "No")}</div>`)}
        ${question(7, "Scrolls of Wisdom", "Your choice holds everywhere, at every loot level.", `<div class="fs-choices">${choice("radio", "scrolls", "show", "Show")}${choice("radio", "scrolls", "discreet", "Discreet")}${choice("radio", "scrolls", "hide", "Hide")}</div>`)}
        ${question(8, "How much loot to show", "Suggested from where you play; the preview shows what it hides.", `
          <div class="fs-slider"><input type="range" name="level" min="0" max="6" step="1" aria-labelledby="q8"><div class="fs-ticks" aria-hidden="true">${LEVELS.map(() => "<i></i>").join("")}</div>
          <div class="fs-ends"><span>Show more</span><span>Show less</span></div></div><div class="fs-level" id="level" aria-live="polite"></div>`)}
      </section>
      <section class="fs-group"><h2>The look</h2>
        ${question(9, "Theme", "How the drops look in the game.", `<div class="fs-tiles fs-themes" style="--columns:3;--phone:3">${Object.keys(THEME_NAMES).map(themeTile).join("")}</div>`)}
      </section>
      <section class="fs-group fs-items"><h2>Your items <span class="fs-tag">Optional</span></h2>
        <div class="fs-question"><h3 id="paste-title"><span class="fs-title">Make an item stand out</span></h3>
          <p class="fs-hint">Copy an item in the game (Ctrl+C) and paste it here: every item of its base and rarity stands out in every filter, whatever the loot level.</p>
          <textarea class="fs-paste" rows="2" aria-labelledby="paste-title" placeholder="Paste an item here (Ctrl+V)"></textarea>
          <p class="fs-paste-result" id="paste-result" aria-live="polite"></p><ul class="fs-list" id="items"></ul></div>
      </section>
    </form>
    <aside class="fs-side">
      <section class="fs-preview" aria-label="Preview">
        <h2 id="preview-title"></h2><ul class="fs-drops" id="drops"></ul>
        <p class="fs-legend">Dashed: hidden in the game at this level. Indicative: the exact font and frame come from the game.</p></section>
      <section class="fs-download" aria-label="Download"><p class="fs-done" id="done" aria-live="polite"></p>
        <button type="button" class="fs-cta" id="download"><span>Download your filters</span><svg aria-hidden="true"><rect pathLength="1"></rect></svg></button>
        <p class="fs-file">filtersmith-filters.zip · 6 filters · 190 KB</p>
        <p><a href="#install" id="one">Only the filter for where I play now</a><br><span class="fs-file" id="one-file"></span></p></section>
    </aside>
  </div>
  <div class="fs-band" id="install"><div class="fs-after fs-wrap">
    <section class="fs-install"><h2 id="install-title">Install your filters</h2>
      <div class="fs-choices" role="radiogroup" aria-label="Your system">${names(FILTER_FOLDERS).map(([value, label]) => choice("radio", "system", value, label)).join("")}</div><ol id="steps"></ol>
      <p>As you progress, pick the next one in the same list: no need to come back here.</p>
      <p class="fs-weak">One filter only? Start at step 2. Client in another language? The menus have other names; the folder is the same.</p>
      <p class="fs-callout">Local filters don’t update by themselves: come back and download them again after a patch. Your answers are kept on this device.</p></section>
    <section class="fs-support"><p>Enjoying Filtersmith? <a href="#top">Buy me a coffee on <span class="fs-nowrap">Ko-fi</span></a>.</p><p>Support NeverSink too, whose filter this rests on: <a href="#top">Patreon</a>.</p></section>
  </div></div>
</main>
<footer class="fs-footer"><div class="fs-wrap">
  <div class="fs-footer-columns">
    <div><h2>Legal</h2><ul><li><a href="#top">Legal notice</a></li></ul></div>
    <div><h2>Project</h2><ul><li><a href="#top">Report a problem (GitHub)</a></li><li><a href="#top">NeverSink’s filter (MIT licence)</a></li></ul></div>
  </div>
  <div class="fs-footer-notes"><p>Built on NeverSink’s loot filter for PoE2 (MIT licence). Filtersmith adds a theme and the rules of your answers; everything else the filter shows and hides is NeverSink’s work.</p>
  <p>Filtersmith isn’t affiliated with or endorsed by Grinding Gear Games or NeverSink in any way. Path of Exile is a trademark of Grinding Gear Games.</p></div>
  <p class="fs-brand"><a class="fs-logo" href="#top">Filtersmith</a><br>by Sylent</p>
</div></footer>`;

let before = null;

// The system of the visitor is chosen for them; the guide of the two others stays one click away.
const showSystem = (system) => {
  $(`input[name=system][value=${system}]`).checked = true;
  $("#steps").innerHTML = installSteps(system).map((step) => `<li>${step}</li>`).join("");
};

function syncInputs() {
  const place = STAGES[stageIndex(state)].place;
  const answers = { ...state, place };
  for (const input of $$(".fs-questions input:not([type=range])")) {
    const value = answers[input.name];
    input.checked = Array.isArray(value) ? value.includes(input.value) : value === input.value;
    if (input.name === "craft") {
      input.disabled = state.league === "ssf";
      if (input.disabled) input.checked = input.value === "yes";
    }
  }
  for (const block of $$("[data-place]")) block.hidden = block.dataset.place !== place;
}

function update() {
  syncInputs();
  const level = levelOf(state);
  const stage = STAGES[stageIndex(state)];
  const [name, hides, forWhom] = LEVELS[level];
  const slider = $("input[name=level]");
  slider.value = level;
  slider.setAttribute("aria-valuetext", name);
  root.style.setProperty("--level", level);
  $("#level").innerHTML = `<strong>${name}</strong> <em>${state.shift ? "changed by you" : `suggested for ${stage.label}`}</em><p>${hides}<br>${forWhom}</p>${
    state.shift ? `<p>Your six filters all move by as many notches.</p><button type="button" class="fs-link" id="reset-level">Back to the suggestion (${LEVELS[stageIndex(state)][0]})</button>` : ""}`;
  $("#craft-hint").textContent = state.league === "ssf"
    ? "In SSF, you craft your own gear: the bases stay shown."
    : "Yes shows the bases worth crafting on (high item level, the best types). No hides them: fewer drops to sort.";
  for (const counter of $$("[data-count]")) {
    const count = state[counter.dataset.count].length;
    counter.innerHTML = count ? `${count} chosen <button type="button" class="fs-link" data-clear="${counter.dataset.count}">Clear</button>` : "";
  }
  const theme = FILTER_THEMES[state.theme];
  root.style.setProperty("--ground-image", groundOf(state.theme));
  $("#preview-title").innerHTML = `Preview <span>${THEME_NAMES[state.theme]} · ${name}</span>`;
  $("#drops").innerHTML = exampleDrops(state).map((drop) => dropLabel(drop, theme)).join("");
  $("#one-file").textContent = `${stage.file} · 290 KB`;
  $("#items").innerHTML = state.items.map((item, index) => `<li><span>${item.rarity} · <b>${item.base}</b></span><button type="button" class="fs-link" data-remove="${index}" aria-label="Remove ${item.base}">Remove</button></li>`).join("") +
    (state.items.length ? `<li class="fs-total">${state.items.length} of 20 items</li>` : "");
  // Shown only once an answer is no longer the suggested one, and undone in one click.
  const changed = JSON.stringify(state) !== JSON.stringify(SUGGESTED);
  $("#reset").innerHTML = changed ? `<button type="button" class="fs-link" id="to-defaults">Reset to defaults</button>`
    : before ? `Back to the defaults. <button type="button" class="fs-link" id="undo">Undo</button>` : "";
  window.dispatchEvent(new Event("fs-update"));
}

// A sample of the reading of src/lib/items/pasted.ts: the rarity and the last line of the name.
function pasteItem(text) {
  const lines = text.trim().split(/\r?\n/);
  const rarity = lines.find((line) => line.startsWith("Rarity: "))?.slice(8);
  const result = $("#paste-result");
  result.classList.toggle("is-error", !rarity);
  if (!rarity) return void (result.textContent = "This isn’t the text of an item copied in the game: hover the item, press Ctrl+C, then paste it here.");
  const start = lines.findIndex((line) => line.startsWith("Rarity: ")) + 1;
  const base = rarity === "Rare" || rarity === "Unique" ? lines[start + 1] : lines[start];
  const kind = rarity === "Normal" || rarity === "Magic" ? "Normal or magic" : rarity;
  if (state.items.some((item) => item.base === base && item.rarity === kind)) return void (result.textContent = "Already in your items.");
  state.items.unshift({ rarity: kind, base });
  $(".fs-paste").value = "";
  result.textContent = `✓ Added: ${kind} · ${base}`;
  update();
}

document.body.innerHTML = page();
document.addEventListener("change", ({ target }) => {
  const { name, value, checked } = target;
  if (name === "system") return showSystem(value);
  if (name === "place") state.stage = STAGES.find((stage) => stage.place === value).id;
  else if (name === "classes" || name === "weapons" || name === "defences") {
    state[name] = $$(`input[name=${name}]:checked`).map((input) => input.value);
    if (name === "classes") {
      // Several classes: all of theirs; the player then changes them.
      state.weapons = [...new Set(state.classes.flatMap((key) => CLASSES[key][1]))];
      state.defences = [...new Set(state.classes.map((key) => CLASSES[key][2]))];
    }
  } else if (name in state && checked) state[name] = value;
  else return;
  update();
});
document.addEventListener("input", ({ target }) => {
  if (target.name === "level") { state.shift = Number(target.value) - stageIndex(state); update(); }
  if (target.classList.contains("fs-paste") && target.value.trim()) pasteItem(target.value);
});
document.addEventListener("click", ({ target }) => {
  const { clear, remove } = target.dataset ?? {};
  if (clear) { state[clear] = []; update(); }
  if (remove) { state.items.splice(Number(remove), 1); update(); }
  if (target.id === "reset-level") { state.shift = 0; update(); }
  if (target.id === "to-defaults") { before = state; state = structuredClone(SUGGESTED); update(); $("#undo").focus(); }
  if (target.id === "undo") { state = before; before = null; update(); }
  const button = target.closest?.("#download");
  if (button) {
    const label = button.querySelector("span");
    button.disabled = true;
    label.textContent = "Building your filters…";
    setTimeout(() => {
      button.disabled = false;
      label.textContent = "Download again";
      window.burst();
      $("#done").innerHTML = `✓ Downloaded: filtersmith-filters.zip<br><a href="#install">Now install them: 4 steps, just below</a>`;
    }, 900);
  }
});
// The viewer changes the look and the answers without reloading, so that a comparison keeps its place.
window.setLook = (key, value) => { root.dataset[key] = value; window.dispatchEvent(new Event("fs-update")); };
window.setAnswers = (_, which) => { before = null; state = structuredClone(which === "suggested" ? SUGGESTED : SAMPLE); update(); };
update();
const agent = navigator.userAgent;
showSystem(params.get("system") ?? (/Mac/.test(agent) ? "mac" : /Linux|X11/.test(agent) && !/Android/.test(agent) ? "linux" : "windows"));
