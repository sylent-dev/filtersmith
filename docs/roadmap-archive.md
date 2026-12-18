# Roadmap archive

The detail of the steps of [roadmap.md](../roadmap.md) whose pull request is merged, the most recent first. `roadmap.md` keeps one line per step done.

## 1b. Open questions of the page

Pull request [#3](https://github.com/sylent-dev/filtersmith/pull/3), merged on 2026-12-18 (model: Opus 5.5).

- The open questions 1 and 10 to 16 of `specs.md` settled with the owner: the success criteria, the budget of the page, the browsers supported, the language of the game client, the phone visitor, the legal notice, the visit counter (GoatCounter) and the answers kept in the browser (`localStorage`).
- The professional legal notice (LCEN, article 1-1, I) with the domiciliation address, as on exile-market, and the Ko-fi link [ko-fi.com/sylentdev](https://ko-fi.com/sylentdev), shown only once that legal notice is written.
- GoatCounter's terms, limits and risks in `docs/external-services.md`.

## 1a. English first

Pull request [#2](https://github.com/sylent-dev/filtersmith/pull/2), merged on 2026-12-18 (model: Opus 5.5).

- The owner chose an English site first, to reach the most players, translated into French in cycle 2: English at the root, French under `/fr/` with translated paths.
- The interface texts in `src/i18n/en.json`, the content of `src/content/` in English, in British spelling as the game; `lang="en-GB"` and `og:locale` `en_GB`.
- The legal notice moved from `/mentions-legales/` to `/legal-notice/`, with the `/legal` redirect.
- The rules of `CLAUDE.md`, of the `code-reviewer` agent, `specs.md`, `docs/branding.md` (Tone of the texts) and the README updated; step 1 split into 1a and 1b, the French version planned as cycle 2 (step 14).

## 0. Project setup

Pull request [#1](https://github.com/sylent-dev/filtersmith/pull/1), merged on 2026-12-18 (model: Opus 5.5).

- The template follow-up: the package name, description, license and repository of `package.json`, the site address `filtersmith.sylent.tools` in `astro.config.mjs`, the interface texts and the preview card, the Project sections of `CLAUDE.md` and `docs/agents.md`, the mock-up port `8747`.
- Svelte 5 through `@astrojs/svelte`, with a placeholder island on the home page; Vitest for the logic of `src/lib/`, run by `npm test` and `npm run check`; `svelte-check`, `eslint-plugin-svelte`, `prettier-plugin-svelte`.
- The README presenting Filtersmith, its stack and the credit to NeverSink's filter.
- `specs.md` written from the owner's brief, with 18 open questions; the size of the project and the steps of the V1 in `roadmap.md`; the technical choices (Astro with one Svelte island, Vitest).
- The repository settings: squash merging only, branches deleted once merged, the ruleset of `main` (pull request and the `check` job required), GitHub Pages through Actions and its preview variables.
