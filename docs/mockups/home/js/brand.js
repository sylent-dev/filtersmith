// The icon and the preview card (docs/branding.md, Logo): shown in every place where they will be seen (docs/mockups/brand.html).

// The icons to choose from (2026-12-30), on a square of #0a0a0a and a grid of 16, so that every flat
// edge falls on a pixel in a browser tab: the logo with the bars and the gaps of its own proportions
// would fall between two.
const icon = (paths) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="#0a0a0a" d="M0 0h16v16H0z"/><g transform="translate(8 8)">${paths}</g></svg>`;
const inked = (ink, d) => `<path fill="${ink}" d="${d}"/>`;
const CREAM = "#ece0c8";
const whole = ringPaths(2, 1), alone = ringPaths(3, 1);
const ICONS = [
  ["1 · The whole ring", icon(inked(CREAM, whole.frame) + inked("#fff", whole.letter))],
  ["2 · The F alone, in cream", icon(`<g transform="translate(0 -2)">${inked(CREAM, alone.letter)}</g>`)],
  ["3 · The F alone, in white", icon(`<g transform="translate(0 -2)">${inked("#fff", alone.letter)}</g>`)],
];

// The card « The loot », 1200 × 630 px: the name on the ground of the game, among drops drawn as the
// dark fantasy filter draws them. One image for both languages: the name and the address, no sentence.
// What matters stays in the square of 630 px at the middle, which some applications keep alone.
const drops = [
  ["Divine Orb", "majorCurrency", 44, 70, 84], ["Exalted Orb", "usefulCurrency", 38, 905, 70],
  ["Cavalry Bow", "buildRare", 38, 40, 262], ["Waystone (Tier 15)", "waystone", 36, 836, 236],
  ["Uncut Skill Gem", "gem", 36, 66, 430], ["Regal Shard", "commonCurrency", 30, 968, 400],
  ["Scroll of Wisdom", "commonCurrency", 26, 104, 556], ["Gothic Sword", "craftBase", 34, 896, 530],
];
const drop = ([name, row, size, x, y]) => {
  const { text, background, border } = FILTER_THEMES["dark-fantasy"].rows[row];
  return `<span class="card-drop" style="left:${x}px;top:${y}px;color:${text};background:${background};border-color:${border};font-size:${size}px">${name}</span>`;
};
const CARD = `<div class="card">${drops.map(drop).join("")}<div class="card-name">${logo(140)}<p>Filtersmith</p><small>filtersmith.sylent.tools</small></div></div>`;
