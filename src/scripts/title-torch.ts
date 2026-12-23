// Draws the torch of the title of a group (src/lib/title-torch.ts) as the page scrolls. With
// reduced motion, everything is in its place, lit.
import {
  ARRIVED,
  follow,
  heightOnScreen,
  letterLight,
  wayLeft,
  weaponShift,
  weaponShown,
} from "../lib/title-torch";

/** The parts of a title (src/components/forge/group-heading.svelte). */
export interface TitleParts {
  host: HTMLElement;
  weapon: HTMLElement;
  /** The letters on their line, which carry the light. */
  line: HTMLElement;
}

/**
 * Lights the title as the page scrolls, and while the keyboard is in its group, the `section` around
 * it. Returns what stops it.
 */
export function startTitleTorch({ host, weapon, line }: TitleParts) {
  // Asked here, not at the top of the file: Astro also runs the island at the build.
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const group = host.closest("section");
  const letters = [...line.querySelectorAll<HTMLElement>("i")];
  let middles: number[] = [];
  let lineWidth = 0;
  /** Where the title is drawn on the screen: none before the first frame. */
  let onScreen: number | undefined;
  /** What is drawn, so that a title at rest costs nothing. */
  let drawn: number | undefined;
  let frame = 0;
  /** The time of the last frame: none at rest. */
  let last: number | undefined;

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
    const place = heightOnScreen({
      top,
      height,
      screenHeight: innerHeight,
      below: scrollHeight - clientHeight - scrollTop,
    });
    // With the keyboard, one doesn't choose where the page stops.
    const withKeyboard = group?.matches(":has(:focus-visible)") ?? false;
    return withKeyboard ? Math.max(place, ARRIVED) : place;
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

  const step = (now: number) => {
    frame = 0;
    const to = wanted();
    const from = reducedMotion.matches ? to : (onScreen ?? to);
    onScreen = follow(from, to, now - (last ?? now));
    draw(wayLeft(onScreen));
    const arrived = onScreen === to;
    last = arrived ? undefined : now;
    if (!arrived) ask();
  };
  const ask = () => {
    frame ||= requestAnimationFrame(step);
  };

  // Before anything asks for a frame: a page restored in the middle of its scroll says so before the
  // observers do.
  measure();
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
  group?.addEventListener("focusin", ask, { signal });
  group?.addEventListener("focusout", ask, { signal });

  return () => {
    letterSizes.disconnect();
    pageSize.disconnect();
    listening.abort();
    cancelAnimationFrame(frame);
  };
}
