// The logic of src/lib/ loaded through Vite, as the site and the tests load it: its imports have
// no extension, and the header reads NeverSink's LICENSE as a text (`?raw`), which Node.js alone
// doesn't do (scripts/generate-filters.ts, scripts/update-bases.ts).

import { fileURLToPath } from "node:url";
import { createServer, type ViteDevServer } from "vite";

/** Runs `use` with a Vite server that loads the modules of the project, then closes it. */
export async function withVite<T>(
  use: (vite: ViteDevServer) => Promise<T>,
): Promise<T> {
  // Vite only reads and runs the modules asked for: no page, no file watched, no port opened.
  const vite = await createServer({
    root: fileURLToPath(new URL("../", import.meta.url)),
    configFile: false,
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    return await use(vite);
  } finally {
    await vite.close();
  }
}
