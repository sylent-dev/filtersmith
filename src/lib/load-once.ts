// What the page loads on demand and keeps.

/**
 * A load run once for whoever asks for it: every caller waits for the same one, so that they are
 * answered in the order they asked. One that fails is forgotten, and run again at the next call.
 */
export function loadOnce<T>(load: () => Promise<T>): () => Promise<T> {
  let loading: Promise<T> | undefined;
  return () => {
    loading ??= load().catch((cause: unknown) => {
      loading = undefined;
      throw cause;
    });
    return loading;
  };
}
