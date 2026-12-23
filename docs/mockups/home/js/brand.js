// The icon and the preview card, chosen by the owner on 2026-12-23 among four icons and three cards
// (docs/branding.md, Logo): shown in every place where they will be seen (docs/mockups/brand.html).

// The icon « Two labels »: the logo without its hidden label, drawn on a grid of 16 so that every
// edge falls on a pixel in a browser tab; the ends of the labels keep the angle of the logo (11 across
// for 20 down).
const cut = (x, y, width, height, colour) => `<path fill="${colour}" d="M${x} ${y}h${width}l-${+(height * 0.55).toFixed(2)} ${height}H${x}z"/>`;
const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="#0a0a0a" d="M0 0h16v16H0z"/><path fill="#fff" d="M3 2h3v12H3z"/>${cut(7, 2, 7, 4, "#ece0c8")}${cut(7, 8, 5.5, 3, "#fff")}</svg>`;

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
