// The Astro integration that fails a build without its fonts (astro.config.mjs). When Fontsource
// doesn't answer and the cache of Astro is empty, Astro only warns, and the site would go online
// in the fonts of the system. It runs in the build, not in a check, since the deployment runs no
// check (docs/technical-choices.md, Astro).
import { existsSync, readFileSync } from "node:fs";

/** @returns {import("astro").AstroIntegration} */
export default function builtFonts() {
  /** @type {string[]} */
  let families = [];
  let assets = "";
  return {
    name: "built-fonts",
    hooks: {
      "astro:config:done": ({ config }) => {
        families = (config.fonts ?? []).map(({ name }) => name);
        assets = config.build.assets;
      },
      "astro:build:done": ({ dir }) => {
        // The home page has the fonts of the layout. Astro names each family after its own name
        // and a hash (« Alegreya SC-8f848b93ae0312d2 »), and its fallback, a font of the system,
        // has no file.
        const home = readFileSync(new URL("index.html", dir), "utf8");
        const faces = home.match(/@font-face\s*\{[^}]*\}/g) ?? [];
        const isServed = (/** @type {string} */ family) =>
          faces.some((face) => {
            const name = face.match(/font-family:\s*["']?([^"';]+)/)?.[1];
            const file = face.match(/([^/"'()]+\.woff2)/)?.[1];
            return (
              name?.replace(/-[0-9a-f]+$/, "") === family &&
              file !== undefined &&
              existsSync(new URL(`${assets}/fonts/${file}`, dir))
            );
          });
        const missing = families.filter((family) => !isServed(family));
        if (missing.length > 0) {
          throw new Error(
            `The site is built without its fonts (${missing.join(", ")}): Fontsource didn't ` +
              "answer, or Astro writes them in another way. Build again.",
          );
        }
      },
    },
  };
}
