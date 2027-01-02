# Facts for the agents

The facts of this project that the shared review agents read: their method and the rules of each ecosystem live in [claude-skills](https://github.com/sylent-dev/claude-skills), installed in `~/.claude/agents/` and `~/.claude/agent-references/`. One `##` section per topic: an agent runs `grep -n '^## ' docs/agents.md`, then reads only its sections, and applies its generic rule when one is missing. When a fact here contradicts a rule of an ecosystem file, this file wins.

A fact already written elsewhere is referred to, not copied. Sections read so far: `dependency-reviewer` reads Project, Stack, Reviewed files, Read when and Dependencies; `i18n-reviewer` reads Project and Texts; `code-reviewer` reads Project, Stack, Reviewed files, Read when and Code review. The sections come from the template: at the setup, fill in Project, and keep the others true as the site changes (a new package that must move with another, a sensitive one, a new workflow).

## Project

Filtersmith (`filtersmith.sylent.tools`) generates a personalised loot filter for Path of Exile 2 from a short questionnaire, on top of NeverSink's PoE2 filter (MIT), with a muted « dark fantasy » theme; everything runs in the browser (`specs.md`). Its visitors are the players of Path of Exile 2 on PC, in English first, then in French (cycle 2).

What is at stake: a generated `.filter` that the game refuses to load, or that hides a valuable drop (a unique, a major currency) the player never sees. The parser, the theme and the rules of the profile (`src/lib/`) must never change a condition, a `Show`/`Hide` or the order of NeverSink's blocks; their tests (Vitest) guard it. NeverSink's `LICENSE` and credit must stay in the README, on the site and in every generated file.

## Stack

- Type: static website, built with Astro and deployed to GitHub Pages; no server (`CLAUDE.md`, Project).
- Languages: TypeScript, Astro components and one Svelte 5 island (`src/components/*.svelte`), native CSS, the content in JSON and Markdown (`src/content/<language>/`, `src/i18n/<language>.json`). The business logic is plain TypeScript in `src/lib/`, with no Svelte dependency, tested with Vitest (`src/**/*.test.ts`).
- Dependency ecosystems: `npm`, `github-actions` (`.github/dependabot.yml`).

## NeverSink's base

- An item goes through a chain of blocks: with `Continue`, the actions of every block it went through stay on it. A rule on the look of a block is checked on the chain, not block by block.
- The 7 files are surveyed one by one, never on their concatenation, which invents neighbours at the seams.

## Reviewed files

`src/`, `scripts/`, `public/`, `astro.config.mjs`, `svelte.config.js`, `vitest.config.ts`, `package.json`, `package-lock.json`, `.nvmrc`, the configuration of the formatter and the linters (`eslint.config.js`, `.prettierrc`, `.stylelintrc.json`, `linkinator.config.json`, `tsconfig.json`), `.github/` (`CLAUDE.md`, Code review).

## Code review

Read by `code-reviewer`, with the section NeverSink's base when the change touches the base, the themes or the rules.

- Checks: `npm run check` (what each part covers: `docs/technical-choices.md`, Commands). If Chromium is missing, run `npx playwright install --only-shell chromium` first.
- Critical code: the generation of the filter, in `src/lib/` (the parser, the themes, the rules of the profile, the generator), and what gives the files to the player (the download, the archive, the button that writes in the game folder).
- The parser keeps every line of NeverSink's base (round trip); a theme changes only the style actions, never a condition, `Continue`, `Show`/`Hide` or the order of the blocks; a rule of the profile never hides what has value; NeverSink's licence and credit stay in the generated header (`specs.md`, Generation pipeline).
- A rule that rests on NeverSink's file (its order, its names, its lines turned off) has a test that a changed copy of that file would fail. Trying such a copy is a mutation: ask first.
- A new rule of the filter has the tests the rules beside it have: the closed list of what it hides or shows, its place in NeverSink's file, the names its copies turn on.
- `src/lib/` imports neither Svelte nor Astro; the island takes its logic from there and its texts from the content files, as props.
- Internal links go through `href()` (`src/lib/url.ts`), and the former addresses of `src/data/urls.json` still resolve.
- A large title that must hold on one line is marked `data-one-line`; what may run past the screen stays inside `main`.
- The styles use the tokens of `src/styles/tokens.css`; the texts follow `CLAUDE.md` (Language).
- Generated, never edited by hand: the files of `src/lib/base/` (`npm run update:neversink`), the tables of the bases (`npm run update:bases`) and the snapshots of the tests, which a refactoring leaves unchanged.

## Read when

- A version upgrade set aside, or one to note for later: `backlog.md`.
- The libraries and why each one is there, the checks and the commands: `docs/technical-choices.md`.
- The limits of GitHub Pages and of the other external services: `docs/external-services.md`.

## Texts

Read by `i18n-reviewer`.

- Readers: the players of Path of Exile 2 on PC, newcomers to loot filters included; they want a file, quickly.
- Files: `src/content/<language>/*.json` (the texts of each page) and `src/i18n/<language>.json` (the texts shared by every page), JSON with the same keys in each language. English is the reference (`en`), French its translation (`fr`). `redirect.json` is in English alone. The key `$comment` is for the developers.
- Format: a name in braces (`{count}`, `{file}`) is replaced by the page and must stay as it is; a link of the legal notice is written `[words](address)`. `src/content/languages.test.ts` compares the places, the names and the links, and holds the no-break spaces of the French texts.
- Writing rules: `docs/branding.md` (Tone of the texts), `CLAUDE.md` (Language), `specs.md` (Content). In French, the player is addressed with « tu », in the vocabulary of the players: « loot », « drop », « maps », « build », « craft », « SSF » stay in English.
- Words of the game: the classes, the weapons, the currencies as the French client writes them; the French name of each base is in `src/lib/items/exiled-exchange-2/bases.json`, and copies of a French client in `src/lib/items/test-items/fr-*.txt`. The loot levels keep NeverSink's names (`Soft`, `Uber Strict`…), the files their English names.
- Set by the owner: the menu of the game, « Options > Jeu > Filtre d’objets »; the words of the legal notice; the drafts of the mock-up (`docs/mockups/home/js/texts.js`), approved there.
- Where the room is tight: the tiles (the classes, the weapons, the stages), the four drops on a theme card, « hidden » in the preview, the reasons of a refusal and the full list (one line at 320 px), the download button and what is said under it.

## Dependencies

- Manifests: `package.json` at the root, with `package-lock.json`. Astro bundles what the pages import into the files the visitors load: the runtime dependencies are `astro`, `svelte` and `@astrojs/svelte`, whose island (the questionnaire, the preview, the download) is the only JavaScript the visitors load; every other package runs at build, in the tests or in the checks only (`docs/technical-choices.md`, Stack). A package that a page imports later (an animation, a 3D scene) reaches the visitors even from `devDependencies`.
- Node.js: 24, pinned in `.nvmrc` and in `engines` of `package.json`; the CI reads `.nvmrc`, and `deploy.yml` repeats the version (`node-version: 24`), since `withastro/action` can't read it.
- CI (`.github/workflows/ci.yml`): on every pull request, `npm run check`: the formatter, `astro check`, `svelte-check`, ESLint, Stylelint, the unit tests (Vitest), the production build, linkinator and `scripts/check-urls.mjs` on the built site, the second again on a build under a base, as the preview, `scripts/check-overflow.mjs` in the Chromium of Playwright, at phone and computer widths, with the weight of the first load of each page, and `scripts/check-island.mjs`, what the tool of the home page does in the same browser.
- Deployment workflow (`.github/workflows/deploy.yml`): builds and deploys the site on every push to `main`, so a merged update is online at once; it doesn't run on the pull requests, and not in the template repository itself.
- Licenses: the code is MIT (`LICENSE`), the name and the logo are reserved (`LICENSE-BRAND.md`); no license check runs in the CI. The fonts must allow self-hosting (SIL Open Font License; `docs/technical-choices.md`, Astro).
- Actions: referenced by their major tag (`@v7`), not pinned to a commit.
- Move together: `@types/node` follows the Node.js major of `.nvmrc`, not the latest one (its majors are ignored in `.github/dependabot.yml`); `eslint` and `@eslint/js` share one major; `stylelint` and `stylelint-config-standard` go together, each refusing the former major of the other (the `stylelint` group of `.github/dependabot.yml`); `@astrojs/svelte` follows the major of `astro` and of `svelte` (its peer dependencies), and brings its own `@sveltejs/vite-plugin-svelte` and Vite; `vitest` must accept the Vite major of Astro. `scripts/generate-filters.ts` imports `vite`, which is no dependency of `package.json`: Astro and Vitest bring it, and no check runs the command, though `scripts/check-island.mjs` loads the logic through the same `ssrLoadModule` (`docs/technical-choices.md`, Generator): after an upgrade of `astro` or `vitest` that brings another major of Vite, run `npm run generate:filters` by hand.
- Sensitive, and the check by hand: `astro`, which writes every page and the redirects, and whose experimental `redirectPage` (`docs/technical-choices.md`, Astro) may change in a minor version: after the merge, open the `github.io` preview (or the site), a former address that redirects, and the not-found page. `svelte` and `@astrojs/svelte`, which render and run the island: after the merge, check on the preview that the questionnaire answers and the download works. `playwright`, whose Chromium runs the width check and `npm run brand:images`: a failing install fails the CI, not the site.
