# Roadmap

The steps chosen for the site described in [specs.md](specs.md), following [process.md](process.md). Each step is delivered in its own pull request, which checks its box. What is noted and not chosen yet lives in [backlog.md](backlog.md).

## Size of the project

Chosen at the setup (2026-12-18), from the owner's brief: **a one-page tool with a large logic part**. One page does the job (questionnaire, live preview, download), but the value is in the generation of the filter, which must never break NeverSink's base. Hence:

- **Specifications**: written at the setup from the brief; the open questions of `specs.md` are settled in the step that needs them (the theme ones at step 4, the profile ones at step 6, the page ones at step 1).
- **Structure**: skipped for the V1 (one page and the legal notice); drawn in Excalidraw when the content pages come (backlog).
- **The logic first**, in the order of the brief: parser and tests → generator and theme → rules of the profile → interface; but the wireframes come before the rules of the profile (decided by the owner on 2026-12-18), since drawing the questionnaire may change its questions, which the rules translate into the filter, while the parser and the theme don't depend on the page. All in `src/lib/`, plain TypeScript, tested with Vitest, with **a first `.filter` loaded in the game as early as possible** (step 4d), since the game is the only real validation.
- **Then the interface**, through every tool: wireframes of the one page and its states, mock-up (3 or 4 styles in the mood of the themes of the filter), design system, build.
- **Launch** on `filtersmith.sylent.tools`, then the retrospectives and the polish of the template.

Sub-steps are sized for about 30 minutes of work and at most four commits each.

## Reference

Read only by the steps that need them:

- [Technical choices](docs/technical-choices.md): the stack, the commands and the main designs, with their reasons.
- [Branding](docs/branding.md): the brand assets, the visual identity and every design decision of the mock-up, with the tokens.
- [External services](docs/external-services.md): limits and terms of the services (GitHub Pages, NeverSink's repository), and the risks accepted by the owner.
- [Lessons](docs/lessons.md): what working on the project taught, kept for the retrospectives.
- [Roadmap archive](docs/roadmap-archive.md): the detail of the steps done, moved there once their pull request is merged.
- [Backlog](backlog.md): what is noted and not chosen yet, read when the next work is chosen.

## Models

Each step to come names the Claude model recommended for its session, so that the owner switches with `/model` before starting it; a new step or sub-step gets its model when it is written here. A judgment of what a quiet mistake would cost, not of the size of the step: Fable 5.2 for critical code (the rules of an external service the site must not break, what a form sends and to whom, the data a page states as true); Opus 5.5 for every other step (specifications, mock-up, pages, refactoring, launch, documentation).

Here, the critical code is the generation of the filter: a parser that loses a line, a theme that touches a condition, or a rule of the profile that hides a valuable drop breaks the player's game quietly. Steps 3, 4b, 4c and 6 run on Fable 5.2.

The subagents (`code-reviewer`, `dependency-reviewer`) name no model and run on the model of the session, but a code review, whose model follows what it reads: Opus 5.5 for a pull request of tests alone or of moves alone; Fable 5.2 for critical code; the model of the session otherwise. Claude Code gives `code-reviewer` its model when it launches it, and says it with the cost of the review; the notes of a review name at their top the model that wrote them. If a step proves harder than its model (a review that keeps finding medium recommendations, a design that doesn't settle), say so and propose to switch.

## Steps

### Cycle 1: the V1 online

- [x] **0. Project setup** (model: Opus 5.5): the template follow-up, Svelte 5 and Vitest, the README, `specs.md` from the brief, this roadmap, the technical choices, the repository settings (squash merging, ruleset on `main`, GitHub Pages and its preview variables). Pull request [#1](https://github.com/sylent-dev/filtersmith/pull/1).
- [x] **1. Specifications of the page** (model: Opus 5.5): English first, then the open questions of the page settled. Pull requests [#2](https://github.com/sylent-dev/filtersmith/pull/2) and [#3](https://github.com/sylent-dev/filtersmith/pull/3).
- [x] **2. NeverSink base** (model: Opus 5.5): NeverSink's 7 filters and their `LICENSE` downloaded into `src/lib/base/` by `npm run update:neversink`. Pull request [#4](https://github.com/sylent-dev/filtersmith/pull/4).
- [x] **3. Parser** (model: Fable 5.2): the base parsed into blocks and written back byte for byte, its markers, style actions and names read into typed values. Pull requests [#5](https://github.com/sylent-dev/filtersmith/pull/5) and [#6](https://github.com/sylent-dev/filtersmith/pull/6).
- [ ] **4. Themes and generator** (model: Opus 5.5 for 4a and 4d, Fable 5.2 for 4b and 4c; specifications, build, test in the game; 4 pull requests expected):
  - [x] **4a. Theme decisions**: on the page of the themes `docs/mockups/theme.html`, three themes kept among thirteen (dark fantasy by default, ink and vellum, grimoire), chosen by the player at question 10; open questions 2, 3 and 4 settled (the contrasted font scale, the lasting beams for NeverSink's red only, 12 rows and every style of the base mapped to one); every colour written on every block, the rarity of the gear kept in muted tones ([The themes](specs.md#the-themes)).
  - [ ] **4b. Themes**: `src/lib/themes/`: the mapping of the styles to the rows, the font scale and the beams, shared by the three themes, and one file of colours per theme (`dark-fantasy.ts`, `ink-and-vellum.ts`, `grimoire.ts`), read by the generator and the preview; the function that applies a theme to the parsed blocks, as [What the theme writes](specs.md#what-the-theme-writes) says; the test that every style of the `Show` blocks of the 7 files has a row; the test that a theme changes only the style actions (conditions, `Continue`, `Show`/`Hide` and the order identical before and after), for each theme on the 7 severities. The rule lines are built by one function that puts the indentation and the space before the value, and the test reads each themed tree back from its text: the same tree ([Parser](docs/technical-choices.md#parser)). The writers of the values (a size, a colour, a beam, an icon to its text) move from `base.test.ts` to `src/lib/`, so that the test of the base runs the code delivered; the default alpha of the game (255, 240 for a background) becomes a value if the preview needs it.
  - [ ] **4c. Generator and first file**: `src/lib/generate.ts` (base + theme → text, with the header: Filtersmith and its version, NeverSink's version, credit and MIT license, the disclaimer, date), and a local command that writes a themed `.filter` of each severity and each theme to `outputs/` (21 files), for the test in the game. The generator refuses to give a file that doesn't read back as its tree.
  - [ ] **4d. First test in the game** (the owner, with Claude Code): the files loaded in Path of Exile 2 on PC, following a guide written in `docs/tests/` (`hand-test-guides` skill): no loading error for the 7 severities, the drops of each theme readable in the town and in a map (the font scale checked there); each error fixed with the test that would have caught it; the findings in `specs.md` (theme) and the backlog.
- [ ] **5. Wireframes** (model: Opus 5.5; wireframes; 1 pull request expected): the home page in Excalidraw, phone first, then desktop, with its states (questionnaire empty, filled, severity changed by hand, theme chosen, download done, script failed), the place of the Ko-fi link and of the line supporting NeverSink next to it, and the legal notice; the questions of the questionnaire and their answers settled on the drawing, before step 6 codes their rules.
- [ ] **6. Rules of the profile** (model: Fable 5.2; specifications, build, test in the game; 3 pull requests expected):
  - [ ] **6a. Profile and severity**: open questions 5 to 8 settled with the owner; `src/lib/profile/`: the `Profile` type (serialisable to JSON), its defaults, and the suggested severity from the level and the progression, with their tests.
  - [ ] **6b. Rules of the build**: open question 9 settled; `src/lib/rules/`: the blocks added at the top of the file (the weapons and the defence of the build highlighted, the other weapons and armours hidden without hiding what has value), the validation of every `Class`/`BaseType` against the exact names of the base (open question 18; `listNames`, which leaves out the texts the base writes only without `==`, such as `Map Fragments` and `Uncut Skill Gem`: [Parser](docs/technical-choices.md#parser)), with their tests, the tree of the added blocks read back from its text included.
  - [ ] **6c. Other rules and snapshots**: the Scrolls of Wisdom, the bases to craft, trade or SSF; the summary of the profile in the header; snapshots of the file generated for a few typical profiles; a second test in the game with two profiles, following the guide of 4d.
- [ ] **7. Mock-up** (model: Opus 5.5; mock-up; 2 pull requests expected): 3 or 4 styles of the site in the mood of the themes of the filter, from sober to spectacular, with the real questions and a preview drawn from the themes of step 4b; then the chosen style on every state of the page, checked on the owner's phone; decisions in `docs/branding.md`, the logo and the icon included.
- [ ] **8. Design system** (model: Opus 5.5; design system; 1 pull request expected): the tokens in `docs/branding.md`, the mock-up rewritten to use only them, an entry in `design-journal.md`.
- [ ] **9. Skeleton and deployment** (model: Opus 5.5; build; 1 pull request expected): the tokens and fonts of the mock-up in `src/styles/`, the brand assets (`npm run brand:images`), the header and footer (with the credit to NeverSink and the statement that the tool is not official), the `github.io` preview checked after the merge.
- [ ] **10. The island** (model: Opus 5.5; build; 3 pull requests expected): the placeholder `src/components/filter-forge.svelte` replaced, the logic always called from `src/lib/`:
  - [ ] **10a. Questionnaire**: the 10 questions (the theme near the end), the suggested severity and its change by hand, the `Profile` kept as decided in question 16; keyboard and labels.
  - [ ] **10b. Live preview**: the example drops drawn with the theme chosen and the profile, updated at each answer, with the note that the preview is indicative.
  - [ ] **10c. Download and install text**: only the base file of the chosen severity loaded, the `.filter` generated and downloaded in the browser, the install instructions and the reminder to generate the file again after a patch; the legal notice written (article 1-1, I, with the domiciliation address) and the Ko-fi link and the line supporting NeverSink shown with it, not before; the acceptance criteria of the page gone through on the preview.
- [ ] **11. Quality review** (model: Opus 5.5, Fable 5.2 for `src/lib/`): before the launch, the whole site reviewed area by area (process.md, Launch): `code-reviewer` in its area mode, one pass per area at once (the logic of `src/lib/` and its tests, the island and the components, the pages and the styles, the scripts and the build), each told what the others read and given the results of `npm run check` run once before them, against SOLID, DRY and KISS. Its findings split into pull requests: the fixes of behavior, what needs a mock-up, the moves last.
- [ ] **12. Launch, first release** (model: Opus 5.5; launch; 1 pull request expected): the generated filter tested again in the game for the 7 severities, the 3 themes and the typical profiles (guide of 4d); the site checked on the preview (Lighthouse scores, keyboard pass, the download end to end on a computer); the DNS `CNAME` of `filtersmith.sylent.tools` set by the owner, the custom domain and HTTPS; version 1.0.0.
- [ ] **13. First retrospective** (model: Opus 5.5): right after the launch, while the lessons are fresh: the success criteria checked, the lessons of `docs/lessons.md` sorted one by one with the owner (process.md, Retrospective), into this project, the templates, or dropped; the backlog sorted, the memory moved to the files.

### After the launch

- [ ] **Polish** (model: Opus 5.5): the last touches, picked with the owner from `backlog.md`; the first update of NeverSink's base after a patch, with the test in the game.
- [ ] **Second retrospective** (model: Opus 5.5): right after the polish, the same sorting on the lessons written since the first one, with the players' feedback and the success criteria that needed time as well.

### Cycle 2: the French version

- [ ] **14. French version** (model: Opus 5.5; specifications, build; pull requests sized when the step starts): the interface translated into French under `/fr/`, with translated paths, Astro's i18n routing and the `hreflang` links, a link to the other language on each page (docs/technical-choices.md, Languages); the French texts addressing the player with « tu », in French typography; the language of the page (`lang`, `og:locale`) read from one place for both languages, instead of `lang="en-GB"` written in `base-layout.astro` and `3xx.astro`.

The steps may be split into sub-steps when a pull request grows too large. When no step is left, Claude Code proposes the next items of the backlog to the owner.
