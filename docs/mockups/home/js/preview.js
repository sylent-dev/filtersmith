// The example drops, drawn with the colours of the filter theme. What each loot level hides is a
// sample here, enough to see the page react: the real rules are in src/lib/ (step 10b).
const stageIndex = (state) => STAGES.findIndex((stage) => stage.id === state.stage);
const levelOf = (state) => Math.min(6, Math.max(0, stageIndex(state) + state.shift));

function exampleDrops(state) {
  const level = levelOf(state);
  const stage = STAGES[stageIndex(state)];
  const maps = stage.place === "maps";
  const ssf = state.league === "ssf";
  const build = state.weapons.find((weapon) => weapon in MAIN_HAND) ?? state.weapons[0];
  const other = ["dagger", "one-hand-mace", "wand", "spear"].find((weapon) => !state.weapons.includes(weapon));
  const drops = state.items.slice(0, 2).map((item) => ({
    name: item.base, note: "yours", row: "majorCurrency", size: 45, beam: "#ff8a2a",
  }));
  drops.push({ name: "Divine Orb", row: "majorCurrency", size: 45, beam: "#ff3a2a" });
  if (build) drops.push({ name: WEAPON_NAMES[build][1], note: "rare", row: "buildRare", size: 40, hidden: maps && level > 5 && !ssf });
  drops.push({ name: "Exalted Orb", row: "usefulCurrency", size: 40 });
  if (maps) drops.push({ name: `Waystone (Tier ${stage.tier})`, row: "waystone", size: 36, hidden: level >= 5 && stage.tier < 14 });
  drops.push({ name: "Uncut Skill Gem", row: "gem", size: 36, hidden: level > 5 });
  drops.push({ name: "Ruby Ring", note: "magic", row: "gear", rarity: "Magic", size: 34, hidden: maps && level >= 4 });
  if (maps && state.craft === "yes") drops.push({ name: "Gothic Sword", note: "to craft", row: "craftBase", size: 34, hidden: level > 5 });
  drops.push({ name: "Regal Shard", row: "commonCurrency", size: 30, hidden: level >= 2 && !ssf });
  drops.push({ name: WEAPON_NAMES[other][1], note: "normal", row: "gear", rarity: "Normal", size: 30, hidden: state.weapons.length > 0 || (maps && level >= 1) });
  drops.push({ name: "Scroll of Wisdom", row: "commonCurrency", size: state.scrolls === "discreet" ? 26 : 30, plain: state.scrolls === "discreet", hidden: state.scrolls === "hide" });
  return drops;
}

function dropLabel(drop, theme) {
  const colours = theme.rows[drop.row];
  const text = drop.rarity ? theme.gearText[drop.rarity] : colours.text;
  const style = `--drop-text:${text};--drop-back:${colours.background};--drop-line:${drop.plain ? "transparent" : colours.border};--drop-size:${drop.size}`;
  return `<li class="fs-drop${drop.hidden ? " is-hidden" : ""}" style="${style}" data-beam="${drop.beam ?? ""}" data-light="${colours.border}">
    <span class="fs-drop-label">${drop.name}${drop.note ? ` <small>${drop.note}</small>` : ""}</span>${drop.hidden ? `<span class="fs-drop-hidden">hidden</span>` : ""}</li>`;
}
