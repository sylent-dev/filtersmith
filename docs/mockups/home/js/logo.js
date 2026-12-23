// The logo, « The labels » (chosen by the owner on 2026-12-23): an F made of loot labels, the first
// one shines, the second is plain, the last fades, hidden by the filter. In a square of 100, in two
// inks: --ink, the colour of the text, and --accent; every end is cut at the angle of the tags of the
// footer.
const label = (y, width, ink) => `<path fill="var(${ink})" d="M34 ${y}h${width}l-11 20H34z"/>`;
const logo = (size = 26) => `<svg class="fs-mark" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><path fill="var(--ink)" d="M16 12h12v76H16z"/>${label(12, 54, "--accent")}${label(40, 38, "--ink")}<g opacity=".3">${label(68, 22, "--ink")}</g></svg>`;
