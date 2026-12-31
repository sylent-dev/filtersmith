// « Scrolls and quality »: six currencies, each on one of four levels. A line shows the label the filter
// writes, in the theme chosen; four rising bars set it (owner, 2026-12-31, among six controls). The
// real <input type="range"> lies over the bars, unseen: the keyboard, the finger and the screen
// reader use that one. A line never touched follows the loot level of each filter; once touched, its
// level holds in the six, and the line says so: a cream line on its left, « Your choice », and an arrow
// that gives it back to the suggestion (owner, 2026-12-31).
const RANKED = {
  "Scroll of Wisdom": "scroll-of-wisdom",
  "Arcanist’s Etcher": "arcanists-etcher",
  "Armourer’s Scrap": "armourers-scrap",
  "Blacksmith’s Whetstone": "blacksmiths-whetstone",
  "Glassblower’s Bauble": "glassblowers-bauble",
  "Gemcutter’s Prism": "gemcutters-prism",
};
const SCROLL = "Scroll of Wisdom";
/** The level suggested, by loot level: 0 hidden, 1 discreet, 2 shown, 3 imposing. Never hidden. */
const RANKS_SUGGESTED = { scroll: [2, 2, 1, 1, 1, 1, 1, 1], quality: [2, 2, 2, 2, 1, 1, 1, 1] };
const suggestedRank = (name, state) => RANKS_SUGGESTED[name === SCROLL ? "scroll" : "quality"][levelOf(state)];
const rankOf = (name, state) => state.ranks[name] ?? suggestedRank(name, state);
/** The drop of a currency at its level: the row of the theme and the size the filter writes. */
const rankedDrop = (name, state) => {
  const rank = rankOf(name, state);
  return { name, row: rank === 3 ? "usefulCurrency" : "commonCurrency", size: [26, 26, 32, 40][rank], plain: rank === 1, hidden: rank === 0 };
};

const rankLines = () => `<div class="fs-ranks">${Object.entries(RANKED).map(([name, file]) => `<div class="fs-rank" data-rank="${name}">
  <span class="fs-rank-art">${image(file)}</span>
  <span class="fs-rank-name">${text.items[name] ?? name}<small>${text.rankedFor[name]}</small><span class="fs-tip" aria-hidden="true">${text.rankedFor[name]}</span></span>
  <ul class="fs-drops fs-rank-label" aria-hidden="true"></ul>
  <span class="fs-bars"><input type="range" name="rank" min="0" max="3" step="1" aria-label="${text.items[name] ?? name}" aria-description="${text.rankedFor[name]}">${[0, 1, 2, 3].map((bar) => `<i style="--bar:${bar}"></i>`).join("")}</span>
  <span class="fs-rank-says"><span><b class="fs-rank-word" aria-hidden="true"></b><small></small></span><button type="button" class="fs-rank-back" data-rank-back title="${text.back}">↺</button></span></div>`).join("")}</div>
  <p class="fs-ranks-foot"><span id="ranks-count" aria-live="polite"></span> <button type="button" class="fs-link" id="reset-ranks">${text.backAll}</button></p>`;

// What a currency serves holds on one line, cut with an ellipsis: the whole of it is in a tip, under the
// pointer and when the keyboard is on the line, only where it is cut; Escape closes it.
const watchCuts = () => {
  const cuts = new ResizeObserver((entries) => {
    for (const { target } of entries) target.parentElement.classList.toggle("is-cut", target.scrollWidth > target.clientWidth);
  });
  for (const words of document.querySelectorAll(".fs-rank-name small")) cuts.observe(words);
};
document.addEventListener("keydown", ({ key }) => {
  if (key === "Escape") document.querySelector(".fs-ranks")?.classList.add("is-quiet");
});
for (const event of ["pointerover", "focusin"]) document.addEventListener(event, ({ target }) => {
  if (target.closest?.(".fs-rank-name, .fs-bars")) document.querySelector(".fs-ranks").classList.remove("is-quiet");
});

/** Moves the six lines to their levels, without drawing them again. */
function drawRanks(state) {
  const theme = FILTER_THEMES[state.theme];
  for (const line of document.querySelectorAll("[data-rank]")) {
    const name = line.dataset.rank;
    const rank = rankOf(name, state);
    const range = line.querySelector("input");
    range.value = rank;
    range.setAttribute("aria-valuetext", text.ranks[rank]);
    const own = name in state.ranks;
    line.classList.toggle("is-hidden", rank === 0);
    line.classList.toggle("is-own", own);
    line.querySelector(".fs-rank-says small").textContent = own ? text.yourChoice : text.suggested;
    const back = line.querySelector("[data-rank-back]");
    back.hidden = !own;
    back.setAttribute("aria-label", `${text.back} (${text.ranks[suggestedRank(name, state)]}), ${text.items[name] ?? name}`);
    line.querySelector(".fs-rank-label").innerHTML = dropLabel(rankedDrop(name, state), theme).replace(/<span class="fs-drop-hidden">.*?<\/span>/, "");
    line.querySelector(".fs-rank-word").textContent = text.ranks[rank];
    line.querySelectorAll(".fs-bars i").forEach((bar, index) => {
      bar.classList.toggle("is-on", rank > 0 && index <= rank);
      bar.classList.toggle("is-suggested", index === suggestedRank(name, state));
    });
  }
  const foot = document.getElementById("reset-ranks");
  const count = Object.keys(state.ranks).length;
  if (!foot) return;
  foot.hidden = !count;
  document.getElementById("ranks-count").textContent = count ? text.ranksChanged(count) : "";
}
