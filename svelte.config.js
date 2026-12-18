// The Svelte compiler options, read by the Astro integration, svelte-check, ESLint and Prettier.
// vitePreprocess lets a component use TypeScript (`<script lang="ts">`).
import { vitePreprocess } from "@astrojs/svelte";

export default {
  preprocess: vitePreprocess(),
  compilerOptions: {
    // Svelte 5 runes ($state, $props…) everywhere, never the legacy syntax.
    runes: true,
  },
};
