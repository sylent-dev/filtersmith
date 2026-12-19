# Technical choices

The technical choices of the [roadmap](../roadmap.md), with their reasons and the alternatives rejected. They come from the template, first used for sylent.art (2026-10), and were adapted to Filtersmith at its setup (2026-12-18): an Astro site with one Svelte island, the business logic in plain TypeScript tested with Vitest. Record each change here with its date.

## Stack

| Topic | Choice | Reason |
|---|---|---|
| Hosting | GitHub Pages, with the custom domain `filtersmith.sylent.tools` (decided on 2026-12-18) | Free for a public repository, no server to maintain, HTTPS included; the whole tool runs in the browser, so a static host is enough. Limits in [external-services.md](external-services.md). |
| Static site generator | [Astro](https://astro.build/) 7, static output | Chosen with the owner on 2026-12-18, in place of Svelte and Vite alone: the content pages planned later (guides, gallery of themes, patch notes) and the search ranking need pages rendered as HTML; Astro has routes per language for the i18n to come; and the template was ready (deployment to GitHub Pages, CI, conventions). Built-in redirects, validated content collections, image optimization and zero JavaScript by default. |
| Interactive island | [Svelte](https://svelte.dev/) 5 with runes, through the official integration [`@astrojs/svelte`](https://docs.astro.build/en/guides/integrations-guide/svelte/): **one island**, `client:load`, for the questionnaire, the live preview and the download | See [Svelte island](#svelte-island). |
| Business logic | Plain TypeScript in `src/lib/`, with no Svelte and no Astro dependency | The rule of the brief: the parser, the theme, the rules of the profile and the generator are tested alone, and would survive a change of interface. See [Logic and tests](#logic-and-tests). |
| Unit tests | [Vitest](https://vitest.dev/) 5, in Node.js | See [Logic and tests](#logic-and-tests). |
| Runtime and packages | Node.js 24 LTS, npm (`package-lock.json`) | The version is pinned in `.nvmrc` and in `engines` of `package.json`, and CI uses the same one. |
| Styles | Native CSS, design tokens as CSS custom properties | See [Styles](#styles). |
| Content | JSON and Markdown files in `src/content/`, interface texts in `src/i18n/en.json` | English first, French in cycle 2: the content stays out of the layouts and components, so that the translation can be added (see [Languages](#languages)). |
| Formatter | Prettier, with `prettier-plugin-astro` and `prettier-plugin-svelte` | One tool for Astro, Svelte, CSS, TypeScript, JSON and the content. The documentation (`*.md` at the root, `docs/`, `.claude/`) is left out (`.prettierignore`): Prettier would pad every table to its widest cell. |
| Linters | ESLint with `typescript-eslint`, `eslint-plugin-astro` and its strict accessibility rules (`jsx-a11y-strict`, with `eslint-plugin-jsx-a11y-x`), and `eslint-plugin-svelte`; Stylelint with `stylelint-config-standard` and `stylelint-config-html` (Astro and Svelte); `astro check` and `svelte-check` | Errors and missing accessibility attributes in the templates, invalid or duplicate CSS (the `<style>` blocks included), type errors and wrong component props. `eslint-plugin-jsx-a11y-x` is the maintained fork that `eslint-plugin-astro` supports. `astro check` doesn't read the `.svelte` files: `svelte-check` types them, and reports the warnings of the Svelte compiler (accessibility included), which `--fail-on-warnings` turns into errors. The lint setup follows the template, with the Svelte plugins of ts-sveltekit-agni; agni's stricter typed rules wait in the backlog. |
| Link check | linkinator on the built site, plus `scripts/check-urls.mjs` | See [Addresses check](#addresses-check). |
| Width check | `scripts/check-overflow.mjs`, in the Chromium of [Playwright](https://playwright.dev/) | See [Width check](#width-check). |
| Brand images | `scripts/brand-images.mjs`, in the same Chromium | The favicon and the preview card made again in one command when the brand changes. See [Brand images](#brand-images). |
| Deployment | GitHub Actions (`.github/workflows/deploy.yml`) on every push to `main`, with `withastro/action` and `actions/deploy-pages` | A merged pull request is deployed without a manual step. See [Deployment](#deployment). |
| Checks in CI | GitHub Actions (`.github/workflows/ci.yml`) on every pull request | Runs `npm run check`, the same command as before a commit: the unit tests included. |
| Updates | Dependabot (`.github/dependabot.yml`), weekly | npm packages (minor and patch grouped) and GitHub Actions. The `dependency-reviewer` subagent reads its pull requests on demand and recommends, for each, to merge or to set aside (kept on 2026-10-31 to see how it works, before deciding between it and manual updates with security alerts only). |

Rejected:

- **Eleventy**: just as capable for a static site, but the redirects, image conversion and content validation have to be assembled from plugins by hand.
- **Hugo**: one fast binary, but its Go template language is harder to read and edit.
- **Hand-written HTML**: the header and footer copied in every page, and nothing checks the content or the redirects.
- **An application framework (Vue, React, Laravel)**: it needs a server or ships a JavaScript application, for a handful of static pages.
- **Svelte 5 and Vite alone** (the first idea of the brief, replaced on 2026-12-18): a single-page application, fine for the tool, but the content pages, their search ranking and the routes per language would have to be built by hand.
- **SvelteKit with its static adapter**: the owner's most recent stack (ts-sveltekit-agni), but a framework of application for a site of mostly static pages, without the template's deployment, checks and conventions.
- **React, Vue or Solid for the island**: Astro supports them as well; Svelte is the owner's framework, and compiles to a small script.

## Astro

- **URLs with a final slash**: Astro writes each page as a folder with an `index.html` (`build.format: "directory"`), and GitHub Pages serves `legal-notice/index.html` at `/legal-notice/` and redirects `/legal-notice` to it: the links and canonical URLs end with a slash, and `trailingSlash: "always"` makes the development server behave the same way.
- **Redirects**: `src/data/urls.json` lists the former paths: those kept as pages, those redirected to a new page, and those dropped. `astro.config.mjs` reads its `redirects` and, since GitHub Pages has no server-side redirects, Astro writes for each a page with a canonical link and an immediate `<meta http-equiv="refresh">`. Astro doesn't add the base path to their destination: `astro.config.mjs` adds it. A redirect computed from the content (a former id in a content file) can be written by a dynamic page with `Astro.redirect`: add it to the check.
- **Redirect pages in the language of the site**: `experimental.redirectPage` (Astro 7.4, experimental on 2026-10-30) writes each redirect with `src/pages/3xx.astro` instead of Astro's own page, so that their texts are translated with the others (cycle 2). Astro also builds the template itself as `/3xx.html`: a hook of `astro.config.mjs` removes it. If the option disappears, Astro falls back to its own page and `scripts/check-urls.mjs` fails.
- **Sitemap and `robots.txt`**: `scripts/sitemap.mjs`, a small integration, writes `sitemap.xml` once the site is built, from the canonical link of every page that points to itself: the redirect pages and the not-found page are left out by construction, and a new page is listed without changing the script. `src/pages/robots.txt.ts` gives its address. Rejected: `@astrojs/sitemap`, whose filter would have to list every redirect.
- **Open Graph**: `src/layouts/base-layout.astro` gives every page the tags that LinkedIn, Facebook and the messaging apps read to show a card for a link (`og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale`, `twitter:card`) and one image, `src/assets/brand/social-card.png`, converted to JPEG at 1200 × 630 (the networks read JPEG everywhere, WebP not always); its name carries a hash of its content, so that a new image gets a new URL. The URLs are absolute, built from `site` and the base.
- **Not-found page**: `src/pages/404.astro`, written as `404.html`, which GitHub Pages serves for every path without a page, with `noindex` and no canonical link.
- **Images**: the `astro:assets` `<Image>` component converts the images to WebP at the size they are shown and sets their width and height, which avoids layout shifts.
- **Fonts**: Astro's Fonts API (`fonts` in `astro.config.mjs`, `<Font />` in the layout) downloads the fonts at build time and serves them from the site itself, with a fallback adjusted to their metrics so that the text doesn't move when they load. Only fonts whose license allows self-hosting (SIL Open Font License).
- **JavaScript**: none by default, but the Svelte island of the home page ([Svelte island](#svelte-island)). The scripts the mock-up may add (animations) are chosen after it, installed with npm and bundled by Astro, without a CDN; the content of the pages never depends on them, and nothing moves when the visitor asked to reduce motion.

## Svelte island

- **One island**: the questionnaire, the live preview and the download share the `Profile`, so they are one Svelte component tree, `src/components/filter-forge.svelte` (a placeholder until step 10 of the roadmap), rendered by the home page. The rest of the site (header, footer, install text, legal notice, the future content pages) stays in Astro, rendered as HTML with no JavaScript.
- **`client:load`**: the tool is the reason of the page, so it runs as soon as the page loads; `client:visible` or `client:idle` would delay the first answer. Astro still renders the island as HTML at build time, so the page shows its first state before the script runs.
- **Svelte 5 runes** (`$state`, `$derived`, `$props`) everywhere: `compilerOptions.runes` is on in `svelte.config.js`, read by the Astro integration, `svelte-check`, ESLint and Prettier. `vitePreprocess` lets a component use `<script lang="ts">`.
- **Texts**: no text shown to the visitor in a component; the island receives its texts as props from `src/content/` (or `src/i18n/en.json`), as the Astro components do (CLAUDE.md, Language).
- **Logic**: the island only asks, shows and downloads; everything it computes is imported from `src/lib/`.
- **Styles**: as in Astro, the `<style>` block of a Svelte component is scoped to it, and uses the design tokens of `src/styles/tokens.css`.
- Following the [Astro guide of the Svelte integration](https://docs.astro.build/en/guides/integrations-guide/svelte/) (`npx astro add svelte`), not older projects.

## Logic and tests

- **`src/lib/`**, plain TypeScript: the parser of `.filter` files, the theme, the profile and its rules, the generator (the layout planned by the brief: `base/`, `parser/`, `profile/`, `rules/`, `themes/`, `generate.ts`). No file of `src/lib/` imports Svelte, Astro or a `.svelte`/`.astro` file: ESLint refuses it (`no-restricted-imports`).
- **Vitest**: built on Vite, like Astro, it runs the TypeScript as it is, with no build step, fast enough to run at every save (`npm run test:watch`); the owner already uses it (ts-sveltekit-agni). `vitest.config.ts` is a plain Vitest configuration, in Node.js: the logic needs neither Astro nor Svelte, so Astro's `getViteConfig()`, which the Astro guide proposes for testing components, isn't needed; it comes back if a test ever renders a component. `expect.requireAssertions` fails a test that checks nothing.
- **The tests sit next to the code**, as `src/lib/<module>.test.ts` (or `src/lib/<folder>/*.test.ts`), rather than in the `tests/` folder of the brief's first layout: a module and its test move together, and `vitest.config.ts` finds every `src/**/*.test.ts`.
- **Unit tests only** for now: the round trip of the parser ([Parser](#parser)), the theme that only changes the style, the names validated against the base, snapshots of typical profiles (specs.md, Tests). The island is checked in a real browser by `scripts/check-overflow.mjs` (a script that throws fails it); tests of components (Vitest in a browser, `vitest-browser-svelte`) wait for a need.

## NeverSink's base

Built at step 2 of the roadmap (2026-12-18).

- **`scripts/update-neversink.ts`**, run by `npm run update:neversink -- <tag | commit | latest>`, resolves the version to its commit through the GitHub API, downloads the 7 filters and the `LICENSE` at that commit from `raw.githubusercontent.com`, and writes them to `src/lib/base/` with `version.json` (NeverSink's version read from the header of the files, the commit, the repository, the license, and the original name of each file). It runs with Node.js 24, which executes TypeScript by stripping its types (only the syntax that can be erased: no `enum`, no namespace; `erasableSyntaxOnly` in `tsconfig.json` makes `npm run check` refuse the rest).
- **Nothing is written before everything is checked**: every file downloaded, each one's header naming the expected severity (`# TYPE:`), all seven of the same version (`# VERSION:`), and the `LICENSE` still the MIT license, which `version.json` and the header of every generated filter state. A file renamed upstream, a version half published or a licence changed fails the run and leaves the base as it was. A run interrupted while writing (the files are written one by one) is undone by `git restore src/lib/base/`. A version mistyped, a request over the quota of the GitHub API or a request that hangs for a minute stops the run with a message that names the cause. A file is rewritten only when its bytes change: run again on the same version, the script changes nothing, and after a patch, `git diff` shows exactly what NeverSink changed.
- **The bytes are kept as they are**: no line end converted, by the script or by Git (`src/lib/base/** -text` in `.gitattributes`), since the parser must give back the same bytes (step 3).
- **The files are renamed** in kebab-case, by their severity (`0-soft.filter` … `6-uber-plus-strict.filter`), as the naming conventions ask; `version.json` keeps the original names. `LICENSE` keeps its standard name.
- **`version.json` rather than a `VERSION` text file**: the generator imports it as it is, for the header of the generated file (NeverSink's version), with no parsing.
- **The site loads only the file of the chosen severity** (to write at step 10c): `import.meta.glob("./base/*.filter", { query: "?raw", import: "default" })`, lazy by default, makes Vite write each filter as its own script, fetched only when it is asked for. Measured on 1.0.1a: about 317 KB each as a script (the text of a filter is about 290 KB), about 31 KB compressed, which GitHub Pages serves compressed; the 6 other severities are never downloaded. The files get a hashed name, so a new base gets new URLs and no browser keeps an old one. Rejected: copying the files to `public/` and fetching them, which keeps a second copy of the files, an address to build with the base path, and no hash in the name.

## Parser

Built at step 3 of the roadmap (2026-12-19). `src/lib/parser/`: `syntax.ts` (the types and the keywords), `parse.ts` (`parseFilter`: text → tree), `write.ts` (`writeFilter`: tree → text), then the readers of the typed values (step 3b): `values.ts`, `markers.ts`, `style.ts`, `names.ts`.

- **The tree cuts the text and keeps every piece as written**: the keyword of a line, what follows it (`tail`), an indentation, a whole comment. Only two things are not kept as text, and the writer puts them back: the line ends (one for the whole file) and the `#` in front of each line of a block turned off. Writing is putting the pieces end to end, so a file that nothing changed comes back byte for byte **by construction**, whatever the text (odd spacing, a comment after a value, a line the parser doesn't understand), rather than by a writer that would re-create the layout of NeverSink and be right only for the files it was tried on. Rejected: a tree of typed values (a font size as a number, a colour as four numbers) written back by a formatter: one space more in a file of a later patch and the round trip breaks, or the line is quietly rewritten.
- **Typed values are read from the fields, never stored next to them** (step 3b: the markers of a header, the colours, the names of `Class` and `BaseType`): a value and its text can't disagree, since only the text exists. A `tail` read from a file is whatever follows the keyword: several spaces or tabs, a comment after the value, a `\r` at its end in a file that mixes line ends; the readers of step 3b must not expect ` value` alone.
- **A file** is its entries in order: blocks, and the lines outside them (`empty`, `section`, `comment`, `unknown`), with its line end (`\n`, or `\r\n` only when every line ends with it; in a file that mixes both, the lines are cut at `\n` and each `\r` stays in its line) and whether the last line has one. They are named entries, not items: an item is what drops in the game.
- **A block** is its header (`Show`, `Hide` or `Minimal`, then what follows on the line: the comment with NeverSink's markers) and the rule lines that follow it **without a break**: conditions, actions and `Continue`. It ends before the first line that isn't one of its rules: an empty line, a comment, another header. The official reference doesn't say where a block ends; in the base, every block is followed by an empty line or by the end of the file, which the test of the base checks.
- **A block turned off** (`#Show`, `#Hide`) is a block with `disabled: true`, whose rules are held without their `#`. Turning a block off is a convention of NeverSink, not of the game, so only the shape NeverSink writes is read as a rule of such a block: `#`, a tab, then the rule. A looser reading would take a comment that starts with a keyword (`# Class of the weapons below`) for a rule, and step 3b would list its words as class names. A line that starts with `#Show` or `#Hide` is always read as a block turned off, a comment too (`#Show the drops…`): the test of the base refuses a block with no rule.
- **A keyword ends** at a space, a tab, a `#` or the end of the line: `Showcase`, `Show-1` and `SetFontSize40` are not keywords.
- **The keywords are closed lists**, copied from the official reference (<https://www.pathofexile.com/item-filter/about>, read on 2026-12-19): the conditions, the actions, `Continue`, in their exact case. A line whose keyword isn't listed is `unknown`: it ends the body of its block, is kept as written, and nothing will ever restyle it. Rejected: reading any unlisted keyword as a condition, which would work with no change after a patch, but guesses what a line is in the one module where a wrong guess is quiet.
- **The section titles are typed** (decided by the owner on 2026-12-19: robustness first, though no step reads them yet): `# [[0100]] Gold` is a `section` of level 1, `#   [0301] Crafting and Chancing Bases` one of level 2, each with its four digits and what follows them as written. NeverSink writes each title twice, in the table of contents at the top of the file and above its blocks, between two lines of `=` or `-`: both are `section` lines, and a reader that wants the second kind looks at the lines around it. The `# !! Waypoint` lines and the other titles (`# [WELCOME] …`) stay comments.
- **Not handled, since the base has none of them**: a comment or an empty line in the middle of a body (the rules after it belong to no block: `unknown` in a block turned on, comments in a block turned off), `Import`, a byte order mark at the start of the file. Each one would fail the test of the base.
- **The readers** (step 3b) take a `tail` and give a typed value, or nothing (`undefined`) when the text isn't what the official reference or NeverSink writes: none of them guesses, and none throws. What a reader doesn't read, the theme leaves as it is.
  - `readValues` (`values.ts`) cuts a tail into its values, at the white space, without the comment that may end the line; a value between quotes is kept whole and marked as quoted, so that `"=="` is a name and `==` an operator. The other readers start from it, so that they all cut a line the same way. It gives nothing for a quote that never closes, a quote glued to another value, or a `#` between quotes: the reference doesn't say whether the game reads it as a comment.
  - `readMarkers(block.tail)` (`markers.ts`) gives the four markers of a header: `%H8` (`internal`), `$type->currency->omen` (`type`, the whole path as one text), `$tier->a`, `!currency_a` (`style`). A marker is one word of the comment in the exact shape NeverSink writes (small letters, digits and `_`; capitals and digits after `%`). Any other word is free text: three headers of the base hold `class == "body armours" …` between the tier and the style, and `!=` must not read as a style. A marker written twice is read as absent, since nothing chooses between two values. In 1.0.1a, every header has a type and a tier; 30 of the 547 have no style and 160 no internal marker.
  - `readFontSize`, `readColour`, `readPlayEffect`, `readMinimapIcon` (`style.ts`) read the six style actions: a size from 1 to 45; three or four numbers from 0 to 255, the alpha absent when it isn't written (the game then uses 255, or 240 for a background); a beam (one of the 11 colours, `Temp` or not) or `"off"` for `PlayEffect None`; an icon (size 0 to 2, colour, one of the 12 shapes) or `"off"` for `MinimapIcon -1`. The lists and the ranges are copied from the official reference, in its exact case. Rejected: one reader per block that would give its whole style, which has to choose what an action written twice means, before any step needs it.
  - `readNames` (`names.ts`) gives the operator and the names of a `Class` or `BaseType` condition. The operators are `=`, `==`, `!` and `!=`; the base writes `==` (« exact match » in the reference) or nothing.
  - `listNames(file)` gives the **exact names** of a file, for the validation of the rules of the profile (step 6b): the names of its `Class ==` and `BaseType ==` conditions, 46 classes and 1,422 base types in 1.0.1a. A name written without `==` is a piece of a name that the game looks for in the names (`BaseType "Liquid "`, `"Omen "`, `"Legacy of"`), not a name: it isn't listed. `Map Fragments` and `Tablet` are written only that way (`Class "Map Fragments" "Tablet"`), so they are not in the list: a rule of the profile on them needs its own decision at step 6b. The blocks turned off are read too, since the severities differ by them: the 7 files then list the same names, and every one of them is turned on in the softest file, so none comes only from lines the game never read. The list is computed from the file of the chosen severity when a filter is generated, never stored: it can't be out of date after an update of the base.
- **A tree built or changed by hand** (the theme of step 4b, the rules of step 6) has rules the types don't hold, written at the top of `syntax.ts`: no line end in a field, a `tail` that is empty or starts with a space, a tab or `#` (` 45`, never `45`, which would write `SetFontSize45`). The writer checks nothing; the check is to read the tree back: `parseFilter(writeFilter(tree))` must equal `tree`. Steps 4b and 6 test it, the generator of step 4c refuses to give a file that doesn't read back as its tree (about 1.3 ms a file), and the rule lines are built by one function that puts the indentation and the space, not by each consumer (roadmap.md).
- **The tests**:
  - `parser.test.ts`, on short texts: what a block is, where it ends, what stays unknown, the keywords, the sections, the line ends; then 3,000 texts made of whole lines drawn from a fixed seed (blocks turned on and off, with one line end or both), and 1,000 made of small pieces, each given back as it was.
  - `base.test.ts`, on the 7 files: the same **bytes** (not the same string: a file that isn't valid UTF-8 would pass as a string); nothing unknown; the blocks, the rules and the sections counted on the text without the parser, since a file read as comments alone would also come back byte for byte; and the shape NeverSink writes (no block without a rule, every rule indented by one tab, every block followed by an empty line, no `\r`), since equal counts don't prove that each line is in its place.
  - `values.test.ts`, `markers.test.ts`, `style.test.ts`, `names.test.ts`, on short texts and on blocks copied from the base: what each reader reads, and each text it gives nothing for. The lists of the reference are written a second time there, since tests that draw their values from a list don't miss a word cut from it.
  - `base.test.ts` also reads every marker, style action and name of the 7 files, and **writes each value back** the way NeverSink writes it (a space before each value, the names between quotes): the text must be the tail of the line, so a value read wrong, or not read, shows with its line. The markers are compared with the words of the header that start with `%`, `$` or `!`, and the exact names with the quoted texts of the `Class ==` and `BaseType ==` lines, both taken from the text without the readers. A line of a later version written another way (two spaces, a comment after a value) fails there though the readers read it: the test then says what changed, and is loosened knowingly.
  - When NeverSink starts using a new keyword or a new value, the test of the update shows its lines, and the fix is one word added to the right list of `syntax.ts` or `style.ts`.

## Deployment

- `.github/workflows/deploy.yml` follows the [Astro guide](https://docs.astro.build/en/guides/deploy/github/): `withastro/action` installs, builds and uploads `dist/`, then `actions/deploy-pages` publishes it. In the repository's **Settings → Pages**, the source is **GitHub Actions**.
- **Until the launch**, the site is checked at `https://sylent-dev.github.io/filtersmith/`, a project site under a base path: the repository variables `SITE_URL` (`https://sylent-dev.github.io`) and `BASE_PATH` (`/filtersmith`), in **Settings → Secrets and variables → Actions → Variables**, set at the setup (2026-12-18), are read by `astro.config.mjs`. Every internal link goes through `href()` (`src/lib/url.ts`), and the layout adds `noindex` under a base.
- **At the launch**, the owner sets a DNS `CNAME` record from `filtersmith.sylent.tools` to `sylent-dev.github.io`; the custom domain is then set in the Pages settings with HTTPS enforced, and the two variables are deleted: the site is then built for the `site` of `astro.config.mjs`, `https://filtersmith.sylent.tools`, at the root. A workflow with `actions/deploy-pages` ignores a `CNAME` file: the domain lives in the Pages settings only.
- Only the `deploy` job may write to GitHub Pages (`pages: write`, `id-token: write`); the build job, which runs the dependencies, only reads the repository.
- A ruleset on `main` requires a pull request, merged by squash only, whose `check` job passes, and forbids force pushes and deleting the branch.

## Styles

- **Design tokens** are the named values of the visual design: `--color-accent: #1d4ed8`, `--space-4: 16px`, `--size-title: 28px`. They are declared once in `src/styles/tokens.css`, and every component uses them (`color: var(--color-accent)`): changing the main color means changing one line. The values of the template are neutral placeholders, replaced by those of the mock-up.
- The **breakpoints** can't be CSS variables, since a media query doesn't read them: they are written as numbers in the media queries, and listed in `docs/branding.md`.
- Component styles live in the `<style>` block of each Astro component, which Astro scopes to that component: a class name in one component cannot break another. A component styles the inside of a child (an SVG logo) with `:global(...)` inside one of its own selectors.
- The classes shared by every page (`.wrap`, `.visually-hidden`…) are in `src/styles/global.css`.
- `main` clips what runs past its sides (`overflow-x: clip`), which makes no scroll container, so the sticky blocks keep working: anything that may run past the edge of the screen goes inside `main`.

## Content

- `src/i18n/en.json`: the interface texts (name of the site, navigation, footer, skip link), so that no text shown to the visitor is hard-coded in a component.
- `src/content/<page>.json`: the texts of each page (`home.json`, `legal.json`, `not-found.json`, `redirect.json`), imported as JSON.
- A list of similar entries (offers, articles, projects) becomes an Astro content collection, one Markdown file per entry, whose front matter is validated by a schema in `src/content.config.ts`: a missing field fails the build instead of publishing a broken page.
- `src/data/urls.json`: the former addresses and their redirects.
- `src/lib/url.ts`: every internal link goes through `href("/legal-notice/")`, which adds the base path of the preview.

## Languages

Decided with the owner on 2026-12-18, at step 1a: the site is **in English first**, to reach the most players, and translated into French in cycle 2.

- **English at the root** (`/`, `/legal-notice/`), **French under `/fr/`** with translated paths (`/fr/mentions-legales/`). In cycle 2, Astro's i18n routing (`i18n` in `astro.config.mjs`, `prefixDefaultLocale: false`) and an `hreflang` link on each page, which tells the search engines that `/legal-notice/` and `/fr/mentions-legales/` are the same page in two languages.
- Rejected: `/en/` and `/fr/` with a root that sends the visitor to their language. Without a server, the root can only redirect in JavaScript after reading the language of the browser: a page more at every arrival, and a root that the search engines index badly. Changing the scheme after the launch would break addresses.
- Rejected: the same English paths in both languages (`/fr/legal-notice/`): simpler to map, but the French visitor sees English addresses; the site has few pages, so the table of translated paths stays small.
- The item names stay in English in the filter, whatever the language of the interface: the game expects them so.

## Addresses check

- **linkinator** serves the built site (`dist/`) as a static host would and follows every internal link of every page, CSS and anchors included (`linkinator.config.json`). External links are skipped, so that a slow third-party site doesn't break the CI.
- **`scripts/check-urls.mjs`** checks what no link shows: every former address of `src/data/urls.json` resolves (a page, or a redirect to the given page, which exists), the dropped ones are not built, the not-found page is built, every redirect page is the one of `3xx.astro`, the sitemap lists only pages, and every page has the Open Graph tags of its own title and canonical link and a built image.
- A build under a base is checked with `node scripts/check-urls.mjs dist /<base>`; linkinator needs the build served under the base (copy `dist/` into a `<base>` folder of a temporary directory and run it there).
- Rejected: **lychee**, faster, but a Rust binary installed apart from npm.

## Width check

- **Why**: on sylent.art, a large faded word ran past the right edge of the screen; `overflow-x: hidden` on the body hid it on a computer, but Chrome on Android still widened the page and left a black band. Only a browser that lays the page out can see it.
- **`scripts/check-overflow.mjs`** serves `dist/` as GitHub Pages would, loads every page (the not-found page included, the redirect pages left out) in the Chromium of Playwright as on a phone (320, 360 and 412 px, `isMobile`), then on a computer (1024 and 1440 px), scrolls it to the bottom, and fails if the page got wider than the screen, if an element marked `data-one-line` (a large title) takes more than one line, or if a script throws. Only the local server is reached.
- **Playwright** (the library, without its test runner, a development dependency): its Chromium is downloaded apart, headless only, once with `npx playwright install --only-shell chromium` locally, at every run with `--with-deps` in CI. Chromium, since the bug showed on Android, whose browsers are mostly built on it.

## Brand images

- **`scripts/brand-images.mjs`** draws, in the same Chromium, the images that come from the brand assets ([branding.md](branding.md#brand-assets)): from `src/assets/brand/icon.svg`, `public/favicon.svg`, `public/favicon.ico` (16, 32 and 48 px, the PNG images in an ICO file written by the script) and `public/apple-touch-icon.png` (180 px, on the color of the corners of the icon, since iOS shows no transparency); from `src/assets/brand/social-card.html`, a page of 1200 × 630 px designed in the style of the site, `src/assets/brand/social-card.png`. The images are committed; run `npm run brand:images` again after changing a source.
- Rejected: a favicon generator site (a manual step, to redo by hand), and an image library such as sharp (another dependency, while Playwright is already there).

## Commands

Run `npm ci` first, and `npx playwright install --only-shell chromium` once. They are also in the `scripts` of `package.json`.

| Command | What it does |
|---|---|
| `npm run dev` | Local development server, reloads on every change (`http://localhost:4321`). |
| `npm run build` | Production build to `dist/`; must finish without errors or warnings. |
| `npm run preview` | Serves the production build of `dist/` locally. |
| `npm run format` | Formats every file with Prettier. |
| `npm run format:check` | Checks the formatting without changing files. |
| `npm run lint` | `astro check`, `svelte-check` (warnings fail it), ESLint and Stylelint. |
| `npm test` | The unit tests of `src/` (Vitest), once. |
| `npm run test:watch` | The unit tests, run again at every save. |
| `npm run check:links` | linkinator and `scripts/check-urls.mjs` on `dist/` (after `npm run build`). |
| `npm run check:overflow` | The width of every page on a phone and a computer (after `npm run build`). |
| `npm run check` | Everything run before a commit and in CI: format, lint, tests, build, links, width. |
| `npm run update:neversink -- <version>` | NeverSink's base at a tag (`1.0.1a`), a commit or `latest` into `src/lib/base/` ([NeverSink's base](#neversinks-base)); run again after a patch, then check `git diff` and the tests. |
| `npm run brand:images` | The favicon, the iPhone icon and the preview card, from the brand assets. |
| `python3 docs/mockups/serve.py <port>` | Serves the repository root without cache for the mock-up. The port of this project: `8747` (chosen at the setup, 2026-12-18, unused by the owner's other projects). |

## Exceptions to the naming conventions

Imposed by Astro or the tools, everything else in kebab-case:

- `src/pages/404.astro` and `src/pages/3xx.astro`: the names Astro gives the not-found page and the redirect page; `src/pages/robots.txt.ts`, named after the file it writes.
- The pages are named after their URL, in the language of the page (`src/pages/legal-notice.astro`, `src/pages/fr/mentions-legales.astro`); dynamic routes use brackets (`src/pages/guides/[guide].astro`).
- Configuration files keep the names the tools look for: `astro.config.mjs`, `svelte.config.js`, `vitest.config.ts`, `src/content.config.ts`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `.stylelintrc.json`, `linkinator.config.json`, `.nvmrc`, `tsconfig.json`, `.vscode/extensions.json` (the VS Code extensions of Astro, Svelte, Vitest, Prettier, ESLint and Stylelint, proposed when the folder is opened).
- Component files stay in kebab-case (`src/components/site-header.astro`, `src/components/filter-forge.svelte`), although the Astro and Svelte documentations name them in PascalCase; they are imported under a PascalCase name (`import SiteHeader from ...`), as Astro and Svelte require.
- The unit tests are named after the module they test, with `.test.ts` (`src/lib/url.test.ts`), the suffix Vitest looks for.
