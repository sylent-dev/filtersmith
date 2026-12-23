// Draws the torch of the title of a group (src/lib/title-torch.ts) as the page scrolls. With
// reduced motion, everything is in its place, lit.
import {
  heightOnScreen,
  letterLight,
  wayLeft,
  weaponShift,
  weaponShown,
} from "../lib/title-torch";

/** How much of the way to its place on the screen the weapon makes at each frame: a little late
    on the scroll, so that a wheel doesn't make it jump. */
const FOLLOW = 0.16;
/** Under this distance, the weapon is where it must be. */
const CLOSE = 0.0006;

/** The parts of a title (src/components/forge/group-heading.svelte). */
export interface TitleParts {
  host: HTMLElement;
  weapon: HTMLElement;
  /** The letters on their line, which carry the light. */
  line: HTMLElement;
}

/** Lights the title as the page scrolls. Returns what stops it. */
export function startTitleTorch({ host, weapon, line }: TitleParts) {
  // Asked here, not at the top of the file: Astro also runs the island at the build.
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const letters = [...line.querySelectorAll<HTMLElement>("i")];
  let middles: number[] = [];
  let lineWidth = 0;
  /** Where the title is drawn on the screen: none before the first frame. */
  let onScreen: number | undefined;
  /** What is drawn, so that a title at rest costs nothing. */
  let drawn: number | undefined;
  let frame = 0;

  const measure = () => {
    lineWidth = host.clientWidth;
    middles = letters.map(
      ({ offsetLeft, offsetWidth }) => offsetLeft + offsetWidth / 2,
    );
    host.style.setProperty("--title-width", `${line.offsetWidth}px`);
    drawn = undefined;
  };

  const wanted = () => {
    if (reducedMotion.matches) return 1;
    const { top, height } = host.getBoundingClientRect();
    const { scrollHeight, clientHeight, scrollTop } = document.documentElement;
    return heightOnScreen({
      top,
      height,
      screenHeight: innerHeight,
      below: scrollHeight - clientHeight - scrollTop,
    });
  };

  const draw = (left: number) => {
    if (left === drawn) return;
    drawn = left;
    weapon.style.translate = `${weaponShift(left, lineWidth)}px`;
    weapon.style.setProperty("--shown", `${weaponShown(left)}`);
    letters.forEach((letter, index) => {
      const { lit, warm } = letterLight(middles[index]!, left, lineWidth);
      letter.style.setProperty("--lit", `${lit}`);
      letter.style.setProperty("--warm", `${warm}`);
    });
  };

  const step = () => {
    frame = 0;
    const to = wanted();
    const from = reducedMotion.matches ? to : (onScreen ?? to);
    const next = from + (to - from) * FOLLOW;
    const arrived = Math.abs(to - next) < CLOSE;
    onScreen = arrived ? to : next;
    draw(wayLeft(onScreen));
    if (!arrived) ask();
  };
  const ask = () => {
    frame ||= requestAnimationFrame(step);
  };

  // The font that comes and the width of the page change the letters; an answer that makes the page
  // longer or shorter moves the title without a scroll.
  const letterSizes = new ResizeObserver(() => {
    measure();
    ask();
  });
  letterSizes.observe(host);
  letterSizes.observe(line);
  const pageSize = new ResizeObserver(ask);
  pageSize.observe(document.body);
  const listening = new AbortController();
  const { signal } = listening;
  addEventListener("scroll", ask, { passive: true, signal });
  addEventListener("resize", ask, { signal });
  reducedMotion.addEventListener("change", ask, { signal });

  return () => {
    letterSizes.disconnect();
    pageSize.disconnect();
    listening.abort();
    cancelAnimationFrame(frame);
  };
}
