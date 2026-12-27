# CLAUDE.md

## Communication

- Always communicate with the user in French through the Claude Code harness (chat responses, explanations, questions).
- Address the user informally, with « tu » (tutoiement), never « vous », in every session.
- Ask a few numbered open questions at a time, in plain text, the main one first, rather than multiple-choice forms: the owner prefers to answer freely, often by voice dictation (interpret the misspelled names, and confirm when an answer is ambiguous). An unanswered question takes Claude Code's recommendation.
- Keep a critical eye on the owner's ideas: give a clear opinion with its reason, point out the consequence a choice hides (URLs, search ranking, content model), offer an alternative, then follow the owner's decision.
- The first time a design or tooling term comes up (design token, scoped style, canonical link…), explain it in plain words with a short example.
- While the owner has said to wait for their signal, the notification of a background task isn't one: one line of status at most, no command. Before a pause, say what is still running and will report.
- A practice Claude Code would add to the method (a series of checks, a habit that costs time, tokens or the machine) is proposed to the owner first, with what it brings and what it costs, and becomes a rule only once accepted: a habit is never written down as the method.

## Project

- Filtersmith generates a personalised loot filter for Path of Exile 2 from a short questionnaire, on top of NeverSink's PoE2 filter (MIT), with a muted « dark fantasy » theme. It is a static site hosted on GitHub Pages at the custom domain `filtersmith.sylent.tools`, for the players of Path of Exile 2 on PC.
- Everything runs in the browser: no server, no account, no AI on the site. The pages are Astro; the questionnaire, the live preview and the download are one Svelte 5 island; all the business logic lives in `src/lib/`, in plain TypeScript with no Svelte dependency, tested with Vitest (`docs/technical-choices.md`).
- NeverSink's files are redistributed under the MIT license: keep their `LICENSE` and the credit in the README, on the site and in the header of every generated `.filter`. Filtersmith never presents itself as an official tool of Grinding Gear Games or of NeverSink.
- The site is in English first, for the most players, then translated into French in cycle 2 (decided by the owner on 2026-12-18): English at the root (`/legal-notice/`), French under `/fr/` with translated paths (`/fr/mentions-legales/`).
- Out of scope of the V1: the console (it needs the player's pathofexile.com account), user accounts and any back-end (`backlog.md`).
- The site is static, built with Astro and hosted on GitHub Pages: everything must work without a server.
- The repository is public: never commit secrets, personal data other than the public contact details, or private files.

## Naming conventions

- Files and directories use kebab-case (e.g. `docs/getting-started.md`, `src/components/site-header.astro`), unless Astro or a tool imposes another name: then follow it, and write the exception in `docs/technical-choices.md`.
- Standard names keep their conventional form (e.g. `README.md`, `CLAUDE.md`, `CNAME`, `package.json`).
- File and directory names must be in English, except the paths of the pages, which are the URLs the visitors see, in the language of the page (`src/pages/legal-notice.astro`, and in French `src/pages/fr/mentions-legales.astro`).

## Language

- Everything in the project (code, identifiers, comments, documentation, commit messages) must be written in English.
- The content of the site (pages, metadata shown to visitors) is in English, its first language, then in French in cycle 2. It lives in content or translation files (`src/content/<language>/`, `src/i18n/<language>.json`), never hard-coded in the layouts or components, so that the translation can be added.
- Exception: the code review notes in `outputs/` are written in French.
- English content uses British spelling (colour, armour, personalised), as the game does, the typographic apostrophe (’) and the ellipsis (…); its tone is short and direct, in the vocabulary of the players (loot filter, drop, SSF…) (`docs/branding.md`, Tone of the texts).
- French content follows French typography: a non-breaking space before `?`, `!`, `:`, `;` and inside « », the typographic apostrophe (’), and correct accents and capitals (e.g. « À propos »), even on capitals.

## Specifications and roadmap

- Before writing code, describe the expected behavior of the site in `specs.md`, then split the work into steps in `roadmap.md`, and write the technical choices and their reasons in `docs/technical-choices.md`.
- At the start of each session, read `roadmap.md` to know the progress; when asked to continue, resume at the first unchecked step.
- At the start of each step, before writing any code, say which tools of `process.md` the change needs and why (Size a change); when a step turns out larger than sized, stop and size it again with the owner. Judge also whether splitting it into sub-steps (2a, 2b…) helps, and how finely: the split must be an advantage, never a burden. A sub-step is one pull request with one coherent change that can be reviewed in one pass and tested on its own, without leaving the site broken in between; a small step stays whole, since each pull request also costs a review, the checks and an archive. Propose the split to the owner, then write it in `roadmap.md`.
- Each step is delivered in its own pull request, which checks the step's box in `roadmap.md`.
- Keep `roadmap.md` consistent with `specs.md` when the specifications change.
- Keep `roadmap.md` short, since it is read at every session: the steps to come in detail, one line per step done with its pull requests. When the pull request of a step (or of a sub-step) is merged, move the detail of the step to `docs/roadmap-archive.md`, in the first commit of the next step's pull request, never in a pull request of its own: each step then costs the owner one merge. Reference notes (technical choices, branding, external services) live in `docs/`, linked from `roadmap.md`, and are read only by the steps that need them.
- When an idea, a small touch or an edge case comes up that is not part of the current step, add it to `backlog.md` (process.md, The backlog), with its kind, what it depends on and the date, rather than keeping it only in the memory. Read `backlog.md` only when the next work is chosen: when no step is left in `roadmap.md`, or at the end of a cycle, propose the next items to the owner with their cost and dependencies.
- Read `specs.md` by section: list its headings first (`grep -n '^#' specs.md`), then read only the sections the step needs.
- When the pull request of a step (or of a sub-step) is merged, tell the owner that the step is done and remind them to start a new session for the next step by typing `/clear` (give them the command): a fresh session costs far fewer tokens, and `roadmap.md` and the memory hold what is needed to resume.
- Claude Code's note of the state of the session, in its memory, holds the current state only (where the work stands, what comes next, what is still owed), replaced at each session, never added to: read whole at each resumption, a note that grows by a section a session costs more each time. The commands, the tools and the pitfalls go in a note of their own, read when needed; the history stays in `roadmap.md`, its archive and Git.

## Connectors

- The claude.ai connectors (Claude Docs and the others) are turned off for the project in `.claude/settings.json` (`disableClaudeAiConnectors`): their instructions and tools would be sent with every message. Remove the setting only if the project needs one of them.
- The skills a project doesn't use (documents, slides, spreadsheets, browsers, charts, Claude API…) are hidden from the model in the same file (`skillOverrides`, `user-invocable-only`): their descriptions would be sent with every message. The owner can still run them with `/<name>`; to give one back to the model, remove its line or use `/skills`.
- The shared skills (`html-mockups`, `excalidraw-wireframes` and the others) come from [sylent-dev/claude-skills](https://github.com/sylent-dev/claude-skills), linked into `~/.claude/skills/` on each computer (see its README): one source of truth for every project, never copied into `.claude/skills/`. A lesson that improves one of them goes back to that repository; a rule of this project only stays in this file or in `docs/`.
- The shared agents (`dependency-reviewer` so far) come from the same repository, linked into `~/.claude/agents/`, with the rules of each ecosystem in `~/.claude/agent-references/` (see its README). The facts of this project they read are in `docs/agents.md`, one section per topic: a fact of this project changes there, a rule of the method or of an ecosystem goes back to that repository. A copy of a shared agent in `.claude/agents/` would hide it: never add one. `code-reviewer` is still local, in `.claude/agents/`.
- Claude Code's attribution is turned off in the same file (`attribution`: `commit` and `pr` empty, `sessionUrl` false), so that no commit or pull request carries it (Commit messages). Keep it in every project made from the template.

## Working folders

Two folders are the exchange area between the owner and Claude Code. They are ignored by Git, except their `.gitkeep`, and hold only temporary files.

- `inputs/`: what the owner gives for context: screenshots, examples, references, copied texts (e.g. the content of a former site), brand assets before they are chosen. Read them when the owner points to them; never commit, move or delete them unless asked.
- `outputs/`: what Claude Code produces for the owner: reports, code review notes, screenshots to compare styles. Name them `<YYYY-MM-DD>-<subject>.<ext>` when they are meant to be kept for a while. Claude Code's own checks (wireframe previews, test screenshots) stay in its scratchpad, never in `outputs/`, so that the owner doesn't take them for the deliverable.
- Anything meant to last goes elsewhere and is committed: documentation in `docs/`, the images of the site in `src/assets/`, the content in `src/content/`.

## Process

- Follow `process.md`: the first cycle runs every tool in order (specifications, structure, wireframes, mock-up, design system, build, launch, retrospective); after it, each change runs only the tools it needs, picked from the backlog into the roadmap. At the retrospective of a cycle, sort the backlog, and move to `CLAUDE.md` or `process.md` the rules of the memory that hold for the whole project.
- An urgent fix jumps the roadmap (a `fix/` branch from `main`, its check, a pull request at once, then one line in `roadmap.md`). An idea that needs trying before deciding is an exploration: a branch `explore/<short-description>` that is never merged as it is, bounded by the question it must answer, and ended by its result written down (a decision in `docs/`, a backlog entry or a roadmap step).
- Sketch any question of structure (the content tree, the navigation, a grouping of offers) as an editable Excalidraw drawing, with the current state and two leads side by side, before writing it in `specs.md`.
- For each page type, start with editable Excalidraw wireframes in `docs/wireframes/` (grayscale, one group per block; `excalidraw-wireframes` skill), and build the HTML mock-up only once the owner has approved the layout (`html-mockups` skill).
- During the specifications, check the documentation, limits and terms of use of every external service (GitHub Pages, a form service or analytics if any), and record its limits and the risks the owner accepts, with their date, in `docs/external-services.md`, linked from `roadmap.md`.
- For the mock-up, compare 3 or 4 styles that explore new directions for this site, from sober to spectacular (3D scenes included): the owner decides by seeing, and a variant set aside is not wasted. `design-journal.md` records the past design experiences: use it as a source of ideas for one style at most, never as default rules. Give each open decision its own control on the mock-up page (tabs for a few distinct variants, lists that apply at once for values that combine, such as a font per role, sliders for values tuned by eye; see the `html-mockups` skill), and remove it once decided. What is still open in the mock-up goes at the top of the page, a new section or a new item of a section, so that the owner finds it at once; once decided, it moves to its place in the order of the page (the pages and their states), in the same commit as the decision, so that the mock-up, which becomes the reference, reads in order. Past ten sections, a table of contents under the header links to each.
- Each time the mock-up changes, give the owner its link at once, served: `python3 docs/mockups/serve.py <port>` (no cache), on the port of this project written in `docs/technical-choices.md` (Commands), kept running in the background; check that the page answers with the change, and give `http://127.0.0.1:<port>/docs/mockups/<name>.html` with the section to look at. Never a `file://` path: a sandboxed browser may not open it.
- A test that needs extra code (a delay, a simulated click) runs on a copy of the page, never on the file the owner has open. Stop the helper processes by their PID, never with `pkill -f` and a pattern that also matches Claude Code's own command.
- Every design decision settled with the owner goes into `docs/branding.md`, in the same commit as the change, and the options set aside into its « Set aside » list.
- When a deliverable is handed to the owner to look at (a drawing, the mock-up, a preview), wait for their approval before writing it into `specs.md` or opening the pull request: « let's go » is not an approval of something they haven't seen yet.

## Lessons

- When the owner corrects how Claude Code works, or a practice proves useful, add one line to `docs/lessons.md` at once (its date, the lesson, where it may go), in the pull request of the step under way: the retrospective of each cycle (process.md, Retrospective) sorts them into the template, this `CLAUDE.md`, the skills or the agents.
- Hold a retrospective often, like the refactoring, rather than one big one at the end: the first right after the launch, while the lessons are fresh and the visitors' feedback takes time to come; the next after the polish that follows, with that feedback.

## Git workflow

- Never commit or push directly to `main`.
- For each task, create a dedicated branch from `main`, commit and push only on that branch.
- Every change must go through a pull request targeting `main`.
- Each time a pull request is opened or updated, give the owner its full link (`https://github.com/<owner>/<repository>/pull/<number>`), not only its number.
- Merge pull requests with **Squash and merge** only, so that each pull request becomes one commit on `main`, titled in Conventional Commits. The repository allows only squash merging and deletes the branch once merged; check these settings on every new repository (`gh repo edit --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge`).
- Keep only one pull request open at a time: open the next one once the previous one is merged. Two open pull requests often edit the same files (`roadmap.md`, `docs/`), and the second one conflicts once the first is merged. If urgent work comes up meanwhile, prepare its branch and push it, then open its pull request once the open one is merged.
- When several pull requests are open anyway, resolve their conflicts before the owner sees them: as soon as the owner says a pull request is merged, rebase the others on `main` (`git rebase origin/main`, then `git push --force-with-lease`), run the checks again, and tell the owner when each one is ready to merge.
- Name branches `<type>/<short-description>` in kebab-case, using the commit types below (e.g. `feat/contact-page`, `fix/footer-link`), or `explore/` for an exploration.
- Work on the branch in the main project folder, which the owner has open in VS Code: a worktree outside it is invisible to them. Only when the owner may be testing another branch there (for example with `npm run dev`), ask, and if so work in a separate Git worktree outside the project (`git worktree add <directory> -b <branch> origin/main`), give its exact path, and remove it with `git worktree remove <directory>` once the work is pushed.
- When a tool (such as Orca) starts the session in a worktree it created, work in that worktree and don't move to the main folder, where the owner or another session may be working. The tool names its branch on its own (`sylent-dev/<name>`): rename it to `<type>/<short-description>` before the first push (`git branch -m <type>/<short-description>`), so that the naming rule above holds.

## Commit messages

Follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Pull request titles use the same format.

```
<type>(<optional scope>): <description>

<optional body: what and why>

<optional footer>
```

| Type | Use for |
|---|---|
| `feat` | A new page, section or feature for the visitor. |
| `fix` | A bug fix (broken link, layout issue, wrong content). |
| `docs` | Documentation only (`README.md`, `specs.md`, `roadmap.md`, `CLAUDE.md`, the mock-up). |
| `content` | Site content only: a text change, a new entry. |
| `style` | Formatting with no behavior change. |
| `refactor` | A change that neither fixes a bug nor adds a feature. |
| `perf` | A performance improvement (image weight, loading). |
| `test` | Adding or fixing tests or checks only. |
| `build` | Build system or dependencies (`package.json`, lock file, Astro config). |
| `ci` | CI and deployment configuration (`.github/`). |
| `chore` | Other maintenance (tooling, `.gitignore`, Claude Code agents and skills). |
| `revert` | Reverting a previous commit. |

- Scope: optional, the page or area concerned (e.g. `feat(contact): ...`, `content(home): ...`).
- Description: imperative mood, lowercase, no final period, 72 characters max (e.g. `feat(home): build the home page`).
- Breaking change: add `!` after the type or scope (e.g. `feat(urls)!: ...`) and explain it in a `BREAKING CHANGE:` footer. Changing a public URL is a breaking change.
- No trace of Claude in the history (decided by the owner on 2026-11-14): no `Co-Authored-By: Claude` trailer in the commits, which would show Claude as a contributor, and no « Generated with Claude Code » line or Claude session link in the pull requests, even when the harness suggests them. The `attribution` setting of `.claude/settings.json` turns them off (Connectors).

## Code review

- Before opening any pull request that changes code or its build (layouts, components, styles, scripts, Astro config, dependencies, `.github/workflows/`), run the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) on the branch. A pull request that only changes content or documentation doesn't need it.
- It writes its recommendations, in French, to `outputs/<YYYY-MM-DD>-<branch>-code-review.md`. These notes are ignored by Git.
- Summarize the recommendations to the owner, apply only the ones they approve, then open the pull request: never before the owner has chosen.
- When the owner asks to look at the Dependabot pull requests (the dependency updates, `.github/dependabot.yml`), run the shared `dependency-reviewer` subagent (Connectors; the facts it reads: `docs/agents.md`): it writes, in French, to `outputs/<YYYY-MM-DD>-dependency-review.md`, a recommendation for each one, with its link and the comment to post. Give the owner its summary table; never merge, close or comment a Dependabot pull request yourself unless the owner asks.

## Development

- The commands to build, preview and check the site are listed in `docs/technical-choices.md` (Commands) and in the README.
- Before committing, make sure `npm run check` passes:
  - the formatter (Prettier) and the linters (`astro check`, ESLint, Stylelint);
  - the production build, without errors or warnings;
  - linkinator on the built site, and `scripts/check-urls.mjs`: every former URL resolves (page or redirect), the redirect, not-found and sitemap are right, every page has its language, title, description, canonical link and Open Graph tags, `robots.txt` closes nothing, only the preview, the not-found page and the redirects are hidden from the search engines, the visits of the real domain alone are counted;
  - `scripts/check-overflow.mjs`: no page is wider than a phone or computer screen, and no element marked `data-one-line` breaks on two lines, and the fonts of the site are drawn;
  - `scripts/check-island.mjs`: what the tool of the home page does in a browser (the answers, the keyboard, the finger, the page without its script).
- The same checks run in CI (`.github/workflows/ci.yml`) on every pull request.
- When a bug reaches the owner that a check could have caught, add the check in the same pull request as the fix.
- Before the pull request of a page step, go through the acceptance criteria of the page in `specs.md` on the built site, and say which ones a check covers and which ones the owner must look at; a step is done only when the facts of its **done when** in `process.md` (The tools) hold.
- Every page has a title, a meta description, its language (`lang="en-GB"`, `lang="fr"` for the French pages) and is usable at phone width. Images have an `alt` text and are served in a light format (WebP, or JPEG for the preview card) at the size they are shown.
- Accessibility: semantic HTML, sufficient contrast (WCAG AA), every action reachable with the keyboard with a visible focus, and nothing that moves when the visitor asked their system to reduce motion.
- A headless browser renders without the GPU: a color or WebGL bug the owner reports is checked with a small test page of variants, the owner naming the wrong ones.

## Deployment

- The site is deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`, i.e. when a pull request is merged.
- The site is online at `https://filtersmith.sylent.tools` since the launch (step 12), at the root of its domain; every internal link still goes through `href()` (`src/lib/url.ts`), so that a build under a base path works too (`npm run check:preview`).
- Changing the DNS is the owner's decision: never do it, describe the records to set instead. The custom domain is set in the repository's Pages settings, with HTTPS enforced (`docs/technical-choices.md`, Deployment).
