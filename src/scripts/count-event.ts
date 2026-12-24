// An event for the visit counter, GoatCounter (docs/technical-choices.md, Visit counter), whose
// script is loaded by src/layouts/base-layout.astro on the real domain alone.

declare global {
  interface Window {
    /** Missing until its script is loaded, and for good when a content blocker stops it. */
    goatcounter?: {
      count?: (visit: { path: string; event: boolean }) => void;
    };
  }
}

/** Counts an event, if there is a counter: what the visitor does never depends on it. */
export function countEvent(name: string): void {
  try {
    window.goatcounter?.count?.({ path: name, event: true });
  } catch {
    // It reads the storage of the browser, which may refuse it: the event isn't counted.
  }
}
