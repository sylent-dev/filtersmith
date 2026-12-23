// The images of the game are loaded as the page comes near them, never all at once (specs.md,
// Constraints: the budget of the page): with loading="lazy", a browser takes whatever lies up to
// 2,500 px under the screen, most of a page as short as this one.

/** How far from the screen an image is loaded: close enough to be there when it is seen. */
const NEAR = "300px 0px";

const waiting = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | undefined;

/** Calls `show` once, when `element` comes near the screen. Returns what stops the watch. */
export function whenNear(element: Element, show: () => void): () => void {
  observer ??= new IntersectionObserver(
    (entries, own) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        own.unobserve(target);
        waiting.get(target)?.();
      }
    },
    { rootMargin: NEAR },
  );
  waiting.set(element, show);
  observer.observe(element);
  return () => observer?.unobserve(element);
}
