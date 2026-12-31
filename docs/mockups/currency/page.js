// The page: the bar of the choices, the S tier in the three themes, the six controls and their preview.
const THEMES = Object.keys(THEME_NAMES);
const params = new URLSearchParams(location.search);
const pick = (key, values, fallback) => (values.includes(params.get(key)) ? params.get(key) : fallback);
const chosen = {
  lang: pick("lang", ["en", "fr"], "en"),
  now: pick("now", ["0", "1"], "0"),
  ground: pick("ground", ["game", "snow"], "game"),
  ...Object.fromEntries(THEMES.map((theme) => [`s-${theme}`, pick(`s-${theme}`, Object.keys(S_LOOKS), "3")])),
  a: pick("a", Object.keys(A_LOOKS), "7"),
  control: pick("control", ["all", ...Object.keys(CONTROLS)], "all"),
  width: pick("width", ["wide", "phone"], "wide"),
  theme: pick("theme", THEMES, "dark-fantasy"),
  strictness: pick("strictness", STRICTNESS.map((_, index) => String(index)), "0"),
  levels: pick("levels", [params.get("levels")].filter((levels) => /^[0-3-]{6}$/.test(levels ?? "")), "------"),
};
const lang = () => chosen.lang;
const $ = (selector, host = document) => host.querySelector(selector);
const $$ = (selector, host = document) => [...host.querySelectorAll(selector)];
const levelOf = (index) => {
  const own = chosen.levels[index];
  return own === "-" ? suggestedFor(ITEMS[index].key, Number(chosen.strictness)) : Number(own);
};

const label = (name, look, extra = "") =>
  `<span class="drop ${look.hidden ? "is-hidden" : ""} ${extra}" style="--text:${look.text};--back:${look.background};--line:${look.border};--size:${look.size}">${name}</span>`;
const groundOf = (theme) => chosen.ground === "snow" ? "" : `--ground:url(/src/assets/game/ground-${theme}.webp)`;

/* The bar. */
const group = (key, title, options) => `<span class="group" role="group" aria-label="${title}"><span>${title}</span>${Object.entries(options).map(([value, words]) => `<button type="button" data-key="${key}" data-value="${value}" aria-pressed="${chosen[key] === value}">${words}</button>`).join("")}</span>`;
const list = (key, title, options) => `<label class="group"><span>${title}</span><select data-key="${key}">${Object.entries(options).map(([value, words]) => `<option value="${value}"${chosen[key] === value ? " selected" : ""}>${words}</option>`).join("")}</select></label>`;
const numbered = (looks) => Object.fromEntries(Object.entries(looks).map(([number, look]) => [number, `${number}. ${look[lang()]}`]));
function drawBar() {
  document.documentElement.lang = chosen.lang;
  $("#bar").innerHTML = [
    `<a href="#s-tier">S tier</a><a href="#control">Scrolls and quality</a>`,
    group("lang", "Language", { en: "EN", fr: "FR" }),
    group("ground", "Ground", { game: "Of the game", snow: "Snow" }),
  ].join("");
}

/* The S tier. */
const beam = (kind) => `<i class="beam is-${kind}"></i>`;
function sceneOf(theme) {
  const text = TEXTS[lang()];
  const rows = FILTER_THEMES[theme].rows;
  const today = chosen.now === "1";
  const s = { ...(today ? rows.majorCurrency : sLook(theme, chosen[`s-${theme}`])), size: 45 };
  const a = { ...(today ? rows.majorCurrency : aLook(theme, chosen.a)), size: 45 };
  const withBeam = (kind, inner) => `<span class="lit">${beam(kind)}${inner}</span>`;
  return `<figure class="scene is-${chosen.ground}" style="${groundOf(theme)}"><figcaption>${THEME_NAMES[theme][lang()]}</figcaption>
    <div class="scene-row">${text.s.map((name) => withBeam(today ? "red" : "white", label(name, s))).join("")}</div>
    <div class="scene-row">${withBeam("red", label(text.a, a))}</div>
    <div class="scene-row">${label(text.c, { ...rows.usefulCurrency, size: 40 })}${label(text.unique, { ...rows.unique, size: 40 })}${label(text.d, { ...rows.commonCurrency, size: 32 })}</div></figure>`;
}
function drawTier() {
  const text = TEXTS[lang()];
  $("#s-tier").innerHTML = `<header class="part"><h2>The S tier</h2><p>From the top: two drops of the S tier, one of the A tier, then an Exalted Orb, a unique and a shard. The label is always white, with a lasting white beam that no other drop has; the text and the border are the theme’s. Pick a look for each theme, on the board below.</p>
    <div class="choices">${group("now", "Show", { 0: "The proposal", 1: "The site today" })}${group("a", "The A tier (vellum and grimoire)", numbered(A_LOOKS))}</div></header>
    <div class="scenes">${THEMES.map(sceneOf).join("")}</div>
    <div class="board">${THEMES.map((theme) => `<div class="board-column is-${chosen.ground}" style="${groundOf(theme)}">${Object.keys(S_LOOKS).map((number) => `<button type="button" data-key="s-${theme}" data-value="${number}" aria-pressed="${chosen[`s-${theme}`] === number}"><span class="number">${number}</span>${label(text.s[0], { ...sLook(theme, number), size: 45 })}<small>${S_LOOKS[number][lang()]}</small></button>`).join("")}</div>`).join("")}</div>`;
}

/* The controls. */
function drawControls() {
  const text = TEXTS[lang()];
  const shown = Object.entries(CONTROLS).filter(([number]) => chosen.control === "all" || chosen.control === number);
  $("#control").innerHTML = `<header class="part"><h2>Scrolls and quality</h2><p>Six controls for the same question, all playable, with the mouse, a finger or the arrow keys: a move in one shows in the others and in the preview. The small mark is the level suggested; change the loot level to see it move, as long as the line wasn’t touched.</p>
    <div class="choices">${list("control", "Control", { all: "All six", ...numbered(CONTROLS) })}${group("width", "Width", { wide: "Computer", phone: "Phone" })}${list("theme", "Theme", Object.fromEntries(THEMES.map((theme) => [theme, THEME_NAMES[theme][lang()]])))}${list("strictness", "Loot level", { ...STRICTNESS })}</div></header>
    <div class="play ${shown.length === 1 ? "is-single" : ""} is-${chosen.width}"><div class="cards">${shown.map(([number, control]) => `<article class="card" data-control="${number}"><p class="card-title"><b>${number}. ${control[lang()]}</b> ${control.about}</p><div class="stage"><div class="fs-question"><h3>${text.title}</h3><p class="fs-hint">${text.hint}</p></div>${control.draw()}<p class="q-foot"><button type="button" class="fs-link" data-reset>${text.reset}</button></p></div></article>`).join("")}</div>
    <aside class="ground is-${chosen.ground}" style="${groundOf(chosen.theme)}"><h3>${text.preview}</h3><p>${STRICTNESS[chosen.strictness]}</p><div id="drops"></div></aside></div>`;
  follow();
}
/** Moves every control, and the preview, to the levels chosen, without drawing them again. */
function follow() {
  const text = TEXTS[lang()];
  ITEMS.forEach((item, index) => {
    const level = levelOf(index);
    const word = LEVELS[lang()][level];
    const look = levelLook(chosen.theme, level);
    for (const host of $$(`[data-item="${item.key}"]`)) {
      host.style.setProperty("--level", level);
      host.style.setProperty("--hint", suggestedFor(item.key, Number(chosen.strictness)));
      host.dataset.level = level;
      for (const range of $$("[data-range]", host)) { range.value = level; range.setAttribute("aria-valuetext", word); }
      for (const radio of $$("[data-radio]", host)) { radio.checked = Number(radio.value) === level; radio.parentElement.classList.toggle("is-suggested", Number(radio.value) === suggestedFor(item.key, Number(chosen.strictness))); }
      for (const says of $$("[data-word]", host)) says.textContent = word;
      for (const live of $$("[data-label]", host)) live.innerHTML = label(item[lang()], look);
      for (const bar of $$("[data-bar], [data-notch]", host)) bar.classList.toggle("is-on", level > 0 && Number(bar.dataset.bar ?? bar.dataset.notch) <= level);
    }
  });
  $("#drops").innerHTML = ITEMS.map((item, index) => {
    const look = levelLook(chosen.theme, levelOf(index));
    return `<span class="drop-line">${label(item[lang()], look)}${look.hidden ? `<small>${text.hidden}</small>` : ""}</span>`;
  }).join("");
  for (const reset of $$("[data-reset]")) reset.style.visibility = chosen.levels === "------" ? "hidden" : "visible";
}

const keep = () => history.replaceState(null, "", `?${new URLSearchParams(chosen)}${location.hash}`);
function choose(key, value) {
  chosen[key] = value;
  keep();
  if (key === "lang" || key === "ground") { drawBar(); drawTier(); drawControls(); }
  else if (key === "a" || key === "now" || key.startsWith("s-")) {
    if (key.startsWith("s-")) chosen.now = "0";
    drawTier();
  } else drawControls();
  ($(`button[data-key="${key}"][data-value="${value}"]`) ?? $(`select[data-key="${key}"]`))?.focus({ preventScroll: true });
}
const setLevel = (key, level) => {
  const levels = [...chosen.levels];
  levels[ITEMS.findIndex((item) => item.key === key)] = String(level);
  chosen.levels = levels.join("");
  keep();
  follow();
};
document.addEventListener("click", ({ target }) => {
  const button = target.closest("button[data-key]");
  if (button) choose(button.dataset.key, button.dataset.value);
  if (target.closest("[data-reset]")) { chosen.levels = "------"; keep(); follow(); }
});
document.addEventListener("change", ({ target }) => {
  if (target.matches("select[data-key]")) choose(target.dataset.key, target.value);
  if (target.matches("[data-radio]")) setLevel(target.closest("[data-item]").dataset.item, target.value);
});
document.addEventListener("input", ({ target }) => {
  if (target.matches("[data-range]")) setLevel(target.closest("[data-item]").dataset.item, target.value);
});
drawBar();
drawTier();
drawControls();
