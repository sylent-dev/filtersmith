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

The subagents (`code-reviewer`, `dependency-reviewer`) name no model and run on the model of the session, but a code review, whose model follows what it reads: Opus 5.6 for a pull request of tests alone or of moves alone, and for a small rule that only shows more (the owner, on 2027-01-01); Fable 5.2 for the rest of the critical code: a rule that hides, the parser, what touches the whole file; the model of the session otherwise. Claude Code gives `code-reviewer` its model when it launches it, and says it with the cost of the review; the notes of a review name at their top the model that wrote them. If a step proves harder than its model (a review that keeps finding medium recommendations, a design that doesn't settle), say so and propose to switch.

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
- [x] **10. The island** (model: Opus 5.6; build; 5 pull requests expected, then 6 with the split of 10a, then 8 with the split of 10c, then 9 with the split of 10e, then 11 with 10f): the placeholder `src/components/filter-forge.svelte` replaced, the logic always called from `src/lib/`:
  - [x] **10a. Questionnaire** (2 pull requests, split with the owner on 2026-12-23: the script of the titles gets a review of its own):
    - [x] **10a-1. The questions** (model: Opus 5.5). Pull request [#28](https://github.com/sylent-dev/filtersmith/pull/28).
    - [x] **10a-2. The titles of the groups**. Pull request [#30](https://github.com/sylent-dev/filtersmith/pull/30).
  - [x] **10b. Live preview**. Pull request [#31](https://github.com/sylent-dev/filtersmith/pull/31).
  - [x] **10c. Download, install text, legal notice** (3 pull requests, split with the owner on 2026-12-24: the download gives the files and gets a review of its own; the notice speaks of the counter, and the Ko-fi link waits for the notice):
    - [x] **10c-1. The download**. Pull request [#32](https://github.com/sylent-dev/filtersmith/pull/32).
    - [x] **10c-2. The install guide**. Pull request [#33](https://github.com/sylent-dev/filtersmith/pull/33).
    - [x] **10c-3. The legal notice, Ko-fi and the counter**. Pull requests [#34](https://github.com/sylent-dev/filtersmith/pull/34) and [#35](https://github.com/sylent-dev/filtersmith/pull/35).
  - [x] **10d. The pack of filters**. Pull request [#36](https://github.com/sylent-dev/filtersmith/pull/36).
  - [x] **10e. The pasted item** (2 pull requests, split with the owner on 2026-12-24: the heights with items are decided on the mock-up first, and the colour of the beam waits for the game):
    - [x] **10e-1. The field and the list**. Pull request [#37](https://github.com/sylent-dev/filtersmith/pull/37).
    - [x] **10e-2. The heights with items, and the beam**. Pull request [#38](https://github.com/sylent-dev/filtersmith/pull/38).
  - [x] **10f. A simpler installation** (chosen by the owner on 2026-12-24, before the launch; mock-up, build; 2 pull requests expected; the button first, decided with the owner on 2026-12-24, since it decides the shape of the guide): beside the archive, which stays for everyone:
    - [x] **10f-1. « Install in my game folder »**. Pull request [#39](https://github.com/sylent-dev/filtersmith/pull/39).
    - [x] **10f-2. The prompt for an AI agent**. Pull request [#40](https://github.com/sylent-dev/filtersmith/pull/40).
- [x] **11. Quality review** (model: Opus 5.6, Fable 5.2 for the review of `src/lib/` but 11d-2; build; 5 pull requests expected, then 6 with the split of 11d): the whole site reviewed area by area.
  - [x] **11a. What the visitor sees**. Pull request [#41](https://github.com/sylent-dev/filtersmith/pull/41).
  - [x] **11b. NeverSink 1.0.3**. Pull request [#47](https://github.com/sylent-dev/filtersmith/pull/47).
  - [x] **11c. Checks**. Pull request [#48](https://github.com/sylent-dev/filtersmith/pull/48).
  - [x] **11d. Moves in the logic** (2 pull requests, split with the owner on 2026-12-25):
    - [x] **11d-1. One source for each answer**. Pull request [#51](https://github.com/sylent-dev/filtersmith/pull/51).
    - [x] **11d-2. What the page computes, in `src/lib/`**. Pull request [#52](https://github.com/sylent-dev/filtersmith/pull/52).
  - [x] **11e. Moves in the interface**. Pull request [#53](https://github.com/sylent-dev/filtersmith/pull/53).
- [x] **12. Launch, first release** (model: Opus 5.6): version 1.0.0 online on [filtersmith.sylent.tools](https://filtersmith.sylent.tools). Pull requests [#54](https://github.com/sylent-dev/filtersmith/pull/54) and [#55](https://github.com/sylent-dev/filtersmith/pull/55).

### Cycle 2: the French version

Before the first retrospective (decided by the owner on 2026-12-27); the steps keep their numbers, which the documentation names.

- [x] **14. French version** (model: Opus 5.6, the code reviews of 14c on Fable 5.2; specifications, build: the mock-up already holds the link between the languages and most of the French texts; 3 pull requests expected, split with the owner on 2026-12-27, then 4 with the split of 14c): the interface translated into French under `/fr/`, the player addressed with « tu », in French typography ([specs.md, URLs and redirects](specs.md#urls-and-redirects); [docs/technical-choices.md, Languages](docs/technical-choices.md#languages)):
  - [x] **14a. The site ready for two languages**. Pull request [#56](https://github.com/sylent-dev/filtersmith/pull/56).
  - [x] **14b. The French pages**. Pull request [#57](https://github.com/sylent-dev/filtersmith/pull/57).
  - [x] **14c. The names of the items in French** (2 pull requests, split with the owner on 2026-12-27: the names of the table were those of before the patch 1.0.1 of the game, a bug online, and the rest needs them right):
    - [x] **14c-1. The French names of the game today**. Pull request [#58](https://github.com/sylent-dev/filtersmith/pull/58).
    - [x] **14c-2. The names on the French page**. Pull request [#59](https://github.com/sylent-dev/filtersmith/pull/59).
- [x] **15. Polish of the top of the page** (model: Opus 5.6). Pull request [#60](https://github.com/sylent-dev/filtersmith/pull/60).

### First feedback

- [x] **16. First feedback** (model: Opus 5.6; specifications, mock-up, build; 2 pull requests expected; asked by the owner on 2026-12-27, before the retrospective): what the owner noticed while using the site once online, gathered here as it comes:
  - [x] **16a. Mock-up and specifications**. Pull request [#61](https://github.com/sylent-dev/filtersmith/pull/61).
  - [x] **16b. Build**. Pull request [#62](https://github.com/sylent-dev/filtersmith/pull/62).

### Before the retrospective

- [x] **17. NeverSink 1.0.3a** (model: Opus 5.6, its code review on Fable 5.2). Pull request [#63](https://github.com/sylent-dev/filtersmith/pull/63).

### The first retrospective

- [ ] **13. First retrospective** (model: Opus 5.6; retrospective; split with the owner on 2026-12-28, one part per repository): right after the French version, the polish of step 15 and the first feedback of step 16 (decided by the owner on 2026-12-27), while the lessons are fresh. First, what step 12 left to the owner on the real domain: the button « Install in my game folder » on a real Windows (the folder of the game, the update, the folder where the game is installed, a refusal), the archive opened there with « Extract All », the links of the owner’s own (Ko-fi, Discord, the other tools) clicked once, a first visit and a first `filter-downloaded` read on the GoatCounter dashboard, every page looked at on a phone and a computer, and the sitemap sent to the search engines if the owner wants to. Then the success criteria checked, the lessons of `docs/lessons.md` sorted one by one with the owner (process.md, Retrospective), into this project, the templates, or dropped; the backlog sorted, the memory moved to the files.
  - [x] **13a. This project**. Pull request [#64](https://github.com/sylent-dev/filtersmith/pull/64).
  - [x] **13b. The shared skills and agents**. Pull requests [claude-skills#8](https://github.com/sylent-dev/claude-skills/pull/8), [claude-skills#9](https://github.com/sylent-dev/claude-skills/pull/9) and [#66](https://github.com/sylent-dev/filtersmith/pull/66).
  - [ ] **13c. The templates** (5 pull requests, split with the owner on 2026-12-31; **on hold since that day**, after step 18, which the players gain from at once, then after the logo: decided by the owner on 2027-01-01): what holds for the other projects; they change when they are next worked on.
    - [x] **13c-1. The rules of the website template**. Pull request [ts-astro-static-website-template#27](https://github.com/sylent-dev/ts-astro-static-website-template/pull/27).
    - [ ] **13c-2. Its rules of the code and of refactoring**: `docs/code-quality.md`, written on the branch `docs/code-quality` of the template, not pushed. To shorten first, from 99 lines to about 40, by the 32 findings of the reviews of step 18 (the owner, on 2027-01-01). Stay: the names, one rule in one place, the logic in `src/lib/`, the error messages, the comments, the tests, Refactoring (the skill needs it), and for Astro, no JavaScript without its reason and `set:html` never on a value from outside. Added: a threshold is tested on both sides; a rule of a kind that exists takes the list of the tests of the others. Leave: the types and Svelte (in `svelte-ts.md`), the limits in numbers, the patterns, most of the styles (in `web.md`).
    - [ ] **13c-3. Its code**, with a code review: the fonts from Fontsource, the checks of the fonts, of `noindex` and of `robots.txt`, from the `scripts/` of Filtersmith.
    - [x] **13c-4. The Rust desktop template**. Pull requests [rust-desktop-template#30](https://github.com/sylent-dev/rust-desktop-template/pull/30) and [#31](https://github.com/sylent-dev/rust-desktop-template/pull/31).
    - [x] **13c-5. The Rust CLI template**. Pull request [rust-cli-template#48](https://github.com/sylent-dev/rust-cli-template/pull/48).

### Late-game feedback

- [x] **18. The S tier and the currency of quality** (model: Opus 5.6, the code reviews of 18b and 18c on Fable 5.2, since they change what the filter writes; mock-up, specifications, build; 3 pull requests expected, then 4 with 18d; asked by the owner on 2026-12-31, who plays the late game, and put before 13c and the polish):
  - [x] **18a. Mock-up and specifications**. Pull request [#67](https://github.com/sylent-dev/filtersmith/pull/67).
  - [x] **18b. The S tier apart**. Pull request [#68](https://github.com/sylent-dev/filtersmith/pull/68).
  - [ ] **The S tier in the game** (the owner, when they play; **it doesn't block the steps that follow**, as 4e): the tests 3 to 5 of [docs/tests/filter-in-game.md](docs/tests/filter-in-game.md): the S tier beside the A tier in each theme, its white beam on a light ground, its white label among the light ones of grimoire.
  - [x] **18c. « Scrolls and quality »**. Pull request [#69](https://github.com/sylent-dev/filtersmith/pull/69).
  - [ ] **The scrolls and the quality by hand** (the owner, when they can; **it doesn't block the steps that follow**): on a phone, Safari included, a finger on the bar already lit makes the line « Your choice »; in the game, the test 5 of [docs/tests/filter-rules-in-game.md](docs/tests/filter-rules-in-game.md).
  - [x] **18d. An eighth loot level, stricter than Uber Plus Strict**: « Pinnacle Strict ». Pull request [#70](https://github.com/sylent-dev/filtersmith/pull/70).
  - [ ] **Pinnacle Strict in the game** (the owner, when they play; **it doesn't block the steps that follow**): their Chayula filters, made again with it: the file loads, and what it shows in the last maps is neither too little nor too much; then the test 14 of [docs/tests/filter-rules-in-game.md](docs/tests/filter-rules-in-game.md), an identified ring dropped.

- [x] **19. Verisium at every loot level** (model: Opus 5.6, its code review too: a small rule that only shows more; specifications, build; 1 pull request expected; asked by the owner on 2027-01-01, from the game, and put before 13c): every stack of Verisium shown, those under 30 that NeverSink hides in Uber Plus Strict included, and so in Pinnacle Strict ([specs.md](specs.md#verisium)). Pull request [#72](https://github.com/sylent-dev/filtersmith/pull/72).

### After the launch

- [x] **Fix. The footer without Pathweaver** (owner, 2026-12-30): its website closes, so its link leaves « Other tools ».
- [x] **The logo of Pathweaver, as an F** (model: Opus 5.6; owner, 2026-12-30, in place of « The labels »): the logo of the header and its watermark in the footer, the icon and the preview card ([branding.md](docs/branding.md#logo)).
- [ ] **Polish** (model: Opus 5.6): the last touches, picked with the owner from `backlog.md`; the first two chosen on 2026-12-30, in this order:
  - [ ] **Two versions of the base compared**: a command that compares two versions of NeverSink's base (`npm run compare:base -- <Git reference of the former base>`): the blocks gone, new, moved, turned on or off, the names each line gains and loses, then what the items of the blocks touched see in the generated files of both, with their class in the game. Its output goes in the pull request of each update, instead of a measure written again each time: at 1.0.3a, the one of Claude Code missed a key that changed rows. About a hundred lines, run by hand, nothing in the CI. Noted on 2026-12-28 (review of step 17).
  - [ ] **The weight of the page checked**: a check of the weight of the first load, on a phone and on a laptop, in `scripts/check-overflow.mjs`, which already opens every page: it fails over the budget of 300 KB (`specs.md`, Constraints; 176 KB and 254 KB on 2026-12-28; the larger screens may go over, accepted by the owner). Twice the weight was more than thought, and a measure by hand alone said so (the lessons of 2026-12-23 and 2026-12-24). Goes to the website template too. Noted on 2026-12-28 (first retrospective).
- [ ] **Second retrospective** (model: Opus 5.6): right after the polish, the same sorting on the lessons written since the first one, with the players' feedback and the success criteria that needed time as well.

The steps may be split into sub-steps when a pull request grows too large. When no step is left, Claude Code proposes the next items of the backlog to the owner.
