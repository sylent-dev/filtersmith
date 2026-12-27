// @ts-check
import { rmSync } from "node:fs";
import svelte from "@astrojs/svelte";
import { defineConfig, fontProviders } from "astro/config";
import builtFonts from "./scripts/built-fonts.mjs";
import sitemap from "./scripts/sitemap.mjs";
import urls from "./src/data/urls.json" with { type: "json" };

// The address of the site once its domain points to GitHub Pages. Until the launch, the deployment
// workflow builds the github.io preview under a base path, from the SITE_URL and BASE_PATH
// variables of the repository (docs/technical-choices.md, Deployment).
const site = process.env.SITE_URL || "https://filtersmith.sylent.tools";
const base = process.env.BASE_PATH || "/";

/** Prefixes a redirect destination with the base, which Astro leaves out. */
const to = (/** @type {string} */ path) => `${base.replace(/\/$/, "")}${path}`;

export default defineConfig({
  site,
  base,
  // GitHub Pages serves legal-notice/index.html at /legal-notice/ and redirects /legal-notice to
  // it: links and canonical URLs end with a slash, in the development server too.
  trailingSlash: "always",
  // The former addresses that lead to a new page (src/data/urls.json): GitHub Pages has no
  // server-side redirects, so Astro writes a page that leads on at once.
  redirects: Object.fromEntries(
    Object.entries(urls.redirects).map(([from, path]) => [from, to(path)]),
  ),
  // English at the root, a page in another language under its code (src/lib/i18n.ts, whose LANGUAGES
  // are the same): Astro tells each page its language, read in its address.
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    // Astro also builds src/pages/3xx.astro as a page of its own, /3xx.html, without a redirect
    // to fill it: it is removed, if Astro wrote it.
    {
      name: "redirect-page",
      hooks: {
        "astro:build:done": ({ dir }) =>
          rmSync(new URL("3xx.html", dir), { force: true }),
      },
    },
    sitemap(),
    builtFonts(),
    // The questionnaire, the live preview and the download: one Svelte 5 island
    // (docs/technical-choices.md, Svelte island).
    svelte(),
  ],
  experimental: {
    // Each redirect is written with src/pages/3xx.astro, a page in the language of the site,
    // instead of Astro's own page, so that its texts are translated with the others
    // (docs/technical-choices.md, Astro).
    redirectPage: true,
  },
  // Self-hosted fonts (docs/branding.md, Typography), downloaded at build time and served by the
  // site itself. Fontsource, since the Google provider of Astro gets files without hinting, whose
  // letters are spaced unevenly on some screens. src/styles/tokens.css names each one after its role.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Manrope",
      cssVariable: "--font-manrope",
      weights: ["200 800"],
      styles: ["normal"],
      display: "swap",
      fallbacks: ["system-ui", "sans-serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Alegreya SC",
      cssVariable: "--font-alegreya-sc",
      weights: [500],
      styles: ["normal"],
      display: "swap",
      fallbacks: ["georgia", "serif"],
    },
  ],
});
