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

Each step to come names the Claude model recommended for its session, so that the owner switches with `/model` before starting it; a new step or sub-step gets its model when it is written here. A judgment of what a quiet mistake would cost, not of the size of the step: Fable 5.2 for critical code (the rules of an external service the site must not break, what a form sends and to whom, the data a page states as true); Opus 5.6 for every other step (specifications, mock-up, pages, refactoring, launch, documentation).

Since 2026-12-23, Opus 5.6 replaces Opus 5.5, and Fable 5.2 has quota again (the owner, on 2026-12-23). From 2026-12-22 until then, every step ran on Opus 5.5, the critical ones included: step 6e reviews on Fable 5.2 what was written meanwhile.

Here, the critical code is the generation of the filter: a parser that loses a line, a theme that touches a condition, or a rule of the profile that hides a valuable drop breaks the player's game quietly. Steps 3, 4b, 4c and 6 run on Fable 5.2. Steps 10b to 10d are written on Opus 5.6 and their code review runs on Fable 5.2: the preview tells the player what is hidden, and the download gives the files.

The subagents (`code-reviewer`, `dependency-reviewer`) name no model and run on the model of the session, but a code review, whose model follows what it reads: Opus 5.6 for a pull request of tests alone or of moves alone; Fable 5.2 for critical code; the model of the session otherwise. Claude Code gives `code-reviewer` its model when it launches it, and says it with the cost of the review; the notes of a review name at their top the model that wrote them. If a step proves harder than its model (a review that keeps finding medium recommendations, a design that doesn't settle), say so and propose to switch.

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
- [ ] **6. Rules of the profile** (model: Fable 5.2; specifications, build, test in the game; 4 pull requests expected, then 5 with the split of 6b, then 7 with the split of 6c, then 8 with the review of 6e, then 10 with the split of 6d, then 11 with the split of 6d-3):
  - [x] **6a. Profile and severity**: open questions 5 to 8 and 20 (the pack of filters) settled with the owner; `src/lib/profile/`: the `Profile` type (serialisable to JSON), its defaults, and the loot level suggested for each stage of the progression, with their tests. Pull request [#12](https://github.com/sylent-dev/filtersmith/pull/12).
  - [ ] **6b. Rules of the build** (2 pull requests, split with the owner on 2026-12-20: the rule that hides gets a review of its own); what the rules do: [specs.md, The rules of the build](specs.md#the-rules-of-the-build):
    - [x] **6b-1. The rares of the build highlighted**: the ten classes with what each fills in, `src/lib/rules/` (the gear in the words of the filter, the names checked against the base, the copies of NeverSink's blocks of the ordinary rares narrowed to the build), the generator given the profile. Pull request [#13](https://github.com/sylent-dev/filtersmith/pull/13).
    - [x] **6b-2. The gear the build doesn't use, hidden**: `src/lib/rules/hide.ts` (the blocks that hide, in front of the ordinary gear NeverSink has in three places; never an item with a socket or some quality, an always-shown item, a rare in the campaign or of an unidentified tier of 2 or more, anything in act 1), the evaluator of what an item sees in the tests, the local command given a build, the header of a file with rules. Pull request [#14](https://github.com/sylent-dev/filtersmith/pull/14).
  - [ ] **6c. Other rules and snapshots** (3 pull requests, split with the owner on 2026-12-21: the rule of the scrolls changes the file of the suggested answers and gets a review of its own, and the snapshots come once the file is settled; then the test in the game, which doesn't block):
    - [x] **6c-1. Scrolls of Wisdom and the answers in the header** (model: Fable 5.2). Pull request [#15](https://github.com/sylent-dev/filtersmith/pull/15).
    - [x] **6c-2. Trade or SSF, and craft** (model: Fable 5.2, written on Opus 5.5). Pull request [#16](https://github.com/sylent-dev/filtersmith/pull/16).
    - [x] **6c-3. Facts of the base, snapshots and the guide of the second test** (model: Opus 5.5). Pull request [#17](https://github.com/sylent-dev/filtersmith/pull/17).
    - [ ] **6c-4. Second test in the game** (the owner, when they play, then Claude Code with the results; **it doesn't block the steps that follow**, as 4e): [docs/tests/filter-rules-in-game.md](docs/tests/filter-rules-in-game.md), 11 tests on two profiles: a bow build in trade that doesn't craft (the two lines the game hasn't read in NeverSink's files, `AlwaysShow False` and `Sockets 0`, loaded first; the gear the build leaves and the craft bases hidden, shown with a socket or some quality and with the highlight key; the size of a discreet scroll, 26, tuned there), then every weapon and every family in SSF with the scrolls hidden (the largest file, 571 KB, which only the game validates; the shards and the small rares of the build on Semi-Strict; a see-through label of grimoire on a light and a dark ground; a hidden scroll with the highlight key). Each error fixed with the test that would have caught it; the findings in `specs.md` and the backlog.
  - [x] **6d. Your items, an item pasted by the player** (3 pull requests, split with the owner on 2026-12-22: the specifications and the wireframe, then the table of the names, then the reading and the rule, which get a review of their own; 4 since the split of 6d-3); what it does: [specs.md, Your items](specs.md#your-items):
    - [x] **6d-1. Specifications and wireframe** (model: Opus 5.5). Pull request [#18](https://github.com/sylent-dev/filtersmith/pull/18).
    - [x] **6d-2. The table of the bases** (model: Opus 5.5). Pull request [#19](https://github.com/sylent-dev/filtersmith/pull/19).
    - [x] **6d-3. The text read and the rule** (2 pull requests, split with the owner on 2026-12-22: the reading of the text, then the rule, which writes the files, each with its review):
      - [x] **6d-3a. The copied text read** (model: Fable 5.2, written on Opus 5.5). Pull request [#20](https://github.com/sylent-dev/filtersmith/pull/20).
      - [x] **6d-3b. The rule** (model: Fable 5.2, written on Opus 5.5). Pull request [#21](https://github.com/sylent-dev/filtersmith/pull/21).
  - [x] **6e. Review on Fable 5.2 of what Opus 5.5 wrote** (model: Fable 5.2). Pull request [#29](https://github.com/sylent-dev/filtersmith/pull/29).
- [x] **7. Mock-up** (model: Opus 5.5): the home page in the look of exile-market.sylent.tools with a cream accent, every state of it, the legal notice, the icon and the preview card, on [docs/mockups/home.html](docs/mockups/home.html). Pull requests [#22](https://github.com/sylent-dev/filtersmith/pull/22), [#23](https://github.com/sylent-dev/filtersmith/pull/23) and [#24](https://github.com/sylent-dev/filtersmith/pull/24).
- [x] **8. Design system** (model: Opus 5.5): the tokens in `docs/branding.md` and in the mock-up, rewritten to use only them. Pull request [#25](https://github.com/sylent-dev/filtersmith/pull/25).
- [x] **9. Skeleton and deployment** (model: Opus 5.5): the frame of every page in the look of the site, the not-found page, then the top of the home page and the honeycomb. Pull requests [#26](https://github.com/sylent-dev/filtersmith/pull/26) and [#27](https://github.com/sylent-dev/filtersmith/pull/27).
- [ ] **10. The island** (model: Opus 5.6; build; 5 pull requests expected, then 6 with the split of 10a, then 8 with the split of 10c, then 9 with the split of 10e): the placeholder `src/components/filter-forge.svelte` replaced, the logic always called from `src/lib/`:
  - [x] **10a. Questionnaire** (2 pull requests, split with the owner on 2026-12-23: the script of the titles gets a review of its own):
    - [x] **10a-1. The questions** (model: Opus 5.5). Pull request [#28](https://github.com/sylent-dev/filtersmith/pull/28).
    - [x] **10a-2. The titles of the groups**. Pull request [#30](https://github.com/sylent-dev/filtersmith/pull/30).
  - [x] **10b. Live preview**. Pull request [#31](https://github.com/sylent-dev/filtersmith/pull/31).
  - [x] **10c. Download, install text, legal notice** (3 pull requests, split with the owner on 2026-12-24: the download gives the files and gets a review of its own; the notice speaks of the counter, and the Ko-fi link waits for the notice):
    - [x] **10c-1. The download**. Pull request [#32](https://github.com/sylent-dev/filtersmith/pull/32).
    - [x] **10c-2. The install guide**. Pull request [#33](https://github.com/sylent-dev/filtersmith/pull/33).
    - [x] **10c-3. The legal notice, Ko-fi and the counter**. Pull requests [#34](https://github.com/sylent-dev/filtersmith/pull/34) and [#35](https://github.com/sylent-dev/filtersmith/pull/35).
  - [x] **10d. The pack of filters**. Pull request [#36](https://github.com/sylent-dev/filtersmith/pull/36).
  - [ ] **10e. The pasted item** (2 pull requests, split with the owner on 2026-12-24: the heights with items are decided on the mock-up first, and the colour of the beam waits for the game):
    - [x] **10e-1. The field and the list**. Pull request [#37](https://github.com/sylent-dev/filtersmith/pull/37).
    - [ ] **10e-2. The heights with items, and the beam** (mock-up, build): with items, what is said under the download kept whole on a low screen (measured at step 10d, with the link of one filter alone: the preview, the button and what is said under it take 661 px with three items once downloaded, 708 px with a failure, for a screen of 650) and the foot of a phone kept low (281 px of 700 with two names left out), left by the review of step 10c-1; the beam of a pasted item in red, chosen by the owner in the game on 2026-12-24 ([specs.md](specs.md#the-look)).
  - [ ] **10f. A simpler installation** (chosen by the owner on 2026-12-24, before the launch; mock-up, build; 2 pull requests expected, to confirm with the owner when the step starts): beside the archive, which stays for everyone:
    - [ ] **10f-1. The prompt for an AI agent**: a short text to copy in the install guide, for an agent that can reach the files of the computer (Claude Code, Codex…), which unzips the pack and puts the six filters in the folder of the game while the player plays; the player then only picks one in the options. Static: nothing runs on the site. To settle: its place (« Your system » is a choice of three systems, which this isn't), its name (« AI agent »), and its words, which the player can read whole, and which let the agent replace the files of Filtersmith alone and delete nothing. Tried on Linux, and on Windows if the owner can.
    - [ ] **10f-2. « Install in my game folder »**: the browser asks for the folder, then writes the six filters there (`showDirectoryPicker`, File System Access API; Chromium browsers on a computer, neither Firefox nor Safari). First, a small test page the owner tries: whether the browser accepts `Documents\My Games\Path of Exile 2` and the folder of Steam on Linux, which its documentation doesn't say (read on 2026-12-24), and how the permission comes back at the next visit; if it refuses, the sub-step is dropped.
- [ ] **11. Quality review** (model: Opus 5.6, Fable 5.2 for `src/lib/`): before the launch, the whole site reviewed area by area (process.md, Launch): `code-reviewer` in its area mode, one pass per area at once (the logic of `src/lib/` and its tests, the island and the components, the pages and the styles, the scripts and the build), each told what the others read and given the results of `npm run check` run once before them, against SOLID, DRY and KISS. Left to it by the review of step 6b-1: one source for the theme the generator is given (`theme` and `profile.theme`). Left to it by the review of step 6a: one source for the seven severities (`severity.ts` moved next to `generate.ts`, the list of `scripts/update-neversink.ts` drawn from it), and a `ThemeId` for `Profile.theme`. Its findings split into pull requests: the fixes of behavior, what needs a mock-up, the moves last.
- [ ] **12. Launch, first release** (model: Opus 5.6; launch; 1 pull request expected): the generated filter tested again in the game for the 7 severities, the 3 themes, the typical profiles and the pack (guide of 4d), whose archive the owner opens on Windows with « Extract All »; the site checked on the preview (Lighthouse scores, keyboard pass, the download end to end on a computer); the DNS `CNAME` of `filtersmith.sylent.tools` set by the owner, the custom domain and HTTPS; a first visit and a first `filter-downloaded` read on the GoatCounter dashboard, since the preview never loads the counter; version 1.0.0.
- [ ] **13. First retrospective** (model: Opus 5.6): right after the launch, while the lessons are fresh: the success criteria checked, the lessons of `docs/lessons.md` sorted one by one with the owner (process.md, Retrospective), into this project, the templates, or dropped; the backlog sorted, the memory moved to the files.

### After the launch

- [ ] **Polish** (model: Opus 5.6): the last touches, picked with the owner from `backlog.md`; the first update of NeverSink's base after a patch, with the test in the game.
- [ ] **Second retrospective** (model: Opus 5.6): right after the polish, the same sorting on the lessons written since the first one, with the players' feedback and the success criteria that needed time as well.

### Cycle 2: the French version

- [ ] **14. French version** (model: Opus 5.6; specifications, build; pull requests sized when the step starts): the interface translated into French under `/fr/`, with translated paths, Astro's i18n routing and the `hreflang` links, a link to the other language on each page (docs/technical-choices.md, Languages); the French texts addressing the player with « tu », in French typography; the language of the page (`lang`, `og:locale`) read from one place for both languages, instead of `lang="en-GB"` written in `base-layout.astro` and `3xx.astro`.

The steps may be split into sub-steps when a pull request grows too large. When no step is left, Claude Code proposes the next items of the backlog to the owner.
