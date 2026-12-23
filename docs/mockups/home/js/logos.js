// The proposals of the logo, in a square of 100, in two inks: --ink, the colour of the text, and
// --accent. The family: Exile Market is a ring, Pathweaver a triangle; Filtersmith is a hexagon, the
// cell of its background.
const corners = (radius, x = 50, y = 50) => Array.from({ length: 6 }, (_, index) => [x + radius * Math.sin((index * Math.PI) / 3), y - radius * Math.cos((index * Math.PI) / 3)]);
const shape = (points) => `M${points.map((point) => point.map((value) => value.toFixed(2)).join(" ")).join("L")}Z`;
const A = 'fill="var(--accent)"', I = 'fill="var(--ink)"';
const F = (x, y, k = 1) => `M${x} ${y}h${36 * k}l${-5.8 * k} ${10 * k}h${-19.2 * k}v${8 * k}h${15 * k}l${-5.8 * k} ${10 * k}h${-9.2 * k}v${20 * k}h${-11 * k}z`;
const LOGOS = {
  cell: { name: "The cell", about: "The F in a cell of the background, its ends cut at the angle of the hexagon. The closest to Pathweaver.",
    draw: `<path ${A} fill-rule="evenodd" d="${shape(corners(48))}${shape(corners(38))}"/><path ${I} d="${F(33.5, 27)}"/>` },
  stamp: { name: "The stamp", about: "The same F, struck out of a full cell, as a maker’s mark in metal. The strongest at a small size.",
    draw: `<path ${A} fill-rule="evenodd" d="${shape(corners(49))}${F(32, 25, 1.06)}"/>` },
  labels: { name: "The labels", about: "An F made of loot labels: the one that matters shines, the next is plain, the last fades, hidden by the filter.",
    draw: `<path ${I} d="M16 12h12v76H16z"/><path ${A} d="M34 12h54l-11 20H34z"/><path ${I} d="M34 40h38l-11 20H34z"/><path ${I} opacity=".3" d="M34 68h22L45 88H34z"/>` },
  comb: { name: "The one that matters", about: "Seven cells, one is lit: « Pick up what matters », drawn.",
    draw: corners(31).map((_, index) => { const angle = (index * Math.PI) / 3 + Math.PI / 6; return `<path ${I} opacity=".42" fill-rule="evenodd" d="${shape(corners(16.2, 50 + 31 * Math.sin(angle), 50 - 31 * Math.cos(angle)))}${shape(corners(10.6, 50 + 31 * Math.sin(angle), 50 - 31 * Math.cos(angle)))}"/>`; }).join("") + `<path ${A} d="${shape(corners(16.2))}"/>` },
  sieve: { name: "The sieve", about: "The sign of a filter, known by all, whose last line is the gem that went through.",
    draw: `<path ${I} d="M6 12h88l-8 14H14zM20 34h60l-8 14H28z"/><path ${I} d="M34 56h32l-8 14H42z" opacity=".6"/><path ${A} d="M50 74l9 11.5L50 97l-9-11.5z"/>` },
  blade: { name: "The filter blade", about: "A sword, point down, whose guards are the three lines of a filter.",
    draw: `<path ${A} d="M43 4h14v76l-7 17-7-17z"/><path ${I} d="M8 16h30v13H15.500zM92 16H62v13h22.500zM19 36h19v13H26.500zM81 36H62v13h11.500zM30 56h8v13h-.5zM70 56h-8v13h.5z"/>` },
  hammer: { name: "The hammer", about: "The F is a smith’s hammer: its head the upper arm, its handle the stem, a spark the middle arm.",
    draw: `<path ${I} d="M12 10h56l22 14-22 14H12zM28 44h14v50H28z"/><path ${A} d="M49 49h26l-8.700 15H49z"/>` },
  anvil: { name: "The anvil", about: "The most literal: the smith’s anvil, and the gem being forged on it.",
    draw: `<path ${I} d="M4 42h20v-5h70v13H76c-9 0-14 5-14 12s6 11 16 13v13H26V75c10-2 16-6 16-13 0-8-9-11-18-12C14 49 7 47 4 42z"/><path ${A} d="M58 4l11 14-11 14-11-14z"/>` },
  beam: { name: "The drop", about: "The gem on the ground and its beam of light, inside the cell: the second every player waits for.",
    draw: `<path ${I} fill-rule="evenodd" d="M38 8.900L8.400 26v48L50 98l41.600-24V26L62 8.900v11.600L81.600 31.800v36.400L50 86.500 18.400 68.200V31.800L38 20.500z"/><path ${A} d="M46 0h8l2 36H44zM50 41l13 16.500L50 74 37 57.500z"/>` },
};
const logo = (key, size = 26) => `<svg class="fs-mark" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${LOGOS[key].draw}</svg>`;
