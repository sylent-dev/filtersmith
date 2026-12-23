// The logo, from « The labels » (chosen by the owner on 2026-12-23 among nine): an F made of loot
// labels, its variants compared. In a square of 100, in two inks: --ink, the colour of the text, and
// --accent. Every end is cut at the same angle, the one of the tags of the footer.
const A = 'fill="var(--accent)"', I = 'fill="var(--ink)"';
const label = (y, width, height, ink, x = 34) => `<path ${ink} d="M${x} ${y}h${width}l${-0.55 * height} ${height}H${x}z"/>`;
const LOGOS = {
  labels: { name: "The labels", about: "The one you chose: the first label shines, the second is plain, the last fades, hidden by the filter.",
    draw: `<path ${I} d="M16 12h12v76H16z"/>${label(12, 54, 20, A)}${label(40, 38, 20, I)}<g opacity=".3">${label(68, 22, 20, I)}</g>` },
  two: { name: "Two labels", about: "Without the last one: a plain F, thicker. The most readable in a tab.",
    draw: `<path ${I} d="M14 10h15v80H14z"/>${label(10, 53, 24, A, 36)}${label(43, 38, 24, I, 36)}` },
  dashed: { name: "The hidden label", about: "The last label is dashed, exactly as the preview of the page draws a hidden item.",
    draw: `<path ${I} d="M16 12h12v76H16z"/>${label(12, 54, 20, A)}${label(40, 38, 20, I)}<path fill="none" stroke="var(--ink)" stroke-opacity=".7" stroke-width="3" stroke-dasharray="6 4" d="M35.500 69.500h18.500l-9.350 17H35.500z"/>` },
  tempered: { name: "Tempered", about: "The three labels cool down as metal does out of the forge: white-hot, amber, ember. The smith of the name, without a hammer.",
    draw: `<path ${A} d="M16 12h12v76H16z"/>${label(12, 54, 20, A)}${label(40, 38, 20, 'fill="#d99a4e"')}${label(68, 22, 20, 'fill="#a4502c"')}` },
  piece: { name: "One piece", about: "The stem and its labels in one piece, one colour: the easiest to engrave, print or draw in a corner.",
    draw: `<path ${A} d="M14 10h76l-12.100 22H32v9h41L60.900 63H32v27H14z"/>` },
  cell: { name: "In the cell", about: "The same F, cut to the shape of a hexagon of the background: a badge, beside the ring and the triangle of the two others.",
    draw: `<path ${I} d="M7.600 25.500L22 17.200V82.800L7.600 74.500z"/><path ${A} d="M28 13.700L50 1 92.400 25.500V28.700L89.500 34H28z"/><path ${I} d="M28 42h46L63 62H28z"/><path ${I} opacity=".3" d="M28 70h26L40.900 93.800 28 86.300z"/>` },
  leaning: { name: "Leaning", about: "Leaning forward, every cut parallel: faster, more like a game.",
    draw: `<g transform="translate(18 0) skewX(-14)"><path ${I} d="M16 12h12v76H16z"/><path ${A} d="M34 12h50v20H34z"/><path ${I} d="M34 40h34v20H34z"/><path ${I} opacity=".3" d="M34 68h18v20H34z"/></g>` },
  list: { name: "The list", about: "No stem: five drops one under the other, as on the ground, draw the F by their length.",
    draw: `${label(8, 78, 14, A, 12)}${label(25.5, 26, 14, I, 12)}${label(43, 56, 14, A, 12)}${label(60.5, 26, 14, I, 12)}<g opacity=".4">${label(78, 26, 14, I, 12)}</g>` },
  beam: { name: "The beam", about: "The stem is the beam of light of a great drop, and the labels lie at its side.",
    draw: `<path ${A} d="M20 0h6l5 88-8 10-8-10z"/>${label(16, 50, 20, I, 37)}${label(44, 35, 20, I, 38.5)}<g opacity=".3">${label(72, 20, 16, I, 40)}</g>` },
};
const logo = (key, size = 26) => `<svg class="fs-mark" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${LOGOS[key].draw}</svg>`;
