// The icons of the tiles, drawn for the site (no art of the game: docs/external-services.md).
// 48 × 48, filled with the text colour; `.dim` is the second tone, `.cut` the colour of the tile.
const svgIcon = (body) =>
  `<svg class="fs-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${body}</svg>`;
const tilted = (body) => `<g transform="rotate(45 24 24)">${body}</g>`;

// A waystone: a chamfered slab with one mark more for each range of tiers.
const waystone = (marks) => {
  const top = 25 - marks * 3;
  const lines = Array.from({ length: marks }, (_, index) =>
    `<path class="cut-line" d="M17 ${top + index * 6 + 3}l7-4 7 4"/>`).join("");
  return `<path d="M15 4h18l6 8v24l-6 8H15l-6-8V12z"/><path class="cut-line thin" d="M16.5 8h15l4 5.500v21l-4 5.500h-15l-4-5.500v-21z"/>${lines}`;
};

const ICONS = {
  // Stages
  "acts-1-3": `<path class="dim" d="M2 42 14 22l6 8 4-6 6 9 5-7 11 16z"/><path d="M14 42V20a10 10 0 0 1 20 0v22h-5V21a5 5 0 0 0-10 0v21z"/><path d="M12 14h4v-4h4v3h8v-3h4v4h4l-2 4H14z"/>`,
  "acts-4-6": `<circle class="dim" cx="24" cy="13" r="9"/><path d="M4 42h40v-5h-5v-6h-5v-6h-5v-6H19v6h-5v6H9v6H4z"/><path class="cut" d="M21.5 24h5v18h-5z"/>`,
  "tier-1-5": waystone(1),
  "tier-6-10": waystone(2),
  "tier-11-14": waystone(3),
  "tier-15-up": waystone(4),

  // Classes
  warrior: `<path class="dim" d="M12 20C5 18 3 11 5 4c2 6 6 9 11 9zM36 20c7-2 9-9 7-16-2 6-6 9-11 9z"/><path d="M24 5c-9 0-14 6-14 14v12l9 12h10l9-12V19c0-8-5-14-14-14z"/><path class="cut" d="M13 21h9l1 4h-9zM35 21h-9l-1 4h9zM22.8 27h2.400v13h-2.400z"/>`,
  ranger: tilted(`<path class="dim" d="M22.5 10h3v32h-3z"/><path d="M24-6l8 17-8-4-8 4z"/><path d="M22 33l-6-5v11l6 6zM26 33l6-5v11l-6 6z"/><path d="M22.5 44h3v7h-3z"/>`),
  witch: `<path d="M24 5C13 5 7 12 7 21c0 6 3 10 7 12v7h5v-4h2.500v5h5v-5H29v4h5v-7c4-2 7-6 7-12 0-9-6-16-17-16z"/><path class="cut" d="M12.5 22c0-3 2-5 5-5s4.5 3 4 6-2.5 5-5 5-4-3-4-6zM35.5 22c0-3-2-5-5-5s-4.5 3-4 6 2.5 5 5 5 4-3 4-6zM24 27l2.5 5h-5z"/>`,
  sorceress: `<path d="M26 3c1 8 13 13 13 26 0 9-7 16-15 16S9 38 9 30c0-7 4-10 6-15 2 2 3 4 3 7 5-4 9-11 8-19z"/><path class="cut" d="M25 23c1 5 6 6 6 12 0 4-3 7-7 7s-7-3-7-7c0-3 2-5 3-7 1 1 2 2 2 3 2-2 3-5 3-8z"/>`,
  mercenary: `<circle cx="24" cy="24" r="19"/><circle class="cut-line thin" cx="24" cy="24" r="15"/><g class="cut" transform="rotate(45 24 24)"><path d="M24 9l4.5 7H26v14h-4V16h-2.500zM22 31h4l3 5h-3.500L24 34l-1.5 2H19z"/></g>`,
  monk: `<path class="dim" d="M4 25c7-1 12 2 15 8-8 3-13-1-15-8zM44 25c-7-1-12 2-15 8 8 3 13-1 15-8z"/><path d="M24 6c6 7 8 17 0 28-8-11-6-21 0-28zM10 13c7 2 11 9 11 20C12 30 8 22 10 13zM38 13c-7 2-11 9-11 20 9-3 13-11 11-20z"/><path d="M12 38h24l-4 4H16z"/>`,
  huntress: `<path d="M41 4C24 5 10 15 10 31l-5 11 3 2 5-9c17 2 27-13 28-31z"/><path class="cut-line thin" d="M13 34 33 12M18 28l-1-9M23 22l0-9M18 29l11 1M24 23l11 0"/>`,
  druid: `<ellipse cx="9.5" cy="22" rx="4" ry="6" transform="rotate(-18 9.5 22)"/><ellipse cx="18.5" cy="13" rx="4.5" ry="7" transform="rotate(-6 18.5 13)"/><ellipse cx="29.5" cy="13" rx="4.5" ry="7" transform="rotate(6 29.5 13)"/><ellipse cx="38.5" cy="22" rx="4" ry="6" transform="rotate(18 38.5 22)"/><path d="M24 23c7 0 13 8 13 14 0 5-5 6-8 5-3-1-7-1-10 0-3 1-8 0-8-5 0-6 6-14 13-14z"/>`,
  shadow: `<path d="M24 4C13 6 8 15 8 26c0 7 2 13 4 18h24c2-5 4-11 4-18C40 15 35 6 24 4z"/><path class="cut" d="M24 13c7 2 10 8 10 15l-4 10H18l-4-10c0-7 3-13 10-15z"/><path d="M16.5 25l6 2.500c-1 2.5-5 2.5-6-2.500zM31.5 25l-6 2.500c1 2.5 5 2.5 6-2.500z"/>`,
  duelist: `<g transform="rotate(38 24 24)"><path d="M24 1l2 4v26h-4V5z"/><path d="M17 31h14v3H17zM22.5 34h3v8h-3z"/><circle cx="24" cy="43.5" r="2.5"/></g><g class="dim" transform="rotate(-38 24 24)"><path d="M24 1l2 4v26h-4V5z"/><path d="M17 31h14v3H17zM22.5 34h3v8h-3z"/><circle cx="24" cy="43.5" r="2.5"/></g>`,

  // Weapons, main hand
  crossbow: tilted(`<path class="dim" d="M22 14h4v31h-4z"/><path d="M20 27h8v11l-4 4-4-4z"/><path d="M3 21C8 9 17 6 24 6s16 3 21 15l-3 1C37 14 31 11.5 24 11.500S11 14 6 22z"/><path class="line thin" d="M4.5 21 24 28l19.5-7"/><path d="M24 0l3.5 6h-7z"/>`),
  bow: `<path d="M12 3c16 3 26 12 26 21S28 42 12 45l-1-3c12-4 20-10 20-18S23 10 11 6z"/><path class="line thin" d="M12 5v38"/><path class="dim" d="M4 22.500h33v3H4z"/><path d="M36 18l10 6-10 6z"/><path class="dim" d="M2 18h5l4 6-4 6H2l3-6z"/>`,
  spear: tilted(`<path class="dim" d="M22.5 15h3v33h-3z"/><path d="M24-4c5 7 6 12 3 19h-6c-3-7-2-12 3-19z"/><path d="M19 15h10v3H19z"/><path class="cut-line thin" d="M24 2v11"/>`),
  quarterstaff: tilted(`<path class="dim" d="M22-3h4v54h-4z"/><path d="M20-4h8v11h-8zM20 41h8v11h-8zM21 19h6v2.500h-6zM21 26.500h6V29h-6z"/><path class="cut" d="M20 0h8v1.500h-8zM20 46.500h8V48h-8z"/>`),
  "one-hand-mace": tilted(`<path class="dim" d="M22 20h4v25h-4z"/><path d="M20 3h8v18h-8z"/><path d="M20 4l-7 5v6l7 5zM28 4l7 5v6l-7 5zM24-2l3 5h-6z"/><path class="cut-line thin" d="M22 5v14M26 5v14"/><path d="M20.5 42h7v5h-7z"/>`),
  "two-hand-mace": tilted(`<path class="dim" d="M22 14h4v37h-4z"/><path d="M8-1h32l3 4v11l-3 4H8l-3-4V3z"/><path class="cut-line thin" d="M13-1v19M35-1v19"/><path d="M20.5 18h7v3h-7zM20.5 47h7v4h-7z"/>`),
  "one-hand-sword": tilted(`<path d="M24 0l4 6v26h-8V6z"/><path class="cut-line thin" d="M24 7v22"/><path d="M14 32h20v4H14z"/><path class="dim" d="M22 36h4v8h-4z"/><circle cx="24" cy="45.5" r="3"/>`),
  "two-hand-sword": tilted(`<path d="M24-6l6 9v26H18V3z"/><path class="cut-line" d="M24 3v22"/><path d="M8 27l4 2h24l4-2v5l-4 1H12l-4-1z"/><path class="dim" d="M21.5 33h5v14h-5z"/><path d="M24 46l4 3.5-4 3.5-4-3.500z"/>`),
  dagger: tilted(`<path d="M24 5c5 6 6 13 4 23h-8c-2-10-1-17 4-23z"/><path class="cut-line thin" d="M24 12v14"/><path d="M15 28c5 2 13 2 18 0v4H15z"/><path class="dim" d="M22 32h4v8h-4z"/><path d="M20.5 40h7v4h-7z"/>`),
  sceptre: tilted(`<path class="dim" d="M22 19h4v26h-4z"/><circle cx="24" cy="6" r="6"/><path d="M12 2c0 9 5 15 12 15S36 11 36 2l-4 4c-1 5-4 7-8 7s-7-2-8-7z"/><path d="M19 17h10v4H19zM20.5 43h7v4h-7z"/>`),
  wand: tilted(`<path class="dim" d="M22.5 17h3l1 27h-5z"/><path d="M24 1l5 8-5 9-5-9z"/><path d="M20 17h8v3h-8zM21 40h6v5h-6z"/>`) + `<path d="M21 6l1.2 3.300L25.5 10.500l-3.3 1.200L21 15l-1.2-3.3-3.3-1.2 3.3-1.200zM40 25l1 2.5 2.5 1-2.5 1L40 32l-1-2.5-2.5-1 2.5-1z"/>`,
  staff: tilted(`<path class="dim" d="M22 14h4l-.5 36h-3z"/><path d="M22 18c-9-3-11-13-5-19C22-6 32-4 33 4c.7 6-6 9-10 6l2-3c2 1 4 0 3.5-3C28 0 22-1 19.5 2.5 16.5 7 19 13 26 14v4z"/><path d="M20.5 24h7v2.500h-7z"/>`),
  talisman: `<path class="line" d="M4 5c3 13 10 18 20 18S41 18 44 5"/><path d="M18 21h12c1 9-1 17-6 25-5-8-7-16-6-25z"/><path class="dim" d="M7 15l8 5c0 6-2 11-6 15-2-6-3-13-2-20zM41 15l-8 5c0 6 2 11 6 15 2-6 3-13 2-20z"/><path class="cut-line thin" d="M18 27h12"/>`,
  trap: `<path class="dim" d="M4 30h40v5H4z"/><path d="M5 30C5 17 13 9 24 9s19 8 19 21h-5c0-10-6-16-14-16s-14 6-14 16z"/><path d="M11 27l7 1-6-7zM15 19l6 5-2-8zM22 15l2 8 2-8zM33 19l-6 5 2-8zM37 27l-7 1 6-7z"/><circle cx="24" cy="32.5" r="5"/><path d="M8 35h5v5H8zM35 35h5v5h-5z"/>`,

  // Weapons, off hand
  shield: `<path d="M24 3c6 4 12 5 17 5v14c0 11-7 18-17 23C14 40 7 33 7 22V8c5 0 11-1 17-5z"/><path class="cut" d="M24 9c4 2.5 8 3.5 12 4v9c0 8-5 13-12 17z"/>`,
  buckler: `<circle cx="24" cy="24" r="19"/><circle class="cut-line thin" cx="24" cy="24" r="15"/><circle class="cut-line" cx="24" cy="24" r="7"/><circle class="cut" cx="24" cy="12.5" r="1.5"/><circle class="cut" cx="24" cy="35.5" r="1.5"/><circle class="cut" cx="12.5" cy="24" r="1.5"/><circle class="cut" cx="35.5" cy="24" r="1.5"/>`,
  quiver: `<g transform="rotate(24 24 24)"><path class="dim" d="M17 1l3 4v12h-6V5zM24-3l3 4v16h-6V1zM31 1l3 4v12h-6V5z"/><path d="M12 15h24l-3 30a9 5 0 0 1-18 0z"/><path class="cut" d="M12.3 20h23.400l-.3 3H12.600zM14.3 38h19.400l-.3 3H14.600z"/></g>`,
  focus: `<path class="dim" d="M8 22c0 10 6 17 13 19v4h6v-4c7-2 13-9 13-19l-5 3c-1 6-5 10-11 10s-10-4-11-10z"/><circle cx="24" cy="18" r="12"/><path class="cut" d="M17 17c0-4 3-7 7-7v2.500c-2.5 0-4.5 2-4.5 4.500z"/>`,
};
