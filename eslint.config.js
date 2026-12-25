// @ts-check
import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import svelte from "eslint-plugin-svelte";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";
import svelteConfig from "./svelte.config.js";

export default defineConfig([
  globalIgnores(["dist/", ".astro/", "docs/mockups/", "inputs/", "outputs/"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  // Accessibility of the templates: alt texts, labels, valid ARIA, keyboard access.
  astro.configs["jsx-a11y-strict"],
  // The Svelte island: the rules of eslint-plugin-svelte, and the warnings of the Svelte compiler
  // (accessibility included) as errors of `svelte/valid-compile`.
  svelte.configs.recommended,
  {
    files: ["**/*.svelte", "**/*.svelte.ts"],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: [".svelte"],
        svelteConfig,
      },
    },
  },
  {
    // The business logic stays plain TypeScript, with no Svelte and no Astro: tested alone, it
    // would survive a change of interface (docs/technical-choices.md, Logic and tests).
    files: ["src/lib/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(svelte|astro)(/|$)|^@astrojs/|\\.(svelte|astro)$",
              message:
                "src/lib/ is plain TypeScript: no Svelte or Astro import (the island imports the logic, never the reverse).",
            },
          ],
        },
      ],
    },
  },
  {
    // `scripts/update-neversink.ts` reads this file with Node.js alone, which finds no module of
    // src/lib/ by a name with no extension, and no check runs that script.
    files: ["src/lib/severity.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "ImportDeclaration",
          message:
            "severity.ts imports nothing: scripts/update-neversink.ts runs it with Node.js alone.",
        },
      ],
    },
  },
  {
    // The configuration files and the check scripts run in Node.js.
    files: ["*.{js,mjs}", "scripts/**/*.{mjs,ts}"],
    languageOptions: { globals: globals.node },
  },
]);
