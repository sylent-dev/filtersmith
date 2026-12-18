// The unit tests of the business logic (src/lib/), in Node.js: plain TypeScript, with no Astro
// and no Svelte, so Vitest doesn't need the build of the site (docs/technical-choices.md, Tests).
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    // A test that checks nothing fails.
    expect: { requireAssertions: true },
  },
});
