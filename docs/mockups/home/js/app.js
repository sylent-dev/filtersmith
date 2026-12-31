// The page itself: drawn once, then only what an answer changes is updated, so that the focus stays.
const root = document.documentElement;
const params = new URLSearchParams(location.search);
let lang = params.get("lang") === "fr" ? "fr" : "en";
let text = TEXTS[lang];
// The state of the page the viewer asks for (js/states.js): the answers, and what happened.
let shown = params.get("state") in STATES ? params.get("state") : "answers";
let { answers: state, moment } = stateOf(shown);

const agent = navigator.userAgent;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const tile = (type, name, value, label, art) => `<label class="fs-tile"><input type="${type}" name="${name}" value="${value}">
  <span class="fs-tile-art">${art}</span><span class="fs-tile-name"><span>${label}</span></span></label>`;
const choice = (type, name, value, label) => `<label class="fs-choice"><input type="${type}" name="${name}" value="${value}"><span>${label}</span></label>`;
const image = (file) => `<img data-image="${file}" alt="" decoding="async">`;
// `kind`: portraits or gear; `phone`: the columns at phone width.
const tiles = (kind, type, name, entries, columns, phone = 4) => `<div class="fs-tiles fs-${kind}" style="--columns:${columns};--phone:${phone}">${entries.map(([value, label]) => tile(type, name, value, label, image(kind === "portraits" ? `class-${value}` : value))).join("")}</div>`;
const question = (id, title, hint, body) => `<div class="fs-question" role="group" aria-labelledby="${id}">
  <h3 id="${id}"><span class="fs-title">${title}</span></h3>
  ${hint ? `<p class="fs-hint">${hint}</p>` : ""}${body}</div>`;
const named = (keys, labels) => keys.map((key) => [key, labels[key]]);
const choices = (type, name, entries) => `<div class="fs-choices">${entries.map(([value, label]) => choice(type, name, value, label)).join("")}</div>`;
// A stage carries the loot level of its filter, written by drawStageLevels.
const stageTile = ({ id }) => tile("radio", "stage", id, `${text.stages[id]}<small data-level-of="${id}"></small>`, image(id));

const themeTile = (id) => {
  const rows = FILTER_THEMES[id].rows;
  const chip = (row, label) => `<i class="fs-chip" style="font-style:normal;color:${rows[row].text};background:${rows[row].background};border-color:${rows[row].border}">${label}</i>`;
  return tile("radio", "theme", id, text.themes[id], ["topTier", "unique", "gem", "waystone"].map((row, index) => chip(row, text.chips[index])).join(""))
    .replace('class="fs-tile-art"', `class="fs-tile-art" data-ground="${id}"`);
};

const pasteHow = () => full() ? text.full : `${text.pasteHere} <kbd>${/Mac/.test(agent) ? "⌘V" : "Ctrl+V"}</kbd>`;

// What needs JavaScript: the questions, the preview and the download.
const tool = () => `<form class="fs-questions" onsubmit="return false">
      ${moment.welcome ? `<p class="fs-welcome">${text.welcome}</p>` : ""}
      <section class="fs-group">${heading(text.groups.character)}
        ${question("where", text.where, text.whereHint, `<div class="fs-tiles fs-stages" style="--columns:6;--phone:3">${STAGES.map(stageTile).join("")}</div>
          <h4 class="fs-amount" id="amount">${text.amount}</h4>${slider()}<div class="fs-level" id="level" aria-live="polite"></div>`)}
        ${question("class", text.class, text.classHint, tiles("portraits", "checkbox", "classes", named(Object.keys(CLASSES), text.classes), 5, 3))}
        ${question("weapon", text.weapon, text.weaponHint, `<h4>${text.mainHand}</h4>${tiles("gear", "checkbox", "weapons", named(Object.keys(MAIN_HAND), text.weapons), 7)}
          <h4>${text.offHand}</h4>${tiles("gear", "checkbox", "weapons", named(Object.keys(OFF_HAND), text.weapons), 7)}`)}
        ${question("defence", text.defence, text.defenceHint, choices("checkbox", "defences", named(DEFENCES, text.defences)))}
      </section>
      <section class="fs-group">${heading(text.groups.loot, WEAPONS.loot)}
        ${question("league", text.league, text.leagueHint, choices("radio", "league", [["trade", text.trade], ["ssf", text.ssf]]))}
        ${question("craft", text.craft, `<span id="craft-hint"></span>`, choices("radio", "craft", [["yes", text.yes], ["no", text.no]]))}
        ${question("ranks", text.ranked, text.rankedHint, rankLines())}
      </section>
      <section class="fs-group">${heading(text.groups.look, WEAPONS.look)}
        ${question("theme", text.theme, text.themeHint, `<div class="fs-tiles fs-themes" style="--columns:3;--phone:3">${THEMES.map(themeTile).join("")}</div>`)}
      </section>
      <section class="fs-group fs-items">${heading(text.groups.items, WEAPONS.items)}
        <div class="fs-question"><h3 id="paste-title"><span class="fs-title">${text.paste}</span></h3><p class="fs-hint">${text.pasteHint}</p>
          <div class="fs-paste-zone"><textarea class="fs-paste" rows="2" aria-labelledby="paste-title" aria-describedby="paste-how" placeholder=" "></textarea>
            <p class="fs-paste-how" id="paste-how">${pasteHow()}</p></div>
          <p class="fs-paste-result" id="paste-result" aria-live="polite"></p><ul class="fs-list" id="items"></ul></div>
        <p class="fs-reset"><button type="button" class="fs-button" id="reset-all">${text.reset}</button></p>
      </section>
    </form>
    <aside class="fs-side">
      <section class="fs-preview" aria-labelledby="preview-title" data-ground><h2 id="preview-title"></h2><ul class="fs-drops" id="drops"></ul><p class="fs-legend">${text.legend}</p></section>
      <section class="fs-download" aria-labelledby="download">
        <button type="button" class="fs-cta" id="download"><span>${text.download}</span></button>
        <div class="fs-result" id="result" aria-live="polite"></div><p class="fs-file" id="zip">${text.downloadFile}</p></section>
      <p class="fs-one"><button type="button" class="fs-link" id="one">${text.one}<br><span class="fs-file" id="one-file"></span></button></p>
    </aside>`;

// A page or a state of the mock-up, by its address: the viewer moves its two frames together.
const pageOf = (name) => `home-site.html?${new URLSearchParams({ lang, state: name })}`;
const HOME = "answers";

const homeTitle = () => `<section class="fs-hero fs-wrap"><h1><span class="fs-game${discordTyped ? "" : " is-arriving"}">Path of Exile 2</span> ${text.title}</h1><p>${text.lead}</p>${discordMessage()}<p class="fs-phone-note">${text.phoneNote}</p></section>`;
const homePage = () => `<main>
  <div class="fs-columns fs-wrap">
    ${moment.noScript ? `<section class="fs-no-script"><p>${text.noScript}</p><p><a href="https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2">${text.noScriptTake}</a></p></section>` : tool()}
    <section class="fs-band" id="install"><div class="fs-install">${heading(text.install, WEAPONS.install)}
      <div role="radiogroup" aria-label="${text.system}">${choices("radio", "system", Object.entries(SYSTEMS))}</div><div id="steps"></div></div></section>
  </div>
</main>`;
// The logo leads to the home page: from the home page itself, to its top.
const homeLink = (words) => moment.legal || moment.notFound ? `<a class="fs-logo" href="${pageOf(HOME)}" data-state="${HOME}">${words}</a>` : `<a class="fs-logo" href="#top">${words}</a>`;

// What surrounds the pages, the home page, the legal notice (js/legal.js) and the not-found page
// (js/not-found.js), is the same.
const page = () => `
<aside class="fs-donation" aria-label="${text.support}"><p><span>${text.free}</span> <a href="#top">${text.supportIt}</a></p></aside>
<div class="fs-top${moment.notFound ? " is-header" : ""}" id="top">${cubes("cubes-top")}
  <header class="fs-header fs-wrap">${homeLink(`${logo()}Filtersmith`)}
    <nav class="fs-languages" aria-label="${text.languages}">${[["en", "English"], ["fr", "Français"]].map(([key, name]) => `<a href="?lang=${key}" lang="${key}" hreflang="${key}" data-lang="${key}" aria-label="${name}"${key === lang ? ` aria-current="true"` : ""}>${key.toUpperCase()}</a>`).join("")}</nav></header>
  ${moment.notFound ? "" : moment.legal ? legalTitle() : homeTitle()}</div>
${moment.notFound ? notFoundPage() : moment.legal ? legalPage() : homePage()}
<footer class="fs-footer"><div class="fs-footer-links">${cubes("cubes-footer")}<div class="fs-wrap fs-footer-columns">
    <div><h2>${text.legal}</h2><ul><li><a href="${pageOf("legal")}" data-state="legal"${moment.legal ? ` aria-current="page"` : ""}>${text.legalNotice}</a></li></ul></div>
    <div><h2>${text.project}</h2><ul><li><a href="#top">${text.report}</a></li><li><a href="#top">${text.neversink}</a></li><li><a href="#top">${text.patreon}</a></li></ul></div>
    <div><h2>${text.community}</h2><ul><li><a href="${DISCORD}" target="_blank" rel="noopener">${text.discord}</a></li></ul></div>
    <div><h2>${text.tools}</h2><ul><li><a href="https://exile-market.sylent.tools/${lang === "fr" ? "fr/" : ""}" target="_blank" rel="noopener">Exile Market</a></li></ul></div>
  </div></div><div class="fs-wrap">
  <div class="fs-footer-notes"><p>${text.built}</p><p>${text.affiliation}</p></div>
  <p class="fs-brand"><span class="fs-watermark" aria-hidden="true">${logo(320)}</span>${homeLink("Filtersmith")}<br>${text.by} <a href="https://sylent.art" target="_blank" rel="noopener">Sylent</a></p>
</div></footer>`;


let system = params.get("system") ?? (moment.folder ? "windows" : /Mac/.test(agent) ? "mac" : /Linux|X11/.test(agent) && !/Android/.test(agent) ? "linux" : "windows");
// The last step names the file of the stage chosen in the first question.
const nameFile = () => { for (const name of $$("#steps [data-file]")) name.textContent = STAGES[stageIndex(state)].file.replace(".filter", ""); };
// The system of the visitor is chosen for them; the guide of the two others stays one click away.
const showSystem = (chosen) => {
  if (!$("#steps")) return;
  system = chosen;
  $(`input[name=system][value=${system}]`).checked = true;
  $("#steps").innerHTML = guide();
  nameFile();
};

function syncInputs() {
  for (const input of $$(".fs-questions input:not([type=range])")) {
    const value = state[input.name];
    input.checked = Array.isArray(value) ? value.includes(input.value) : value === input.value;
    if (input.name === "craft") {
      input.disabled = state.league === "ssf";
      if (input.disabled) input.checked = input.value === "yes";
    }
  }
}

// The button and what is said under it: nothing yet, the files being built, downloaded (with what was
// left out of them), or not built. The button of the failure is the big one, which tries again; after
// one filter alone, it still offers the pack.
const report = () => `<a href="https://github.com/sylent-dev/filtersmith/issues" target="_blank" rel="noopener">${text.report}</a>`;
function drawDownload() {
  const { download, alone, leftOut } = moment;
  $("#download").disabled = download === "building";
  $("#download span").textContent = { building: text.building, done: alone ? text.download : text.again, notLoaded: text.tryAgain }[download] ?? text.download;
  $("#zip").hidden = Boolean(download);
  const file = alone ? STAGES[stageIndex(state)].file : "filtersmith-filters.zip";
  const gone = state.items.filter((item) => item.gone).map(({ base }) => base);
  // One line for the rules and one for the items, however many there are.
  const lines = [text.leftOutRules(text.leftOutRuleName), text.leftOutItems(text.andMore(gone[0], gone.length - 1))];
  const warnings = leftOut ? `<ul class="fs-warnings">${lines.map((line) => `<li>${line}</li>`).join("")}</ul>` : "";
  $("#result").innerHTML = {
    done: `<p>${text.done}<span class="fs-done-file"> · ${file}</span></p><p><a class="fs-next" href="#install">${alone ? text.doneOneNext : text.doneNext}</a></p>${warnings}`,
    notLoaded: `<p class="is-error">${text.notLoaded}</p><p>${report()}</p>`,
    notBuilt: `<p class="is-error">${text.notBuilt}</p><p>${report()}</p>`,
  }[download] ?? "";
}
function download(alone) {
  moment = { ...moment, download: "building", alone, leftOut: false };
  drawDownload();
  setTimeout(() => { moment.download = "done"; drawDownload(); showSystem(system); }, 900);
}

const full = () => state.items.length >= 20;
const itemLine = (item, index) => `<li><span>${text.rarities[item.rarity] ?? item.rarity} · <b>${item.base}</b>${
  item.gone ? `<small>${text.gone}</small>` : item.rarity === "Unique" ? `<small>${text.everyUnique}</small>` : ""}</span><button type="button" class="fs-link" data-remove="${index}" aria-label="${text.remove} ${item.base}">${text.remove}</button></li>`;

/** Writes the loot level of each of the six filters on its stage: the slider moves the six. */
function drawStageLevels() {
  for (const place of $$("[data-level-of]")) {
    const name = LEVELS[levelOf({ ...state, stage: place.dataset.levelOf })];
    const moved = place.textContent && place.textContent !== name;
    place.textContent = name;
    if (moved && !matchMedia("(prefers-reduced-motion: reduce)").matches) place.animate([{ opacity: 0, transform: "translateY(5px)" }, {}], { duration: 260, easing: "ease-out" });
  }
}

function update() {
  if (moment.noScript || moment.legal || moment.notFound) return;
  syncInputs();
  const level = levelOf(state);
  const stage = STAGES[stageIndex(state)];
  const name = LEVELS[level];
  const [hides, forWhom] = text.levels[level];
  const range = $("input[name=level]");
  const mark = state.shift + REACH;
  range.value = mark;
  moveSlider(mark);
  range.setAttribute("aria-valuetext", name);
  drawStageLevels();
  // For whom the level is: said only once the slider is moved, since the stage says it otherwise.
  $("#level").innerHTML = `<strong>${name}</strong> <em>· ${text.stages[stage.id]}</em><p>${hides}${state.shift ? `<br>${forWhom}` : ""}</p>${
    state.shift ? `<button type="button" class="fs-link" id="reset-level">${text.back}</button>` : ""}`;
  $("#craft-hint").textContent = state.league === "ssf" ? text.craftSsf : text.craftHint;
  const theme = FILTER_THEMES[state.theme];
  $(".fs-preview").dataset.ground = state.theme;
  watchImages();
  $("#preview-title").innerHTML = `${text.preview} <span>${text.stages[stage.id]} · ${name}</span>`;
  drawRanks(state);
  $("#drops").innerHTML = exampleDrops(state).map((drop) => dropLabel(drop, theme)).join("");
  if ($("#steps [data-file]")) nameFile();
  $("#one-file").textContent = stage.file;
  $("#items").innerHTML = state.items.map(itemLine).join("");
  $(".fs-paste").disabled = full();
  if (!$("#paste-how").classList.contains("is-pasted")) $("#paste-how").innerHTML = pasteHow();
  drawDownload();
}

// A sample of the reading of src/lib/items/pasted.ts: the rarity and the last line of the name.
// The field never shows the copied text, thirty lines long: only the name of the item, for a moment.
let pasteWait;
const refuse = (reason) => {
  const result = $("#paste-result");
  result.classList.add("is-error");
  result.classList.remove("fs-unseen");
  result.textContent = text.refused[reason];
};
function pasteItem(copied) {
  const field = $("#paste-how");
  clearTimeout(pasteWait);
  field.classList.remove("is-pasted");
  field.innerHTML = pasteHow();
  const lines = copied.trim().split(/\r?\n/);
  const start = lines.findIndex((line) => /^(Rarity|Rareté)\s?: /.test(line)) + 1;
  if (!start) return refuse(/^\S.*: .*\r?\n\S.*: /.test(copied.trim()) ? "language" : "notItem");
  const french = { Normal: "Normal", Magique: "Magic", Rare: "Rare", Unique: "Unique", Monnaie: "Currency", Gemme: "Gem" };
  const written = lines[start - 1].split(": ")[1].trim();
  const rarity = french[written] ?? written;
  const base = rarity === "Rare" || rarity === "Unique" ? lines[start + 1] : lines[start];
  if (/Waystone|Uncut|Tablet|Logbook|Ultimatum|Pierre de téléportation|brute/.test(base)) return refuse("tier");
  if (rarity === "Gem") return refuse("gem");
  const kind = rarity === "Normal" || rarity === "Magic" ? "Normal or magic" : rarity;
  if (state.items.some((item) => item.base === base && item.rarity === kind)) return refuse("twice");
  state.items.unshift({ rarity: kind, base });
  field.innerHTML = text.pasted(base);
  field.classList.add("is-pasted");
  pasteWait = setTimeout(() => { $("#paste-how").classList.remove("is-pasted"); $("#paste-how").innerHTML = pasteHow(); }, 2600);
  // Said to a screen reader; the eye reads it in the field.
  const result = $("#paste-result");
  result.classList.remove("is-error");
  result.classList.add("fs-unseen");
  result.innerHTML = text.pasted(base);
  answered();
}

// On a computer, the preview and its button are held at the middle of the screen, whatever their
// height, from the first question to the end of the page.
const holdSide = () => {
  const side = $(".fs-side");
  if (!side) return;
  side.style.setProperty("--side-top", `${Math.max(8, Math.round((innerHeight - side.offsetHeight) / 2))}px`);
};
const sideWatch = new ResizeObserver(holdSide);
addEventListener("resize", holdSide);


// Drawn again in the other language: the answers and the place in the page are kept.
function draw() {
  const place = scrollY;
  text = TEXTS[lang];
  root.lang = text.htmlLang;
  document.body.innerHTML = page();
  drawCubes();
  sliderLevel = null;
  update();
  sideWatch.disconnect();
  if ($(".fs-side")) sideWatch.observe($(".fs-side"));
  showSystem(system);
  scrollTo({ top: place, behavior: "instant" });
  drawHeadings();
  watchImages();
  watchCuts();
}
// An answer changed after a download: the files no longer hold it, so the button offers them again.
function answered() {
  if (moment.download !== "building") moment = { ...moment, download: null, leftOut: false };
  update();
}
draw();
document.addEventListener("change", ({ target }) => {
  const { name, value, checked } = target;
  if (name === "system") return showSystem(value);
  if (name === "classes" || name === "weapons" || name === "defences") {
    state[name] = $$(`input[name=${name}]:checked`).map((input) => input.value);
    if (name === "classes") {
      // A class adds its gear; taken off, it takes back what no other class fills in. What the
      // player changed by hand stays (src/lib/profile/classes.ts, withClass).
      const [weapons, defence] = CLASSES[value];
      const left = state.classes.flatMap((key) => [...CLASSES[key][0], CLASSES[key][1]]);
      const changed = (now, own) => checked ? [...new Set([...now, ...own])] : now.filter((one) => !own.includes(one) || left.includes(one));
      state.weapons = changed(state.weapons, weapons);
      state.defences = changed(state.defences, [defence]);
    }
  } else if (name in state && checked) state[name] = value;
  else return;
  answered();
});
document.addEventListener("input", ({ target }) => {
  if (target.name === "rank") { state.ranks[target.closest("[data-rank]").dataset.rank] = Number(target.value); answered(); }
  if (target.name === "level") { state.shift = Number(target.value) - REACH; answered(); }
  // What comes in without a paste (typed, dropped) is read the same way, and doesn't stay either.
  if (target.classList.contains("fs-paste") && target.value.trim()) { const typed = target.value; target.value = ""; pasteItem(typed); }
});
document.addEventListener("paste", (event) => {
  if (!event.target.classList?.contains("fs-paste")) return;
  event.preventDefault();
  const copied = event.clipboardData.getData("text/plain");
  if (copied.trim()) pasteItem(copied);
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
  const link = target.closest?.("[data-state]");
  if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    event.preventDefault();
    const name = link.dataset.state;
    if (parent !== window && parent.showState) return parent.showState(name);
    history.pushState(null, "", pageOf(name));
    return window.setState("state", name);
  }
  const path = target.closest?.("[data-copy]");
  if (path) navigator.clipboard?.writeText(path.dataset.copy).then(() => {
    path.lastChild.textContent = text.copied;
    setTimeout(() => { path.lastChild.textContent = text.copy; }, 1600);
  }, () => {
    path.lastChild.textContent = text.selected;
    setTimeout(() => { path.lastChild.textContent = text.copy; }, 6000);
  });
  const { remove } = target.dataset ?? {};
  if (remove) { state.items.splice(Number(remove), 1); answered(); }
  // Puts every answer back, the items too.
  if (target.matches("[data-rank-back]")) {
    const line = target.closest("[data-rank]");
    delete state.ranks[line.dataset.rank];
    line.querySelector("input").focus({ preventScroll: true });
    answered();
  }
  if (target.id === "reset-ranks") { state.ranks = {}; answered(); }
  if (target.id === "reset-all") { state = structuredClone(SUGGESTED); answered(); }
  if (target.id === "reset-level") { state.shift = 0; answered(); }
  if (target.closest?.("#download")) download(false);
  if (target.id === "one") download(true);
});
// The viewer changes the language and the state of its two frames together.
window.setLang = (_, value) => { lang = value; draw(); };
// What the viewer says over each frame: how much of the screen the block takes, and what it needs.
window.measure = () => {
  const phone = innerWidth < 1000;
  const block = $(phone ? ".fs-download" : ".fs-side");
  return block && { phone, takes: block.offsetHeight, screen: innerHeight };
};
// Each state is shown at the place it changes.
const goToState = () => { showMoment(shown); const place = $(STATES[shown].at ?? "body"); place.scrollIntoView({ block: STATES[shown].at ? "center" : "start", behavior: "instant" }); };
addEventListener("popstate", () => { const name = new URLSearchParams(location.search).get("state"); if (name in STATES && name !== shown) window.setState("state", name); });
window.setState = (_, value) => { shown = value; ({ answers: state, moment } = stateOf(shown)); if (moment.folder) system = "windows"; draw(); goToState(); };
if (STATES[shown].at) document.fonts.ready.then(goToState);
showMoment(shown);
