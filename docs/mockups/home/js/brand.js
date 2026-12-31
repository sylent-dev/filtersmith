// SPDX-FileCopyrightText: 2026 Sylent
// SPDX-License-Identifier: CC-BY-NC-ND-4.0 (LICENSE-BRAND.md)

// The icon and the preview card (docs/branding.md, Logo): shown in every place where they will be
// seen (docs/mockups/brand.html).

// The icon « The small ring » (owner, 2026-12-30): the logo with bars of 2 and gaps of 1 on a grid of
// 16, so that every flat edge falls on a pixel in a browser tab, but for the foot; with the
// proportions of the logo, they would fall between two. No ground (owner, 2027-01-01): the colours of
// the logo on a dark browser, their negative on a light one.
const small = ringPaths(2, 1);
const ICON_COLOURS = { dark: { frame: "#ece0c8", letter: "#fff" }, light: { frame: "#8a7443", letter: "#15141a" } };
const icon = (scheme) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 16 16"><path fill="${ICON_COLOURS[scheme].frame}" d="${small.frame}"/><path fill="${ICON_COLOURS[scheme].letter}" d="${small.letter}"/></svg>`;

// The card « The loot », 1200 × 630 px: the name on the ground of the game, among drops drawn as the
// dark fantasy filter draws them. One image for both languages: the name and the address, no sentence.
// What matters stays in the square of 630 px at the middle, which some applications keep alone.
const drops = [
  ["Divine Orb", "topTier", 44, 70, 84], ["Exalted Orb", "usefulCurrency", 38, 905, 70],
  ["Cavalry Bow", "buildRare", 38, 40, 262], ["Waystone (Tier 15)", "waystone", 36, 836, 236],
  ["Uncut Skill Gem", "gem", 36, 66, 430], ["Regal Shard", "commonCurrency", 30, 968, 400],
  ["Scroll of Wisdom", "commonCurrency", 26, 104, 556], ["Gothic Sword", "craftBase", 34, 896, 530],
];
const drop = ([name, row, size, x, y]) => {
  const { text, background, border } = FILTER_THEMES["dark-fantasy"].rows[row];
  return `<span class="card-drop" style="left:${x}px;top:${y}px;color:${text};background:${background};border-color:${border};font-size:${size}px">${name}</span>`;
};
const CARD = `<div class="card">${drops.map(drop).join("")}<div class="card-name">${logo(140)}<p>Filtersmith</p><small>filtersmith.sylent.tools</small></div></div>`;
