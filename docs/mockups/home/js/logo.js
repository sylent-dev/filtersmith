// SPDX-FileCopyrightText: 2026 Sylent
// SPDX-License-Identifier: CC-BY-NC-ND-4.0 (LICENSE-BRAND.md)

// The logo, « The ring » (owner, 2026-12-30): the mark the owner drew for Pathweaver, its P turned
// into an F. Two rings of a triangle pointing down, every edge flat or at 60°: the outer one in three
// bars, in --accent, the inner one the F, in --ink, the colour of the text. The centre is at 0 0, y
// down; a bar and a gap give every point: the outer ring is at two steps (a bar and a gap) of the
// centre, the inner one at one step. The arms of the F end on the inner ring, the right bar one gap
// before its stem; the other ends of the bars and the foot of the F are cut half a gap past the outer
// ring.
const point = (x, y) => `${+x.toFixed(2)} ${+y.toFixed(2)}`;
const shape = (points) => `M${points.join("L")}z`;
// Where a line at 60°, at a distance of the centre, crosses a height: the side of a ring.
const side = (distance, y) => (distance - y / 2) * (2 / Math.sqrt(3));
// Where that line crosses the cut of the end of a bar.
const end = (distance, cut) => [(distance + cut) / Math.sqrt(3), distance - cut];
const ringPaths = (bar, gap) => {
  const step = bar + gap, outer = 2 * step, cut = outer + gap / 2;
  const top = shape([point(-side(cut, outer), -outer), point(side(cut, outer), -outer), point(side(cut, outer - bar), bar - outer), point(-side(cut, outer - bar), bar - outer)]);
  const [farX, farY] = end(outer, cut), [nearX, nearY] = end(outer - bar, cut);
  const left = shape([point(-farX, farY), point(-side(outer, cut), cut), point(-side(outer - bar, cut), cut), point(-nearX, nearY)]);
  // The right bar stops one gap before the stem of the F, which runs past it.
  const stem = (y) => -side(step, y), inside = (y) => -side(gap, y);
  const right = shape([point(farX, farY), point(side(outer, outer), outer), point(side(outer - bar, outer - bar), outer - bar), point(nearX, nearY)]);
  const letter = shape([point(stem(-step), -step), point(stem(cut), cut), point(inside(cut), cut), point(inside(bar), bar), point(side(step, bar), bar), point(side(step, 0), 0), point(inside(0), 0), point(inside(-gap), -gap), point(side(step, -gap), -gap), point(side(step, -step), -step)]);
  return { frame: top + left + right, letter };
};
const LOGO = ringPaths(28, 21);
const logo = (size = 26) => `<svg class="fs-mark" width="${size}" height="${size}" viewBox="-119.22 -113.97 238.45 238.45" aria-hidden="true"><path fill="var(--accent)" d="${LOGO.frame}"/><path fill="var(--ink)" d="${LOGO.letter}"/></svg>`;
