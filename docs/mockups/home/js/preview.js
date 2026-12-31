// The example drops, drawn with the colours of the filter theme. What each loot level hides is a
// sample here, enough to see the page react: the real ones are in
// src/lib/preview/ (specs.md, The preview).
const stageIndex = (state) => STAGES.findIndex((stage) => stage.id === state.stage);
const levelOf = (state) => Math.min(LEVELS.length - 1, Math.max(0, stageIndex(state) + state.shift));

function exampleDrops(state) {
  const level = levelOf(state);
  const stage = STAGES[stageIndex(state)];
  const maps = stage.place === "maps";
  const ssf = state.league === "ssf";
  const build = state.weapons.find((weapon) => weapon in MAIN_HAND) ?? state.weapons[0];
  const other = ["dagger", "one-hand-mace", "wand", "spear"].find((weapon) => !state.weapons.includes(weapon));
  const known = state.items.filter((item) => !item.gone);
  const drops = known.slice(0, 2).map((item) => ({
    name: item.base, note: "yours", row: "majorCurrency", size: 45,
  }));
  // The two last pasted, the count of the others beside them. They take the place of the two orbs,
  // which no answer changes, so that the preview keeps its height.
  if (known.length > 2) drops[1].beside = known.length - 2;
  if (known.length < 2) drops.push({ name: "Divine Orb", row: "topTier", size: 45 });
  drops.push({ name: "Freebooter Cap", note: "exceptional", row: "craftBase", size: 40 });
  if (known.length < 1) drops.push({ name: "Exalted Orb", row: "usefulCurrency", size: 40 });
  const buildHidden = level >= 5;
  // SSF shows the rares of the build in the maps, but in « Pinnacle Strict », where they need the tier too.
  const ssfShows = ssf && maps && level < 7;
  if (build) drops.push({ name: EXAMPLE_BASES[build], note: "rare", row: "buildRare", size: buildHidden && ssfShows ? 30 : 36, hidden: buildHidden && !ssfShows });
  if (state.defences.length) drops.push({ name: "Slipstrike Vest", note: "rare", row: "buildRare", size: buildHidden && ssfShows ? 30 : 36, hidden: buildHidden && !ssfShows });
  if (maps) drops.push({ name: `Waystone (Tier ${stage.tier})`, row: "waystone", size: stage.tier === 15 ? 40 : 36, hidden: level >= 5 && stage.tier < 14 });
  drops.push({ name: "Uncut Skill Gem", row: "gem", size: 40, hidden: level > 5 });
  drops.push({ name: "Ruby Ring", note: "magic", row: "gear", rarity: "Magic", size: maps ? 36 : 40, hidden: level >= 5 });
  if (stage.tier === 15) drops.push({ name: "Gemini Bow", note: "craft", row: "gear", rarity: "Magic", size: 30, hidden: level > 5 || (state.craft === "no" && !ssf) });
  drops.push({ name: "Regal Shard", row: "commonCurrency", size: 32, hidden: level >= 2 && !ssf });
  drops.push({ name: EXAMPLE_BASES[other], note: "normal", row: "gear", rarity: "Normal", size: maps ? 26 : 30, hidden: state.weapons.length > 0 || (maps && level >= 1) });
  drops.push(rankedDrop(SCROLL, state));
  return drops;
}

function dropLabel(drop, theme) {
  const colours = theme.rows[drop.row];
  const ink = drop.rarity ? theme.gearText[drop.rarity] : colours.text;
  const name = text.items[drop.name] ?? drop.name;
  const note = drop.note ? text.notes[drop.note] : "";
  const style = `--drop-chars:${name.length + note.length};--drop-text:${ink};--drop-back:${colours.background};--drop-line:${drop.plain ? "transparent" : colours.border};--drop-size:${drop.size}`;
  return `<li class="fs-drop${drop.hidden ? " is-hidden" : drop.beside ? " is-counted" : ""}" style="${style}">
    <span class="fs-drop-label">${name}${note ? ` <small>${note}</small>` : ""}</span>${drop.hidden ? `<span class="fs-drop-hidden">${text.hidden}</span>` : drop.beside ? `<span class="fs-drop-hidden">${text.moreYours(drop.beside)}</span>` : ""}</li>`;
}
