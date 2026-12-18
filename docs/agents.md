# Facts for the agents

The facts of this project that the shared review agents read: their method and the rules of each ecosystem live in [claude-skills](https://github.com/sylent-dev/claude-skills), installed in `~/.claude/agents/` and `~/.claude/agent-references/`. One `##` section per topic: an agent runs `grep -n '^## ' docs/agents.md`, then reads only its sections, and applies its generic rule when one is missing. When a fact here contradicts a rule of an ecosystem file, this file wins.

A fact already written elsewhere is referred to, not copied. Sections read so far: `dependency-reviewer` reads Project, Stack, Reviewed files, Read when and Dependencies. The sections come from the template: at the setup, fill in Project, and keep the others true as the site changes (a new package that must move with another, a sensitive one, a new workflow).

## Project

Filtersmith (`filtersmith.sylent.tools`) generates a personalised loot filter for Path of Exile 2 from a short questionnaire, on top of NeverSink's PoE2 filter (MIT), with a muted « dark fantasy » theme; everything runs in the browser (`specs.md`). Its visitors are the players of Path of Exile 2 on PC, mostly French-speaking at first.

What is at stake: a generated `.filter` that the game refuses to load, or that hides a valuable drop (a unique, a major currency) the player never sees. The parser, the theme and the rules of the profile (`src/lib/`) must never change a condition, a `Show`/`Hide` or the order of NeverSink's blocks; their tests (Vitest) guard it. NeverSink's `LICENSE` and credit must stay in the README, on the site and in every generated file.

## Stack

- Type: static website, built with Astro and deployed to GitHub Pages; no server (`CLAUDE.md`, Project).
- Languages: TypeScript and Astro components, native CSS, the content in JSON and Markdown (`src/content/`, `src/i18n/fr.json`).
- Dependency ecosystems: `npm`, `github-actions` (`.github/dependabot.yml`).

## Reviewed files

`src/`, `scripts/`, `public/`, `astro.config.mjs`, `package.json`, `package-lock.json`, `.nvmrc`, the configuration of the formatter and the linters (`eslint.config.js`, `.prettierrc`, `.stylelintrc.json`, `linkinator.config.json`, `tsconfig.json`), `.github/` (`CLAUDE.md`, Code review).

## Read when

- A version upgrade set aside, or one to note for later: `backlog.md`.
- The libraries and why each one is there, the checks and the commands: `docs/technical-choices.md`.
- The limits of GitHub Pages and of the other external services: `docs/external-services.md`.

## Dependencies

- Manifests: `package.json` at the root, with `package-lock.json`. Astro bundles what the pages import into the files the visitors load: `astro` is the only runtime dependency, and the template ships no JavaScript by default; every other package runs at build or in the checks only (`docs/technical-choices.md`, Stack). A package that a page imports later (an animation, a 3D scene) reaches the visitors even from `devDependencies`.
- Node.js: 24, pinned in `.nvmrc` and in `engines` of `package.json`; the CI reads `.nvmrc`, and `deploy.yml` repeats the version (`node-version: 24`), since `withastro/action` can't read it.
- CI (`.github/workflows/ci.yml`): on every pull request, `npm run check`: the formatter, `astro check`, ESLint, Stylelint, the production build, linkinator and `scripts/check-urls.mjs` on the built site, and `scripts/check-overflow.mjs` in the Chromium of Playwright, at phone and computer widths.
- Deployment workflow (`.github/workflows/deploy.yml`): builds and deploys the site on every push to `main`, so a merged update is online at once; it doesn't run on the pull requests, and not in the template repository itself.
- Licenses: the template is MIT (`LICENSE`); no license check runs in the CI. The fonts must allow self-hosting (SIL Open Font License; `docs/technical-choices.md`, Astro).
- Actions: referenced by their major tag (`@v7`), not pinned to a commit.
- Move together: `@types/node` follows the Node.js major of `.nvmrc`, not the latest one; `eslint` and `@eslint/js` share one major.
- Sensitive, and the check by hand: `astro`, which writes every page and the redirects, and whose experimental `redirectPage` (`docs/technical-choices.md`, Astro) may change in a minor version: after the merge, open the `github.io` preview (or the site), a former address that redirects, and the not-found page. `playwright`, whose Chromium runs the width check and `npm run brand:images`: a failing install fails the CI, not the site.
