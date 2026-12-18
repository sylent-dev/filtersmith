# Roadmap archive

The detail of the steps of [roadmap.md](../roadmap.md) whose pull request is merged, the most recent first. `roadmap.md` keeps one line per step done.

## 0. Project setup

Pull request [#1](https://github.com/sylent-dev/filtersmith/pull/1), merged on 2026-12-18 (model: Opus 5.5).

- The template follow-up: the package name, description, license and repository of `package.json`, the site address `filtersmith.sylent.tools` in `astro.config.mjs`, the interface texts and the preview card, the Project sections of `CLAUDE.md` and `docs/agents.md`, the mock-up port `8747`.
- Svelte 5 through `@astrojs/svelte`, with a placeholder island on the home page; Vitest for the logic of `src/lib/`, run by `npm test` and `npm run check`; `svelte-check`, `eslint-plugin-svelte`, `prettier-plugin-svelte`.
- The README presenting Filtersmith, its stack and the credit to NeverSink's filter.
- `specs.md` written from the owner's brief, with 18 open questions; the size of the project and the steps of the V1 in `roadmap.md`; the technical choices (Astro with one Svelte island, Vitest).
- The repository settings: squash merging only, branches deleted once merged, the ruleset of `main` (pull request and the `check` job required), GitHub Pages through Actions and its preview variables.
