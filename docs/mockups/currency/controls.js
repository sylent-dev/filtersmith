// The six controls to compare, 8 to 13. Each one is a function that writes its markup once; what
// moves is told by CSS variables and attributes that page.js sets on [data-item] (--level, from 0 to
// 3, --hint, the level suggested), so that every change slides. The native fields stay on top,
// unseen: the keyboard, the finger and the screen reader use them.
const iconOf = (item) => `<img class="q-icon" src="../../src/assets/game/${item.image}.webp" alt="" width="54" height="54">`;
const rangeOf = (item, extra = "") => `<input type="range" min="0" max="3" step="1" data-range aria-label="${item[lang()]}" ${extra}>`;
const marks = () => [0, 1, 2, 3].map((mark) => `<i style="--mark:${mark}"></i>`).join("");
const scaleOf = () => `<div class="q-scale" aria-hidden="true">${LEVELS[lang()].map((name) => `<span>${name}</span>`).join("")}</div>`;
const nameOf = (item) => `<span class="q-name">${item[lang()]}<small>${lang() === "fr" ? item.forFr : item.forEn}</small></span>`;

const CONTROLS = {
  8: {
    en: "The thread", fr: "Le fil",
    about: "The slider of the loot, one per currency, the four levels named once above.",
    draw: () => `<div class="q-thread">${scaleOf()}${ITEMS.map((item) => `<div class="q-row" data-item="${item.key}">${iconOf(item)}${nameOf(item)}<span class="q-track">${rangeOf(item)}<b class="q-line"></b>${marks()}<b class="q-hint"></b><b class="q-cursor"></b></span></div>`).join("")}</div>`,
  },
  9: {
    en: "Four buttons", fr: "Quatre boutons",
    about: "The answers of the rest of the questionnaire, joined: every word is read, one click each.",
    draw: () => `<div class="q-buttons">${ITEMS.map((item) => `<div class="q-row" data-item="${item.key}">${iconOf(item)}${nameOf(item)}<span class="q-segments" role="radiogroup" aria-label="${item[lang()]}"><b class="q-plate"></b>${LEVELS[lang()].map((name, level) => `<label><input type="radio" name="q9-${item.key}" value="${level}" data-radio><span>${name}</span></label>`).join("")}</span></div>`).join("")}</div>`,
  },
  10: {
    en: "The item slides", fr: "L’objet glisse",
    about: "The item is the cursor: grey and small when hidden, it grows and lights up on its way.",
    draw: () => `<div class="q-slide">${scaleOf()}${ITEMS.map((item) => `<div class="q-row" data-item="${item.key}">${nameOf(item)}<span class="q-track">${rangeOf(item)}<b class="q-line"></b>${marks()}<b class="q-hint"></b><b class="q-rider">${iconOf(item)}</b></span></div>`).join("")}</div>`,
  },
  11: {
    en: "The label answers", fr: "L’étiquette répond",
    about: "Each line shows its real label, in the theme chosen; four rising bars set it.",
    draw: () => `<div class="q-answer">${ITEMS.map((item) => `<div class="q-row" data-item="${item.key}">${iconOf(item)}<span class="q-live" data-label></span><span class="q-bars">${rangeOf(item)}${[0, 1, 2, 3].map((bar) => `<i data-bar="${bar}" style="--bar:${bar}"></i>`).join("")}</span><span class="q-word" data-word></span></div>`).join("")}</div>`,
  },
  12: {
    en: "The mixing desk", fr: "La table de mixage",
    about: "Six faders side by side: the whole balance is seen at a glance, in the least height.",
    draw: () => `<div class="q-desk"><div class="q-heights" aria-hidden="true">${[3, 2, 1, 0].map((level) => `<span>${LEVELS[lang()][level]}</span>`).join("")}</div>${ITEMS.map((item) => `<div class="q-column" data-item="${item.key}"><span class="q-word" data-word></span><span class="q-shaft">${rangeOf(item, 'class="is-vertical"')}<b class="q-fill"></b>${marks()}<b class="q-hint"></b><b class="q-head"></b></span>${iconOf(item)}<span class="q-name">${item[lang()]}</span></div>`).join("")}</div>`,
  },
  13: {
    en: "The tiles", fr: "Les tuiles",
    about: "The tiles of the weapons, with four notches at their foot: the image grows with the level.",
    draw: () => `<div class="q-tiles">${ITEMS.map((item) => `<div class="q-tile" data-item="${item.key}"><span class="q-art">${iconOf(item)}</span><span class="q-tile-name">${item[lang()]}</span><span class="q-notches">${rangeOf(item)}${[0, 1, 2, 3].map((notch) => `<i data-notch="${notch}"></i>`).join("")}</span><span class="q-word" data-word></span></div>`).join("")}</div>`,
  },
};
