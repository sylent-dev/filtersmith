# CLAUDE.md

## Communication

- Always communicate with the user in French through the Claude Code harness (chat responses, explanations, questions).
- Address the user informally, with « tu » (tutoiement), never « vous », in every session.
- Ask a few numbered open questions at a time, in plain text, the main one first, rather than multiple-choice forms: the owner prefers to answer freely, often by voice dictation (interpret the misspelled names, and confirm when an answer is ambiguous). A question ends on the recommendation, so that « yes » accepts it; an unanswered one takes it too.
- Keep a critical eye on the owner's ideas: give a clear opinion with its reason, point out the consequence a choice hides (URLs, search ranking, content model), offer an alternative, then follow the owner's decision.
- The first time a design or tooling term comes up (design token, scoped style, canonical link…), explain it in plain words with a short example.
- While the owner has said to wait for their signal, the notification of a background task isn't one: one line of status at most, no command. Before a pause, say what is still running and will report.
- A practice Claude Code would add to the method (a series of checks, a habit that costs time, tokens or the machine) is proposed to the owner first, with what it brings and what it costs, and becomes a rule only once accepted. The process is already heavy: a rule is added only when its gain is worth reading it every time.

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
- At the start of each session, run `git fetch` and look at the merged pull requests, then read `roadmap.md`; when asked to continue, resume at the first unchecked step.
- At the start of each step, before writing any code, say which tools of `process.md` the change needs and why (Size a change), and propose to split it into sub-steps (2a, 2b…) only when that helps: a sub-step is one pull request with one coherent change, reviewed in one pass and tested on its own, the site never broken in between. When a step turns out larger than sized, stop and size it again with the owner.
- Each step is delivered in its own pull request, which checks the step's box in `roadmap.md`, kept consistent with `specs.md`.
- Keep `roadmap.md` short, since it is read at every session: the steps to come in detail, one line per step done with its pull requests. The detail of a merged step moves to `docs/roadmap-archive.md` in the first commit of the next step's pull request, never in one of its own.
- An idea, a small touch or an edge case outside the current step goes to `backlog.md` at once (process.md, The backlog). Read `backlog.md` only when the next work is chosen: when no step is left, or at the end of a cycle.
- Read `specs.md` by section: list its headings first (`grep -n '^#' specs.md`), then read only the sections the step needs.
- A fact about the base, the game or the code is measured before it is written in the documentation or given to the owner to decide on, and said with its scope: what an item sees in the files, not which blocks differ. A fact found wrong is followed back to what relied on it.
- On the critical code (the generation of the filter), what the roadmap lists is built: leaving a part out is proposed first.
- A question already settled in another project of the owner is read there first, and its solution proposed with its reasons.
- A step that changes what a guide of `docs/tests/` describes, an update of the base included, corrects the guide in the same pull request.
- When the pull request of a step (or of a sub-step) is merged, tell the owner that the step is done and give them the command `/clear`: a fresh session costs far fewer tokens.
- Claude Code's note of the state of the session, in its memory, holds the current state only, replaced at each session, never added to. The commands, the tools and the pitfalls go in a note of their own.

## Connectors

- `.claude/settings.json` turns off the claude.ai connectors, the skills the project doesn't use and Claude Code's attribution (process.md, Start a project, 7): their instructions would be sent with every message.
- The shared skills and agents come from [claude-skills](https://github.com/sylent-dev/claude-skills), linked into `~/.claude/`: never add a copy to `.claude/`, which would hide them. What improves one of them goes back to that repository; a fact of this project goes in `docs/agents.md`.

## Working folders

Two folders are the exchange area between the owner and Claude Code. They are ignored by Git, except their `.gitkeep`, and hold only temporary files.

- `inputs/`: what the owner gives for context: screenshots, examples, references, copied texts (e.g. the content of a former site), brand assets before they are chosen. Read them when the owner points to them; never commit, move or delete them unless asked.
- `outputs/`: what Claude Code produces for the owner: reports, code review notes, screenshots to compare styles. Name them `<YYYY-MM-DD>-<subject>.<ext>` when they are meant to be kept for a while. Claude Code's own checks (wireframe previews, test screenshots) stay in its scratchpad, never in `outputs/`, so that the owner doesn't take them for the deliverable.
- Anything meant to last goes elsewhere and is committed: documentation in `docs/`, the images of the site in `src/assets/`, the content in `src/content/`.

## Process

- Follow `process.md`: the first cycle runs every tool in order; after it, each change runs only the tools it needs, picked from the backlog into the roadmap. An urgent fix jumps the roadmap; an idea that needs trying first is an exploration, never merged as it is (process.md, Urgent fixes, Explorations).
- Each drawing has its skill: a question of structure `excalidraw-structures`, before `specs.md`; a new page type `excalidraw-wireframes`, then `html-mockups` once the owner has approved the layout; a visual choice `mockup-decisions`.
- The limits and terms of every external service, and the risks the owner accepts, with their date, go in `docs/external-services.md`.
- Each time the mock-up changes, give the owner its link at once, served and checked: `python3 docs/mockups/serve.py <port>`, on the port written in `docs/technical-choices.md` (Commands), kept running in the background, with the section to look at. Never a `file://` path: a sandboxed browser may not open it.
- Stop the helper processes by their PID, never with `pkill -f` and a pattern that also matches Claude Code's own command.
- Every design decision settled with the owner goes into `docs/branding.md`, in the same commit as the change, and the options set aside into its « Set aside » list; they leave the mock-up, unless the owner asks to keep them.
- When a deliverable is handed to the owner to look at (a drawing, the mock-up, a preview), wait for their approval before writing it into `specs.md` or opening the pull request: « let's go » is not an approval of something they haven't seen yet. A test by hand (the game, a device) doesn't hold the roadmap: it is a line of its own, marked as not blocking.

## Lessons

- When the owner corrects how Claude Code works, or a practice proves useful, add one line to `docs/lessons.md` at once (its date, the lesson, where it may go), in the pull request of the step under way. The retrospectives sort them (process.md, Retrospective): often, the first right after the launch, the next after the polish that follows.

## Git workflow

- Never commit or push directly to `main`: every change goes through a branch from `main` and a pull request targeting it.
- Name branches `<type>/<short-description>` in kebab-case, using the commit types below (e.g. `feat/contact-page`, `fix/footer-link`), or `explore/` for an exploration.
- Merge pull requests with **Squash and merge** only, so that each pull request becomes one commit on `main`, titled in Conventional Commits.
- Keep only one pull request open at a time: two often edit the same files (`roadmap.md`, `docs/`). Urgent work that comes up meanwhile is prepared on its branch and pushed, its pull request opened once the other is merged. When several are open anyway, rebase the others on `main` as soon as one is merged, run the checks again, and tell the owner when each is ready.
- Work on the branch in the main project folder, which the owner has open in VS Code. Only when the owner may be testing another branch there, ask, and if so use a Git worktree outside the project, give its exact path, and remove it once the work is pushed.
- When a tool (such as Orca) starts the session in a worktree it created, work there, and rename its branch to `<type>/<short-description>` before the first push.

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

- Before opening any pull request that changes code or its build (layouts, components, styles, scripts, Astro config, dependencies, `.github/workflows/`), run the shared `code-reviewer` subagent on the branch; it reads the facts of the project in `docs/agents.md`. A pull request that only changes content or documentation doesn't need it.
- It writes its recommendations, in French, to `outputs/<YYYY-MM-DD>-<branch>-code-review.md`. These notes are ignored by Git.
- No mutation (the code, or the data it reads, made wrong to see whether a test catches it) without the owner's go, whatever its name: a broken version, a fix taken out, a damaged copy of the base. Ask in a question of its own, with how many, about how long and what they would settle; it holds for Claude Code and its subagents (owner, 2026-12-30). On the critical code (the generation of the filter), propose them before the review; one counts as caught only by the check that targets it.
- Summarize the recommendations to the owner, apply only the ones they approve, then open the pull request: never before the owner has chosen.
- When the owner asks to look at the Dependabot pull requests, run the shared `dependency-reviewer` subagent and give the owner its summary table; never merge, close or comment a Dependabot pull request yourself unless the owner asks.

## Development

- The commands to build, preview and check the site are listed in `docs/technical-choices.md` (Commands) and in the README.
- Before committing, make sure `npm run check` passes: what each part checks is in `docs/technical-choices.md` (Commands, and a section per check).
- The same checks run in CI (`.github/workflows/ci.yml`) on every pull request.
- When a bug reaches the owner that a check could have caught, add the check in the same pull request as the fix.
- Before the pull request of a page step, go through the acceptance criteria of the page in `specs.md` on the built site, and say which ones a check covers and which ones the owner must look at; a step is done only when the facts of its **done when** in `process.md` (The tools) hold.
- Every page has a title, a meta description, its language (`lang="en-GB"`, `lang="fr"` for the French pages) and is usable at phone width. Images have an `alt` text and are served in a light format (WebP, or JPEG for the preview card) at the size they are shown.
- Accessibility: semantic HTML, sufficient contrast (WCAG AA), every action reachable with the keyboard with a visible focus, and nothing that moves when the visitor asked their system to reduce motion.
- A check that fails once is run again alone, several times, before it is called unstable: it may be a fault of the code.

## Deployment

- The site is deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`, i.e. when a pull request is merged.
- The site is online at `https://filtersmith.sylent.tools` since the launch (step 12), at the root of its domain; every internal link still goes through `href()` (`src/lib/url.ts`), so that a build under a base path works too (`npm run check:preview`).
- Changing the DNS is the owner's decision: never do it, describe the records to set instead. The custom domain is set in the repository's Pages settings, with HTTPS enforced (`docs/technical-choices.md`, Deployment).
