// NeverSink's seven files (src/lib/base/), each loaded when a filter starts from it, never with the
// page: Vite writes each one as a script of its own, 31 KB compressed (docs/technical-choices.md,
// NeverSink's base).
import { baseFileOf, type Severity } from "./profile/severity";

const LOADERS = import.meta.glob<string>("./base/*.filter", {
  query: "?raw",
  import: "default",
});

/** The text of NeverSink's file of a severity. It rejects when the file doesn't load. */
export async function loadBaseFile(severity: Severity): Promise<string> {
  const file = baseFileOf(severity);
  const load = LOADERS[`./base/${file}`];
  if (!load) throw new Error(`No file of the base is named ${file}.`);
  return load();
}
