# Roadmap

The steps chosen for the site described in [specs.md](specs.md), following [process.md](process.md). Each step is delivered in its own pull request, which checks its box. What is noted and not chosen yet lives in [backlog.md](backlog.md).

## Size of the project

Chosen at the setup (2026-12-18), from the owner's brief: **a one-page tool with a large logic part**. One page does the job (questionnaire, live preview, download), but the value is in the generation of the filter, which must never break NeverSink's base. Hence:

- **Specifications**: written at the setup from the brief; the open questions of `specs.md` are settled in the step that needs them (the theme ones at step 4, the profile ones at step 6, the page ones at step 1).
- **Structure**: skipped for the V1 (one page and the legal notice); drawn in Excalidraw when the content pages come (backlog).
- **The logic first**, in the order of the brief: parser and tests → generator and theme → rules of the profile → interface; but the wireframes come before the rules of the profile (decided by the owner on 2026-12-18), since drawing the questionnaire may change its questions, which the rules translate into the filter, while the parser and the theme don't depend on the page. All in `src/lib/`, plain TypeScript, tested with Vitest, with **a first `.filter` loaded in the game as early as possible** (step 4e), since the game is the only real validation.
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
- [ ] **4. Themes and generator** (model: Opus 5.5 for 4a, 4d and 4e, Fable 5.2 for 4b and 4c; specifications, build, test in the game; 4 pull requests expected):
  - [x] **4a. Theme decisions**: three themes kept among thirteen, the font scale, the beams and the rows settled on the page of the themes. Pull request [#7](https://github.com/sylent-dev/filtersmith/pull/7).
  - [x] **4b. Themes**: the three themes in `src/lib/themes/` and `applyTheme`, which writes one on a parsed filter and changes only the style actions; the rule lines built in one place. Pull request [#8](https://github.com/sylent-dev/filtersmith/pull/8).
  - [x] **4c. Generator and first file**: `generateFilter` (base + theme → text) with its header, which holds the whole of NeverSink's MIT licence, and `npm run generate:filters`, which writes the 21 themed files of the test in the game; no file is given that doesn't read back as its tree. Pull request [#9](https://github.com/sylent-dev/filtersmith/pull/9).
  - [x] **4d. Guide of the test in the game**: [docs/tests/filter-in-game.md](docs/tests/filter-in-game.md), 9 tests. Pull request [#10](https://github.com/sylent-dev/filtersmith/pull/10).
  - [ ] **4e. First test in the game** (the owner, when they play, then Claude Code with the results): **it doesn't block the steps that follow** (decided by the owner on 2026-12-19): when asked to continue, resume at the next unchecked step, and remind the owner of this test at the start of step 6, whose rules are added to the files it checks. The guide of 4d run in Path of Exile 2 on PC: no loading error for the 7 severities, the drops of each theme readable in a map (the font scale checked there, and what step 4b left to the eye: a white or blue item of level 82 after its decorators, the see-through labels on the light backgrounds of grimoire, the minimised items, and an item hidden by Uber Plus Strict with the highlight key held: with NeverSink's colours or not); each error fixed with the test that would have caught it; the findings in `specs.md` (theme, install text) and the backlog. The test of the item of level 82 waits for the owner's character to reach the maps that drop one.
- [x] **5. Wireframes** (model: Opus 5.5): the home page (layout A, its states) and the legal notice in [docs/wireframes/home.excalidraw](docs/wireframes/home.excalidraw); the questions, their answers and the install text in `specs.md`. Pull request [#11](https://github.com/sylent-dev/filtersmith/pull/11).
- [ ] **6. Rules of the profile** (model: Fable 5.2; specifications, build, test in the game; 3 pull requests expected):
  - [ ] **6a. Profile and severity**: open questions 5 to 8 and 20 (the pack of filters) settled with the owner; `src/lib/profile/`: the `Profile` type (serialisable to JSON), its defaults, and the suggested severity from the level and the progression, with their tests.
  - [ ] **6b. Rules of the build**: open question 9 settled; the weapons and the defence each class fills in (question 2), confirmed by the owner; `src/lib/rules/`: the blocks added at the top of the file (the weapons and the defence of the build highlighted, the other weapons and armours hidden without hiding what has value), the validation of every `Class`/`BaseType` against the exact names of the base (open question 18; `listNames`, which leaves out the texts the base writes only without `==`, such as `Map Fragments` and `Uncut Skill Gem`: [Parser](docs/technical-choices.md#parser)), with their tests, the tree of the added blocks read back from its text included.
  - [ ] **6c. Other rules and snapshots**: the Scrolls of Wisdom, the bases to craft, trade or SSF; the summary of the profile in the header, whose sentence « What the filter shows and hides is NeverSink's work » changes with the first rule that hides an item; snapshots of the file generated for a few typical profiles; a second test in the game with two profiles, following the guide of 4d.
- [ ] **7. Mock-up** (model: Opus 5.5; mock-up; 2 pull requests expected): 3 or 4 styles of the site in the mood of the themes of the filter, from sober to spectacular, with the real questions and a preview drawn from the themes of step 4b, and the images of the tiles of the questionnaire (the classes, the six stages of question 1, the weapons): the art of the game, once the terms of Grinding Gear Games are checked and written in `docs/external-services.md`, or icons drawn for the site, within the budget of the page; then the chosen style on every state of the page, checked on the owner's phone; decisions in `docs/branding.md`, the logo and the icon included.
- [ ] **8. Design system** (model: Opus 5.5; design system; 1 pull request expected): the tokens in `docs/branding.md`, the mock-up rewritten to use only them, an entry in `design-journal.md`.
- [ ] **9. Skeleton and deployment** (model: Opus 5.5; build; 1 pull request expected): the tokens and fonts of the mock-up in `src/styles/`, the brand assets (`npm run brand:images`), the header and footer (with the credit to NeverSink and the statement that the tool is not official, the same sentence as `DISCLAIMER` of `src/lib/header.ts`, compared by a test), the `github.io` preview checked after the merge.
- [ ] **10. The island** (model: Opus 5.5; build; 4 pull requests expected): the placeholder `src/components/filter-forge.svelte` replaced, the logic always called from `src/lib/`:
  - [ ] **10a. Questionnaire**: the 9 questions (the theme at the end), the suggested severity and its change by hand, the `Profile` kept as decided in question 16; keyboard and labels.
  - [ ] **10b. Live preview**: the example drops drawn with the theme chosen and the profile, updated at each answer, with the note that the preview is indicative.
  - [ ] **10c. Download and install text**: only the base file of the chosen severity loaded, the `.filter` generated and downloaded in the browser (the script of the island checked for what it holds of `package.json`: its three values of the header, not the file), the install instructions and the reminder to generate the file again after a patch; the legal notice written (article 1-1, I, with the domiciliation address) and the Ko-fi link and the line supporting NeverSink shown with it, not before; the acceptance criteria of the page gone through on the preview.
  - [ ] **10d. The pack of filters** (decided by the owner on 2026-12-19): one filter for each stage of the progression, each with the loot level suggested for it, named in order for the game's list, downloaded in one archive as settled at step 6a ([specs.md](specs.md#the-pack-of-filters)), written in the browser (how, and whether it is compressed, decided there), with the link that gives one filter alone; the download block and the install text of the specifications built; the pack loaded in the game following the guide of 4d, where the list of the game is checked too: how it sorts and shows the six names.
- [ ] **11. Quality review** (model: Opus 5.5, Fable 5.2 for `src/lib/`): before the launch, the whole site reviewed area by area (process.md, Launch): `code-reviewer` in its area mode, one pass per area at once (the logic of `src/lib/` and its tests, the island and the components, the pages and the styles, the scripts and the build), each told what the others read and given the results of `npm run check` run once before them, against SOLID, DRY and KISS. Its findings split into pull requests: the fixes of behavior, what needs a mock-up, the moves last.
- [ ] **12. Launch, first release** (model: Opus 5.5; launch; 1 pull request expected): the generated filter tested again in the game for the 7 severities, the 3 themes, the typical profiles and the pack (guide of 4d); the site checked on the preview (Lighthouse scores, keyboard pass, the download end to end on a computer); the DNS `CNAME` of `filtersmith.sylent.tools` set by the owner, the custom domain and HTTPS; version 1.0.0.
- [ ] **13. First retrospective** (model: Opus 5.5): right after the launch, while the lessons are fresh: the success criteria checked, the lessons of `docs/lessons.md` sorted one by one with the owner (process.md, Retrospective), into this project, the templates, or dropped; the backlog sorted, the memory moved to the files.

### After the launch

- [ ] **Polish** (model: Opus 5.5): the last touches, picked with the owner from `backlog.md`; the first update of NeverSink's base after a patch, with the test in the game.
- [ ] **Second retrospective** (model: Opus 5.5): right after the polish, the same sorting on the lessons written since the first one, with the players' feedback and the success criteria that needed time as well.

### Cycle 2: the French version

- [ ] **14. French version** (model: Opus 5.5; specifications, build; pull requests sized when the step starts): the interface translated into French under `/fr/`, with translated paths, Astro's i18n routing and the `hreflang` links, a link to the other language on each page (docs/technical-choices.md, Languages); the French texts addressing the player with « tu », in French typography; the language of the page (`lang`, `og:locale`) read from one place for both languages, instead of `lang="en-GB"` written in `base-layout.astro` and `3xx.astro`.

The steps may be split into sub-steps when a pull request grows too large. When no step is left, Claude Code proposes the next items of the backlog to the owner.
