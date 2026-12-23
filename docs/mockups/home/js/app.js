// The page itself: drawn once, then only what an answer changes is updated, so that the focus stays.
const root = document.documentElement;
const params = new URLSearchParams(location.search);
// The open decisions of the viewer: what is a tab goes to the attributes, what is a slider to HEXAGONS.
const LOOK = { ground: "theme", button: "full", reach: "top" };
for (const [key, fallback] of Object.entries(LOOK)) root.dataset[key] = params.get(key) ?? fallback;
const HEXAGONS = { turn: 15, side: 32, line: 9 };
for (const key of Object.keys(HEXAGONS)) if (params.has(key)) HEXAGONS[key] = Number(params.get(key));
let lang = params.get("lang") === "fr" ? "fr" : "en";
let text = TEXTS[lang];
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
const question = (id, title, hint, body, several = "") => `<div class="fs-question" role="group" aria-labelledby="${id}">
  <h3 id="${id}"><span class="fs-title">${title}</span>${several ? `<span class="fs-count" data-count="${several}"></span>` : ""}</h3>
  ${hint ? `<p class="fs-hint">${hint}</p>` : ""}${body}</div>`;
const named = (keys, labels) => keys.map((key) => [key, labels[key]]);
const choices = (type, name, entries) => `<div class="fs-choices">${entries.map(([value, label]) => choice(type, name, value, label)).join("")}</div>`;
const stagesOf = (place) => named(STAGES.filter((stage) => stage.place === place).map((stage) => stage.id), text.stages);

// A honeycomb of thin lines, turned: one SVG pattern, no image to load.
const hexagons = (id) => `<svg class="fs-hexagons" aria-hidden="true"><defs><pattern id="${id}" patternUnits="userSpaceOnUse"><path fill="none" stroke="#fff"></path></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"></rect></svg>`;
function drawHexagons() {
  const { turn, side, line } = HEXAGONS;
  const width = side * Math.sqrt(3);
  for (const pattern of $$(".fs-hexagons pattern")) {
    pattern.setAttribute("width", width);
    pattern.setAttribute("height", side * 3);
    pattern.setAttribute("patternTransform", `rotate(${turn})`);
    // The hexagon in the middle of the pattern and the edge under it; its neighbours draw the rest.
    pattern.firstChild.setAttribute("d", `M${width / 2} ${side * 3}V${side * 2}L0 ${side * 1.5}V${side / 2}L${width / 2} 0L${width} ${side / 2}V${side * 1.5}L${width / 2} ${side * 2}`);
    pattern.firstChild.setAttribute("stroke-opacity", line / 100);
  }
}

const themeTile = (id) => {
  const rows = FILTER_THEMES[id].rows;
  const chip = (row, label) => `<i class="fs-chip" style="font-style:normal;color:${rows[row].text};background:${rows[row].background};border-color:${rows[row].border}">${label}</i>`;
  return tile("radio", "theme", id, text.themes[id], ["majorCurrency", "unique", "gem", "waystone"].map((row, index) => chip(row, text.chips[index])).join(""))
    .replace('class="fs-tile-art"', `class="fs-tile-art" style="--ground-image:${groundOf(id)}"`);
};

const page = () => `
<div class="fs-top" id="top">${hexagons("hexagons-top")}
  <header class="fs-header fs-wrap"><a class="fs-logo" href="#top">Filtersmith</a>
    <nav class="fs-languages" aria-label="${text.languages}">${[["en", "English"], ["fr", "Français"]].map(([key, name]) => `<a href="?lang=${key}" lang="${key}" hreflang="${key}" data-lang="${key}" aria-label="${name}"${key === lang ? ` aria-current="true"` : ""}>${key.toUpperCase()}</a>`).join("")}</nav></header>
  <section class="fs-hero fs-wrap"><h1>${text.title}</h1><p>${text.lead}</p><p class="fs-phone-note">${text.phoneNote}</p></section></div>
<main>
  <div class="fs-columns fs-wrap">
    <form class="fs-questions" onsubmit="return false">
      <section class="fs-group"><h2>${text.groups.character}</h2>
        ${question("where", text.where, "", `${choices("radio", "place", [["campaign", text.campaign], ["maps", text.endgame]])}
          <div data-place="campaign">${tiles("acts", "radio", "stage", stagesOf("campaign"), 2, 1)}</div>
          <div data-place="maps">${tiles("waystones", "radio", "stage", stagesOf("maps"), 4)}</div>
          <p class="fs-note">${text.allStages}</p>`)}
        ${question("class", text.class, text.classHint, tiles("portraits", "checkbox", "classes", named(Object.keys(CLASSES), text.classes), 5, 3), "classes")}
        ${question("weapon", text.weapon, text.weaponHint, `<h4>${text.mainHand}</h4>${tiles("gear", "checkbox", "weapons", named(Object.keys(MAIN_HAND), text.weapons), 7)}
          <h4>${text.offHand}</h4>${tiles("gear", "checkbox", "weapons", named(Object.keys(OFF_HAND), text.weapons), 7)}`, "weapons")}
        ${question("defence", text.defence, text.defenceHint, choices("checkbox", "defences", named(DEFENCES, text.defences)), "defences")}
      </section>
      <section class="fs-group"><h2>${text.groups.loot}</h2>
        ${question("league", text.league, text.leagueHint, choices("radio", "league", [["trade", text.trade], ["ssf", text.ssf]]))}
        ${question("craft", text.craft, `<span id="craft-hint"></span>`, choices("radio", "craft", [["yes", text.yes], ["no", text.no]]))}
        ${question("scrolls", text.scrolls, text.scrollsHint, choices("radio", "scrolls", [["show", text.show], ["discreet", text.discreet], ["hide", text.hide]]))}
        ${question("amount", text.level, text.levelHint, `
          <div class="fs-slider"><input type="range" name="level" min="0" max="6" step="1" aria-labelledby="amount"><div class="fs-ticks" aria-hidden="true">${LEVELS.map(() => "<i></i>").join("")}</div>
          <div class="fs-ends"><span>${text.more}</span><span>${text.less}</span></div></div><div class="fs-level" id="level" aria-live="polite"></div>`)}
      </section>
      <section class="fs-group"><h2>${text.groups.look}</h2>
        ${question("theme", text.theme, text.themeHint, `<div class="fs-tiles fs-themes" style="--columns:3;--phone:3">${THEMES.map(themeTile).join("")}</div>`)}
      </section>
      <section class="fs-group fs-items"><h2>${text.groups.items} <span class="fs-tag">${text.optional}</span></h2>
        <div class="fs-question"><h3 id="paste-title"><span class="fs-title">${text.paste}</span></h3><p class="fs-hint">${text.pasteHint}</p>
          <textarea class="fs-paste" rows="2" aria-labelledby="paste-title" placeholder="${text.pasteHere}"></textarea>
          <p class="fs-paste-result" id="paste-result" aria-live="polite"></p><ul class="fs-list" id="items"></ul></div>
      </section>
    </form>
    <aside class="fs-side">
      <section class="fs-preview" aria-labelledby="preview-title"><h2 id="preview-title"></h2><ul class="fs-drops" id="drops"></ul><p class="fs-legend">${text.legend}</p></section>
      <section class="fs-download" aria-labelledby="download"><p class="fs-done" id="done" aria-live="polite"></p>
        <button type="button" class="fs-cta" id="download"><span>${text.download}</span><svg aria-hidden="true"><rect pathLength="1"></rect></svg></button>
        <p class="fs-file">${text.downloadFile}</p>
        <p><a href="#install" id="one">${text.one}</a><br><span class="fs-file" id="one-file"></span></p></section>
    </aside>
  </div>
  <div class="fs-band" id="install"><div class="fs-after fs-wrap">
    <section class="fs-install"><h2>${text.install}</h2>
      <div role="radiogroup" aria-label="${text.system}">${choices("radio", "system", Object.entries(SYSTEMS))}</div><ol id="steps"></ol>
      <p>${text.next}</p><p class="fs-weak">${text.clientLanguage}</p><p class="fs-callout">${text.updates}</p></section>
    <section class="fs-support"><p>${text.coffee}</p><p>${text.patreon}</p></section>
  </div></div>
</main>
<footer class="fs-footer">${hexagons("hexagons-footer")}<div class="fs-wrap">
  <div class="fs-footer-columns">
    <div><h2>${text.legal}</h2><ul><li><a href="#top">${text.legalNotice}</a></li></ul></div>
    <div><h2>${text.project}</h2><ul><li><a href="#top">${text.report}</a></li><li><a href="#top">${text.neversink}</a></li></ul></div>
  </div>
  <div class="fs-footer-notes"><p>${text.built}</p><p>${text.affiliation}</p></div>
  <p class="fs-brand"><a class="fs-logo" href="#top">Filtersmith</a><br>${text.by}</p>
</div></footer>`;

const agent = navigator.userAgent;
let system = params.get("system") ?? (/Mac/.test(agent) ? "mac" : /Linux|X11/.test(agent) && !/Android/.test(agent) ? "linux" : "windows");
// The system of the visitor is chosen for them; the guide of the two others stays one click away.
const showSystem = (chosen) => {
  system = chosen;
  $(`input[name=system][value=${system}]`).checked = true;
  const { steps } = text;
  const path = FOLDERS[system] ? `<code>${FOLDERS[system]}</code>` : "";
  const help = `<small>${steps[system]}</small>`;
  const drop = system === "linux" ? steps.linuxDrop + path + help : steps.drop + help + path;
  $("#steps").innerHTML = [steps.unzip, steps.open, drop, steps.pick].map((step) => `<li>${step}</li>`).join("");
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
  const name = LEVELS[level];
  const [hides, forWhom] = text.levels[level];
  const slider = $("input[name=level]");
  slider.value = level;
  slider.setAttribute("aria-valuetext", name);
  root.style.setProperty("--level", level);
  $("#level").innerHTML = `<strong>${name}</strong> <em>${state.shift ? text.changed : text.suggestedFor(text.stages[stage.id])}</em><p>${hides}<br>${forWhom}</p>${
    state.shift ? `<p>${text.allMove}</p><button type="button" class="fs-link" id="reset-level">${text.backTo(LEVELS[stageIndex(state)])}</button>` : ""}`;
  $("#craft-hint").textContent = state.league === "ssf" ? text.craftSsf : text.craftHint;
  for (const counter of $$("[data-count]")) {
    const count = state[counter.dataset.count].length;
    counter.innerHTML = count ? `${text.chosen(count)} <button type="button" class="fs-link" data-clear="${counter.dataset.count}">${text.clear}</button>` : "";
  }
  const theme = FILTER_THEMES[state.theme];
  root.style.setProperty("--ground-image", groundOf(state.theme));
  $("#preview-title").innerHTML = `${text.preview} <span>${text.themes[state.theme]} · ${name}</span>`;
  $("#drops").innerHTML = exampleDrops(state).map((drop) => dropLabel(drop, theme)).join("");
  $("#one-file").textContent = `${stage.file} · 290 ${text.kb}`;
  $("#items").innerHTML = state.items.map((item, index) => `<li><span>${text.rarities[item.rarity] ?? item.rarity} · <b>${item.base}</b></span><button type="button" class="fs-link" data-remove="${index}" aria-label="${text.remove} ${item.base}">${text.remove}</button></li>`).join("") +
    (state.items.length ? `<li class="fs-total">${text.total(state.items.length)}</li>` : "");
}

// A sample of the reading of src/lib/items/pasted.ts: the rarity and the last line of the name.
function pasteItem(copied) {
  const lines = copied.trim().split(/\r?\n/);
  const rarity = lines.find((line) => line.startsWith("Rarity: "))?.slice(8);
  const result = $("#paste-result");
  result.classList.toggle("is-error", !rarity);
  if (!rarity) return void (result.textContent = text.pasteError);
  const start = lines.findIndex((line) => line.startsWith("Rarity: ")) + 1;
  const base = rarity === "Rare" || rarity === "Unique" ? lines[start + 1] : lines[start];
  const kind = rarity === "Normal" || rarity === "Magic" ? "Normal or magic" : rarity;
  if (state.items.some((item) => item.base === base && item.rarity === kind)) return void (result.textContent = text.pasteTwice);
  state.items.unshift({ rarity: kind, base });
  $(".fs-paste").value = "";
  result.textContent = `${text.pasteAdded} ${text.rarities[kind] ?? kind} · ${base}`;
  update();
}

// Drawn again in the other language: the answers and the place in the page are kept.
function draw() {
  const place = scrollY;
  text = TEXTS[lang];
  root.lang = text.htmlLang;
  document.body.innerHTML = page();
  drawHexagons();
  update();
  showSystem(system);
  scrollTo({ top: place, behavior: "instant" });
}
draw();
document.addEventListener("change", ({ target }) => {
  const { name, value, checked } = target;
  if (name === "system") return showSystem(value);
  if (name === "place") state.stage = STAGES.find((stage) => stage.place === value).id;
  else if (name === "classes" || name === "weapons" || name === "defences") {
    state[name] = $$(`input[name=${name}]:checked`).map((input) => input.value);
    if (name === "classes") {
      // Several classes: all of theirs; the player then changes them.
      state.weapons = [...new Set(state.classes.flatMap((key) => CLASSES[key][0]))];
      state.defences = [...new Set(state.classes.map((key) => CLASSES[key][1]))];
    }
  } else if (name in state && checked) state[name] = value;
  else return;
  update();
});
document.addEventListener("input", ({ target }) => {
  if (target.name === "level") { state.shift = Number(target.value) - stageIndex(state); update(); }
  if (target.classList.contains("fs-paste") && target.value.trim()) pasteItem(target.value);
});
document.addEventListener("click", (event) => {
  const { target } = event;
  if (target.dataset?.lang) {
    event.preventDefault();
    // In the viewer, the two frames change together.
    if (parent !== window && parent.setVariant) parent.setVariant("lang", target.dataset.lang);
    else window.setLang("lang", target.dataset.lang);
    $(`[data-lang=${lang}]`).focus({ preventScroll: true });
    return;
  }
  const { clear, remove } = target.dataset ?? {};
  if (clear) { state[clear] = []; update(); }
  if (remove) { state.items.splice(Number(remove), 1); update(); }
  if (target.id === "reset-level") { state.shift = 0; update(); }
  const button = target.closest?.("#download");
  if (button) {
    const label = button.querySelector("span");
    button.disabled = true;
    label.textContent = text.building;
    setTimeout(() => {
      button.disabled = false;
      label.textContent = text.again;
      $("#done").innerHTML = `${text.done}<br><a href="#install">${text.doneNext}</a>`;
    }, 900);
  }
});
// The viewer changes the look and the answers without reloading, so that a comparison keeps its place.
window.setLook = (key, value) => { root.dataset[key] = value; };
window.setHexagons = (key, value) => { HEXAGONS[key] = Number(value); drawHexagons(); };
window.setLang = (_, value) => { lang = value; draw(); };
window.setAnswers = (_, which) => { state = structuredClone(which === "suggested" ? SUGGESTED : SAMPLE); update(); };
