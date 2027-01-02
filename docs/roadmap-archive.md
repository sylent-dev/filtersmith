# Roadmap archive

The detail of the steps of [roadmap.md](../roadmap.md) whose pull request is merged, the most recent first. `roadmap.md` keeps one line per step done.

## Polish: the weight of the page checked

Pull request [#75](https://github.com/sylent-dev/filtersmith/pull/75), merged on 2027-01-01 (model: Opus 5.6; build; the second line of the polish).

- `npm run check:overflow` ([technical-choices.md](technical-choices.md#width-check)) weighs the first load of every page too, without a scroll: 200 KB at most on a phone, a new limit, and 300 KB on a laptop. The heaviest page, `/fr/`, was at 183.7 and 259.9 KB.
- A file missing, or an address outside the site whose weight isn't written in the script, fails the check.

## Polish: two versions of the base compared

Pull request [#74](https://github.com/sylent-dev/filtersmith/pull/74), merged on 2027-01-01 (model: Opus 5.6; build; the first line of the polish).

- `npm run compare:base` ([technical-choices.md](technical-choices.md#neversinks-base)): a report of what an update of NeverSink's base changes, in his blocks and in what the items see at each loot level.
- Tried on the two updates of the past: it found `Call of the Shadows`, which the measure of the day had missed, and `Sacred Bloom`, which has had the pink alert since 1.0.3a.

## 13c. First retrospective: the templates

Six pull requests in three repositories, the last merged on 2027-01-01 (model: Opus 5.6; retrospective; 5 pull requests expected, 6 opened: an update of zbus came with three advisories). On hold from 2026-12-31 for step 18 and the logo, which the players gained from at once.

- **13c-1. The rules of the website template**: [ts-astro-static-website-template#27](https://github.com/sylent-dev/ts-astro-static-website-template/pull/27).
- **13c-2. Its rules of the code and of refactoring**: `docs/code-quality.md`, 40 lines, which the `refactoring-pass` skill needs; shortened from 99 by the findings of the reviews of step 18, without what the linters and the stack files of `code-reviewer` already hold. [#28](https://github.com/sylent-dev/ts-astro-static-website-template/pull/28).
- **13c-3. Its code**: the fonts from Fontsource, the checks of the fonts, of `noindex` and of `robots.txt`, from the `scripts/` of Filtersmith. [#29](https://github.com/sylent-dev/ts-astro-static-website-template/pull/29).
- **13c-4. The Rust desktop template**: [rust-desktop-template#30](https://github.com/sylent-dev/rust-desktop-template/pull/30) and [#31](https://github.com/sylent-dev/rust-desktop-template/pull/31).
- **13c-5. The Rust CLI template**: [rust-cli-template#48](https://github.com/sylent-dev/rust-cli-template/pull/48).

## 19. Verisium at every loot level

Pull request [#72](https://github.com/sylent-dev/filtersmith/pull/72), merged on 2027-01-01 (model: Opus 5.6, its code review too: a small rule that only shows more; specifications, build; 1 pull request expected, 1 opened; asked by the owner from the game, and put before 13c).

- Every stack of Verisium shown, those under 30 that NeverSink hides in Uber Plus Strict included, and so in Pinnacle Strict ([specs.md](../specs.md#verisium)): one block in front of his, with the look of Uber Strict.
- The Greater orbs, runes and essences stay hidden there until players ask for them (`backlog.md`).

## The logo of Pathweaver, as an F

Pull request [#71](https://github.com/sylent-dev/filtersmith/pull/71), merged on 2026-12-31 (model: Opus 5.6; asked by the owner on 2026-12-30, in place of « The labels »).

- The logo of the header and its watermark in the footer, the icon and the preview card ([branding.md](branding.md#logo)); the name and the logo reserved, the drawing under CC BY-NC-ND 4.0 (`LICENSE-BRAND.md`).

## 18d. An eighth loot level, stricter than Uber Plus Strict

Pull request [#70](https://github.com/sylent-dev/filtersmith/pull/70), merged on 2026-12-31 (model: Opus 5.6, its two code reviews on Fable 5.2: a rule that hides; build; 1 pull request expected, 1 opened).

- « Pinnacle Strict » ([specs.md](../specs.md#pinnacle-strict)), on NeverSink's strictest file: in the maps, the magic and rare weapons and armour of tier 5 alone, the jewellery from tier 3, and the tier 5 of the build on every base.
- The first review had three high findings, on tests that were missing; the owner asked for a second one, which had none.
- What only the game shows (the Chayula filters of the owner made again with it; the test 14 of [filter-rules-in-game.md](tests/filter-rules-in-game.md), an identified ring dropped) is a line of its own in `roadmap.md`, which blocks nothing.

## 18c. « Scrolls and quality »

Pull request [#69](https://github.com/sylent-dev/filtersmith/pull/69), merged on 2026-12-31 (model: Opus 5.6, its code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- In place of « Scrolls of Wisdom »: six currencies (Scroll of Wisdom, Arcanist's Etcher, Armourer's Scrap, Blacksmith's Whetstone, Glassblower's Bauble, Gemcutter's Prism), each on one of four levels, hidden, discreet, shown, imposing, with a level suggested from the loot level of each filter until the player chooses.
- The answer kept in the browser (`scrolls`) is read in its new form.
- What only a phone and the game show (a finger on the bar already lit, Safari included; the test 5 of [filter-rules-in-game.md](tests/filter-rules-in-game.md)) is a line of its own in `roadmap.md`, which blocks nothing.

## 18b. The S tier apart

Pull request [#68](https://github.com/sylent-dev/filtersmith/pull/68), merged on 2026-12-31 (model: Opus 5.6, its code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- NeverSink's S tier (`apex_stier`: Divine Orb, Orb of Annulment, Mirror, Omen of Light, the best uniques, runes and gems) has a row of its own in the themes, where it had the one of his A tier (Greater Chaos Orb…): a white background, a text and a border proper to each theme.
- A lasting white beam that no other drop has; his other lasting white beams flash, then go out.
- What only the game shows (the S tier beside the A tier, its beam on a light ground, its label among those of grimoire) is a line of its own in `roadmap.md`, which blocks nothing.

## 18a. The S tier and the currency of quality: mock-up and specifications

Pull request [#67](https://github.com/sylent-dev/filtersmith/pull/67), merged on 2026-12-31 (model: Opus 5.6; mock-up, specifications; 1 pull request expected, 1 opened).

- The look of the S tier in each theme, then the control of the four levels of « Scrolls and quality », compared on the mock-up; the decisions in `docs/branding.md` and `specs.md`.
- With the white of the S tier, a stronger ground for the major currency of ink and vellum and of grimoire, whose parchment came close to it.
- « Pinnacle Strict », the eighth loot level, specified and added to the step as 18d (3 pull requests expected at first, then 4).

## 13b. First retrospective: the shared skills and agents

Pull requests [claude-skills#8](https://github.com/sylent-dev/claude-skills/pull/8), [claude-skills#9](https://github.com/sylent-dev/claude-skills/pull/9) and [#66](https://github.com/sylent-dev/filtersmith/pull/66), the last merged on 2026-12-30 (model: Opus 5.6; retrospective; 2 pull requests expected, 3 opened: the agent got a review of its own).

- **13b-1a. The agent**: one `code-reviewer` for every project, from the copies of the templates, with a file of rules per stack (`agent-references/code-reviewer/`: `rust`, `svelte-ts`, `web`), what belongs to a project read in its `docs/agents.md`, and the section Priorities the `refactoring-pass` skill needs; no mutation without the owner's go (the owner, on 2026-12-30). Tried on the branch of step 17, against the review the former agent wrote.
- **13b-1b. The lessons** sent to the skills and to `i18n-reviewer`.
- **13b-2. Filtersmith on the shared agent**: its copy removed, its own lines moved to `docs/agents.md`.

## 13a. First retrospective: this project

Pull request [#64](https://github.com/sylent-dev/filtersmith/pull/64), merged on 2026-12-30 (model: Opus 5.6; retrospective; 1 pull request expected, 1 opened).

- The 69 lessons of [lessons.md](lessons.md) decided, each on its line: 21 dropped, the others grouped into a few sentences or sent to 13b and 13c. A lesson becomes a rule only when its gain is worth reading it every time.
- `CLAUDE.md` from about 3,700 to 2,800 words: what `process.md`, the skills or `technical-choices.md` already say goes out.
- The polish starts with `compare:base`, then the check of the weight of the page.
- Success criteria, on 2026-12-28, two days after the launch: 1 (the files load without an error at the 7 severities) not checked in full, it waits for the tests in the game (4e, 6c-4); 2 (the filters in under a minute) to be tried by someone who doesn't know the site; 3 (downloads every week, visits from the forums or Reddit) not measurable before some weeks. The three go to the second retrospective.
- Pull requests, first estimate then opened: step 4, 4 and 4; step 6, 4 and 11; step 10, 5 and 12; step 11, 5 and 6; step 14, 3 and 4. The two that grew the most are the rules of the filter and the island, by splits agreed with the owner and by features added on the way (the pasted item, the installation in the game folder). Once split, a sub-step took one pull request, but 10c-3 (2).

## 17. NeverSink 1.0.3a

Pull request [#63](https://github.com/sylent-dev/filtersmith/pull/63), merged on 2026-12-28 (model: Opus 5.6, its code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- Put before the retrospective by the owner on 2026-12-28, since the players gain from it at once: the base and the table of the bases at NeverSink's version of 2026-12-25.
- The new items of the game leave the loud warning of the unknown items, or a general tier, for their own (the crisis fragments, the signets of Sevira, `Head of the King`, four uniques); `Call of the Shadows` stays shown, smaller; three low uniques are hidden in Uber Plus Strict, by NeverSink's choice.
- The blocks Filtersmith writes are the same as on 1.0.3, and the drops of the preview don't change.
- A new test holds the 7 files to the same blocks in the same order.
- Left to the owner: the test in the game on this base, with 4e and 6c-4.

## 16b. First feedback: build

Pull request [#62](https://github.com/sylent-dev/filtersmith/pull/62), merged on 2026-12-28 (model: Opus 5.6; build; 1 pull request expected, 1 opened).

- The six stages of « Progression » at once, each with the loot level of its filter, the slider right under them, centred on the suggestion, up to three notches each way; a shift stored by an earlier version is held to the same limits.
- « Download the filters » and « Télécharger les filtres » instead of « your filters » and « tes filtres », since a player may take them for someone else, in the button, its progress and the title of the install guide; « Weapons » and « Defensive layer » (« Armes », « Couche défensive ») as the titles of questions 3 and 4, and in the line of the classes; the line of « Progression » on two lines, one sentence each.
- The images of the acts cut to the size of their new tiles (64 KB to 25 KB): the first load is 254 KB on a laptop, 176 KB on a phone.
- The longest loot level wraps rather than being cut when a reader spaces the text, with a check.
- Left to try by hand: the slider with a finger on a real phone.

## 16a. First feedback: mock-up and specifications

Pull request [#61](https://github.com/sylent-dev/filtersmith/pull/61), merged on 2026-12-27 (model: Opus 5.6; mock-up, specifications; 1 pull request expected, 1 opened).

- What the owner noticed on the site online: « Progression » changes nothing in the six files, and the slider that moves them stood seven questions lower. The two are one block: the six stages at once, each with the loot level of its filter, the slider right under them.
- Chosen by the owner on the mock-up, among three layouts: one row of small tiles; a slider whose middle is « Suggested », with three notches on each side, which no longer jumps with the stage.
- « Download the filters » rather than « your filters »; the gear asked under « Weapons » and « Defensive layer »; the stage in place of the theme in the title of the preview.
- Set aside: the question « Progression » taken off, which Claude Code recommended ([branding.md, Set aside](branding.md#set-aside)).

## 15. Polish of the top of the page

Pull request [#60](https://github.com/sylent-dev/filtersmith/pull/60), merged on 2026-12-27 (model: Opus 5.6; mock-up, build; 1 pull request expected, 1 opened).

- Asked by the owner before the retrospective, and chosen with sliders on the mock-up: upright cubes of 25 px a side in place of the honeycomb turned by 15°, at the top of every page and in the footer, the light of the mouse along their lines.
- The title of the home page: « Path of Exile 2 » 48 px over it, the subtitle right under it, then 32 px before the Discord message and 40 px under it, on every screen.
- The cubes of the footer stand behind its links and fade out behind the first line of the notes, so that the watermark is on a plain ground.
- The first question is named « Progression » in both languages.
- Every line of the pattern is tested against its edge, and the other way round.

## 14c-2. The names on the French page

Pull request [#59](https://github.com/sylent-dev/filtersmith/pull/59), merged on 2026-12-27 (model: Opus 5.6, its code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- The preview, the list of the items and what is said of them write the French names of the bases, whatever the client an item was copied in; the `.filter` stays in English.
- Decided with the owner: a French name of two bases is written once, with the English name beside it when the item is of one of them alone; a player who comes back with items sees their English names until the table is loaded; the names of the examples are given by the page, taken from the table at the build.
- From the code review: a base of two French names has both, since « Casque cassis runeforgé » and « Casque de gladiateur runeforgé » are two helmets under one English name.

## 14c-1. The French names of the game today

Pull request [#58](https://github.com/sylent-dev/filtersmith/pull/58), merged on 2026-12-27 (model: Opus 5.6, its code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- The table of the bases takes its French names from the RePoE fork, exported from the files of the game, where Exiled Exchange 2 still has those of before the patch 1.0.1 (`Dark Blade`, « Lame sombre »): a French client’s copy of about 100 bases was refused, and 12 were read as another base ([technical-choices.md, The table of the bases](technical-choices.md#the-table-of-the-bases)).
- The runeforged and runemastered bases of the patch, and two essences, taken from the fork too.
- From the code review: the update refuses an export older than the one of the table, a changed licence and two sources that disagree too much, and prints what differs.
- The fork credited on the site, in the legal notice.

## 14b. The French pages

Pull request [#57](https://github.com/sylent-dev/filtersmith/pull/57), merged on 2026-12-27 (model: Opus 5.6; build; 1 pull request expected, 1 opened).

- `/fr/` and `/fr/mentions-legales/`, with the texts of the mock-up and the ones written since, read once by the `i18n-reviewer` agent (accepted by the owner on 2026-12-27); « EN » and « FR » in the header, the `hreflang` links, the not-found page in both languages.
- The checks run on the French pages too: the heights of the preview and of the download, whose messages are longer; the lines of the names left out worded without an agreement (« Absent chez NeverSink : Bows et 2 autres »).
- From the review of 14a: the link to the home page in the header marked as current on the French page; `src/content/languages.test.ts`, which compares the French files with the English ones; the language `check-urls.mjs` expects of each address.
- The owner accepted that the French page shows the items in English until 14c.

## 14a. The site ready for two languages

Pull request [#56](https://github.com/sylent-dev/filtersmith/pull/56), merged on 2026-12-27 (model: Opus 5.6; build; 1 pull request expected, 1 opened).

- The texts sorted by language (`src/content/en/`, `src/i18n/en.json`), each page and each component taking those of the language Astro reads in its address; the addresses of each page in one table (`ROUTES`, `src/lib/i18n.ts`); `lang` and `og:locale` read from the texts.
- The templates of the pages moved to `src/components/home-page.astro` and `legal-page.astro`, which a page of `src/pages/` calls in a few lines.
- Nothing changes for the visitor: the built site compared before and after, which showed two style sheets swapped by the order of the imports.
- What a check expects of the language written apart from the files the pages take it from (`scripts/check-urls.mjs`).

## 12. Launch, first release

Pull request [#54](https://github.com/sylent-dev/filtersmith/pull/54), merged on 2026-12-27 (model: Opus 5.6; launch, build; 1 pull request expected, 1 opened), then [#55](https://github.com/sylent-dev/filtersmith/pull/55) the same day: the invite to Discord opens `#fs-help`, the channel of Filtersmith. Version 1.0.0 on `filtersmith.sylent.tools`.

- **Checked on 2026-12-26**: Lighthouse on a phone, on the build of the real domain, performance, accessibility, best practices and SEO: home page 97, 100, 100, 100 (best practices were at 88 before the field of the items stopped a paste only to read its text); legal notice 100 in the four; 194 KB on the first load. Every page with the keyboard alone, zoomed to 200 % and with less motion asked: nothing to correct (Chromium). The download end to end on the preview, in the three browser engines: the archive opens, with its six files.
- **The switch**, in this order: the DNS `CNAME` set by the owner (`sylent.tools` verified in their GitHub account); the domain in the Pages settings, then HTTPS; the variables `SITE_URL` and `BASE_PATH` deleted; then at once the merge, which deployed the site for its domain. The address was given to no one until the end, since the site is broken between the domain and the merge.
- **Checked online on 2026-12-27**: the addresses, the canonical links, no `noindex`, the sitemap, the preview card, the redirects of `github.io` and of `http://`, the download in the three engines, the counter called for the page and for `filter-downloaded` (its sending blocked in the test); then the release `v1.0.0`.
- **The test in the game didn't block the launch** (decided by the owner on 2026-12-26): the 21 files, the pack and the largest file of a profile are loaded in the game with 4e and 6c-4.
- What only the owner can try on the real domain opens step 13.

## 11e. Moves in the interface

Pull request [#53](https://github.com/sylent-dev/filtersmith/pull/53), merged on 2026-12-25 (model: Opus 5.6; build; 1 pull request expected, 1 opened).

- One fix: when the names of the bases failed to load on arrival, then loaded at a download, the preview still drew an item the page said was left out. Both buttons now load the names through the island, which gives them to the preview and to the list.
- The names in bold drawn by one component (`pieces.svelte`), the buttons drawn several times written once in `global.css`, three values become tokens, the download simplified.
- Compared before and after in 428 snapshots of the page: « Install in my game folder » no longer answers the mouse while the filters are built, and a very long name of a folder may break on two lines; nothing else.
- Not tested: the button that installs on a real Windows (step 12).

## 11. Quality review: the reviews

The whole site at `9734107` reviewed area by area on 2026-12-24, in five notes (`lib-filter`, `lib-tools`, `island`, `pages`, `build`): 37 recommendations, 2 high, none on what a filter hides. Split with the owner into 11a to 11e; what was done nowhere is in [backlog.md](../backlog.md).

## 11d-2. What the page computes, in `src/lib/`

Pull request [#52](https://github.com/sylent-dev/filtersmith/pull/52), merged on 2026-12-25 (model: Opus 5.6, code review on Opus 5.6 alone, decided with the owner; build; 1 pull request expected, 1 opened).

- What a download was written without said once by `buildFilters`, where each name came back once per file, and put into words by `src/lib/left-out.ts` instead of the component.
- The table of the bases loaded once for the whole page (`src/lib/load-once.ts`); a load that fails is run again at the next call.
- The stages of a place and the name of a filter read in `stages.ts`; the list of the items in its own file, `items/list.ts`; the small points of the quality review.
- Nothing changes for the player: the filters, archives, previews and lines of what is left out of 300 random profiles the same before and after, 120 others compared by the review its own way.
- An older fault found by the review, by reading only, written in step 11e: the preview may draw an item the page says is left out.

## 11d-1. One source for each answer

Pull request [#51](https://github.com/sylent-dev/filtersmith/pull/51), merged on 2026-12-25 (model: Opus 5.6, code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- The theme read in the profile alone by `generateFilter` and `previewOf`, its name a closed list (`ThemeId`): a file and its preview can't be drawn in two themes any more.
- The seven severities written once, in `src/lib/severity.ts`, read by the site and by the scripts; ESLint refuses an import in that file, which Node.js runs alone.
- One function for « Do you craft? » (`showsCraftBases`), which hides nothing when in doubt; the preview held to the filter on an answer the questionnaire doesn't have.
- Nothing changes for the player: 1,200 filters and 600 previews of random profiles the same before and after, compared by the review apart from the author's own comparison.

## 11c. Checks

Pull request [#48](https://github.com/sylent-dev/filtersmith/pull/48), merged on 2026-12-25 (model: Opus 5.6; build; 1 pull request expected, 1 opened).

- What a mistake in the build could break without a word, held by a check (`scripts/check-urls.mjs`): the language, the title, the description, the canonical link and the Open Graph tags of every page; only the preview, the not-found page and the redirects hidden from the search engines.
- A build without its fonts fails, the one of the deployment included (`scripts/built-fonts.mjs`), and `scripts/check-overflow.mjs` fails on a font no page draws.
- The order of the drops of the preview held by a test; the linters out of `inputs/` and `outputs/`; the address and the cause of an error of the network named by the update scripts; the workflows stopped after 15 minutes.
- About 30 broken versions tried one at a time, all caught.

## 11b. NeverSink 1.0.3

Pull request [#47](https://github.com/sylent-dev/filtersmith/pull/47), merged on 2026-12-25 (model: Opus 5.6, code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- The base the site goes online with, NeverSink's 1.0.3 (chosen by the owner on 2026-12-24), so that the tests in the game are run on it: the same 547 blocks as 1.0.1a, 31 names more, none gone.
- NeverSink turned off his blocks of the bases that sell, so « No » to the crafting hides a normal base of item level 82 like a magic one (accepted by the owner).
- `update:bases` goes on with five bases at most the RePoE fork doesn't know, printed, instead of stopping; the new name of a base renamed by the patch waits for Exiled Exchange 2 (backlog).
- The lines Filtersmith writes that NeverSink never turns on are held in one closed list, on the generated files; the tests follow a category turned off or empty; the filters of the owner written again.
- Not tested: the new files in the game (steps 4e and 6c-4, by the owner).

## 11a. What the visitor sees

Pull request [#41](https://github.com/sylent-dev/filtersmith/pull/41), merged on 2026-12-25 (model: Opus 5.6; build; 1 pull request expected, 1 opened).

- From the quality review of the whole site area by area (five notes, 37 recommendations, none on what a filter hides), what a visitor meets: every hover under a mouse alone, so that no answer stays lit under a finger; the note of the phones hidden on a computer, however narrow its window; the name of the site in every title.
- A copy the browser refuses says what to press for six seconds; a second reset or a second copy is said again to a screen reader; the legal notice says how to make the browser forget the game folder.
- The budget of the page measured again on the built site and accepted by the owner: 195 KB on a phone, 273 KB on a laptop, 318 KB from 1440 px.
- Not tested: a real phone, a real screen reader (the events of accessibility were read in Firefox).

## 10f-2. The prompt for an AI agent

Pull request [#40](https://github.com/sylent-dev/filtersmith/pull/40), merged on 2026-12-24 (model: Opus 5.6; mock-up, build; 1 pull request expected, 1 opened).

- On a computer, a card of the install guide gives a prompt to copy with one click, its first lines shown and the rest unfolding in place, for an agent that unzips the pack and puts the six filters in the folder of the game ([specs.md, The prompt for an AI agent](../specs.md#the-prompt-for-an-ai-agent)).
- Its words, approved on the mock-up, let the agent replace the files of Filtersmith alone and delete nothing; it goes after the download of one filter alone.
- Nothing runs on the site.

## 10f-1. « Install in my game folder »

Pull request [#39](https://github.com/sylent-dev/filtersmith/pull/39), merged on 2026-12-24 (model: Opus 5.6; mock-up, build; 1 pull request expected, 1 opened).

- In Chrome, Edge and Opera on Windows, a button of the install guide writes the six filters straight in the folder of the game, and updates them at the next visit ([specs.md, The button that installs](../specs.md#the-button-that-installs)); the guide then has two steps, the four by hand folded under them.
- What the browsers accept was read in the code of Chromium instead of tried on a test page ([external-services.md](external-services.md#writing-in-the-folder-of-the-game-file-system-access-api)): Linux and the Mac are refused.
- Found by the review: the folder where the game is installed has the same name as the one of the filters; the settings of the game now tell them apart.
- The card of the prompt for an AI agent drawn on the mock-up, for step 10f-2.
- Not tested: a real Windows, by the owner once the site is online; the archive stays one step away.

## 10e-2. The heights with items, and the beam

Pull request [#38](https://github.com/sylent-dev/filtersmith/pull/38), merged on 2026-12-24 (model: Opus 5.6, code review on Opus 5.6; mock-up, build; 1 pull request expected, 1 opened).

- With items, the preview keeps its height: they take the place of the two orbs, and the count of the others goes beside the last one, or under it.
- What is said under the download stays whole on a screen of 650 px: the names left out on one line for the rules and one for the items; the foot of a phone kept low ([specs.md, The preview](../specs.md#the-preview)).
- The beam and the icon of a pasted item in red, chosen by the owner in the game among orange, green and red.
- Found by the review: the check of the heights took the most favourable items, and two items of one base left out were counted as one.
- Left to step 14: the lines of the names left out worded without an agreement, and the heights checked on the French page.

## 10e-1. The field and the list

Pull request [#37](https://github.com/sylent-dev/filtersmith/pull/37), merged on 2026-12-24 (model: Opus 5.6, code review on Opus 5.6; build; 1 pull request expected, 1 opened).

- The field after the questions, checked as the player types or pastes, the list of the items added and how to remove one, by the logic of step 6d ([specs.md, Your items](../specs.md#your-items)).
- The names of the bases loaded when the player enters the field, or after the page for one who comes back with items; an item the filters leave out said on its line and taken off the preview.
- The credit to Exiled Exchange 2 (MIT) in the footer.
- Found by a check that failed one time in two: two pastes made while the names loaded could be added in the wrong order. Found by the review: an item pasted just before a reset came back after it.
- Step 10e split with the owner on 2026-12-24: the heights with items left to step 10e-2.
- Not tested: a real phone, a real screen reader, a paste from the game itself.

## 10d. The pack of filters

Pull request [#36](https://github.com/sylent-dev/filtersmith/pull/36), merged on 2026-12-24 (model: Opus 5.6, code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- One filter for each stage of the progression, each with the loot level suggested for it, named in order for the list of the game, in one archive written in the browser, and the link that gives the filter of the stage alone ([specs.md, The pack of filters](../specs.md#the-pack-of-filters)).
- The install guide in four steps for the pack, its count of steps read from the guide; the line on the `(1)` of a second download said of the archive.
- The archive read back by the tests, which refuse what `unzip`, `7z` and Python refuse (the review found 8 broken archives that passed).
- Left to step 10e by its measures: with items, what is said under the download on a low screen, and the foot of a phone.
- Not tested: « Extract All » on Windows (the owner, at step 12), the pack in the game (test 9 of [the guide](tests/filter-in-game.md)).

## 10c-3. The legal notice, Ko-fi and the counter

Pull requests [#34](https://github.com/sylent-dev/filtersmith/pull/34) and [#35](https://github.com/sylent-dev/filtersmith/pull/35), merged on 2026-12-24 (model: Opus 5.6; build; 1 pull request expected, 2 opened).

- The legal notice written from the mock-up, the Ko-fi link and the line supporting NeverSink shown with it ([specs.md, Contact details and legal information](../specs.md#contact-details-and-legal-information)).
- The visit counter, GoatCounter, on the real domain alone, with its event `filter-downloaded` at each download ([external-services.md](external-services.md#goatcounter-visit-counter)); the site `filtersmith` created by the owner.
- Pull request #35: the notice on a non-professional basis, in the words of Exile Market, in place of the professional one (the owner, on 2026-12-24).

## 10c-2. The install guide

Pull request [#33](https://github.com/sylent-dev/filtersmith/pull/33), merged on 2026-12-24 (model: Opus 5.6, code review on Opus 5.6; build; 1 pull request expected, 1 opened).

- The instructions of each system, in three steps until the pack comes, the one of the visitor first, the path copied with a click, the file of the stage named in the last step, and the link to the guide under the download ([specs.md, Player install text](../specs.md#player-install-text)).
- A line for the player who downloads again, whose browser saves `… (1).filter` beside the former file, both then in the list of the game (left by the review of step 10c-1).
- The guide stays without JavaScript, and the system picked before the script runs is kept; the copy tried in Chromium, Firefox and WebKit.
- Left to step 10d by its review: the count of steps the link says, and the line on the `(1)` for the archive of the pack.
- Not tested: a real phone, a real screen reader, the steps followed in the game.

## 10c-1. The download

Pull request [#32](https://github.com/sylent-dev/filtersmith/pull/32), merged on 2026-12-24 (model: Opus 5.6, code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- The one `.filter` of the stage where the player plays, generated and downloaded in the browser; only the base file of its loot level loaded, and only at the click ([specs.md, Generation pipeline](../specs.md#generation-pipeline)); one `themeOf(profile)` for the preview and the download.
- The states of the button drawn on the mock-up at step 7b-1, with the warning next to the download when a rule or an item was left out.
- The button keeps the words of the mock-up, « Download your filters », while it gives one file, until the pack of step 10d (the owner, on 2026-12-24).
- The file saved by the browser compared byte for byte with the one of the generator (`npm run check:island`), and 90 files for answers at random by the review: all the same.
- Left by its review: the line on the `… (1).filter` of a second download to step 10c-2; the foot of a phone and the low screens with items to step 10e.
- Not tested: a real phone, a real screen reader, the file loaded in the game.
- Step 10c split with the owner on 2026-12-24: 1 pull request expected, then 3.

## 10b. Live preview

Pull request [#31](https://github.com/sylent-dev/filtersmith/pull/31), merged on 2026-12-24 (model: Opus 5.6, code review on Fable 5.2; build; 1 pull request expected, 1 opened).

- The example drops drawn as the filter of the stage draws them, the player’s items first, updated at each answer ([specs.md, The preview](../specs.md#the-preview)); « Undo » taken off the reset button.
- A small table in the page (`src/lib/preview/drops.ts`), not the filter itself; its test compares each drop with the real filter, and reads what each base is in the lines of Exiled Exchange 2.
- 20 broken versions of the preview and 7 tampered bases tried, all caught; the review found 7 more that passed, all caught since.
- Left to step 10c by its review: one `themeOf(profile)`; an item the file leaves out told to the preview (moved to step 10e). The sizes the preview reads in the rules stay there, since the generator is loaded with the page.

## 6e. Review on Fable 5.2 of what Opus 5.5 wrote

Pull request [#29](https://github.com/sylent-dev/filtersmith/pull/29), merged on 2026-12-23 (model: Fable 5.2; review of the filter rules).

- Nothing of value is hidden on NeverSink's base; no generated filter changes.
- The tests of the two rules that hide now see a block of value that an update of NeverSink moves: what stands before each place of the maps is a closed list (`src/lib/testing/neversink.ts`), and what the rules can hide is compared with his other blocks whatever their order. Tampered copies of the 7 files: 20 that move, add or rename a block of value all fail, five ordinary additions pass.
- An unidentified rare or unique item with some quality is read instead of refused.
- The names checked against his files are those of the blocks turned on, in one function (`listNamesRead`).

## 10a-2. The titles of the groups

Pull request [#30](https://github.com/sylent-dev/filtersmith/pull/30), merged on 2026-12-23 (model: Opus 5.6; build).

- The unique weapons behind « Your loot » and « The look », which come in with the scroll and light the letters of the title with their tip; the title lit while the keyboard is in its group; everything in its place and lit with reduced motion.
- `src/lib/title-torch.ts` (where the weapon is, what each letter gets), drawn by `src/scripts/title-torch.ts`; the delay of the weapon is a time, the same whatever the refresh rate of the screen.
- 21 broken versions of the page tried, 19 caught; the two left are seen by the eye alone.
- Not tested: a real phone, a real screen reader.

## 10a-1. The questions

Pull request [#28](https://github.com/sylent-dev/filtersmith/pull/28), merged on 2026-12-23 (model: Opus 5.5; build).

- The 9 questions (the theme at the end), the suggested severity and its change by hand, the `Profile` kept as decided in question 16, « Welcome back », « Reset to defaults » and « Undo », the message without JavaScript; the images of the game loaded as the page comes near them; keyboard and labels.
- A class adds its gear and never undoes what the player changed by hand (owner, 2026-12-23).
- `npm run check:island`, new, in `npm run check`: what the page does in a real browser, tried on 11 broken versions of the page, all caught.
- First load, measured before the fixes of the review: 186 KB on a phone, 244 KB on a laptop, 336 KB at 2560 px.
- Not tested: Firefox, Safari, a real phone, a real screen reader.
- Step 10a split with the owner on 2026-12-23: 1 pull request expected, then 2.

## 9b. The top of the home page

Pull request [#27](https://github.com/sylent-dev/filtersmith/pull/27), merged on 2026-12-23 (model: Opus 5.5; build).

- « Path of Exile 2 », the title, the line under it, the Discord message and the note for the phones, with the title and the description of the page.
- The honeycomb behind the header, the footer and the title of the legal notice, never behind the body of the not-found page (owner, 2026-12-23), drawn at the build by `src/lib/honeycomb.ts`; its fluid under a mouse (`src/scripts/honeycomb-fluid.ts`), never with reduced motion.
- Step 9: 1 pull request expected, then 2, 2 opened.

## 9a. Skeleton

Pull request [#26](https://github.com/sylent-dev/filtersmith/pull/26), merged on 2026-12-23 (model: Opus 5.5; mock-up of the not-found page, build).

- The tokens of the mock-up and its fonts in `src/styles/`, read by the site and by the mock-up; Manrope and Alegreya SC served by the site, from Fontsource.
- The brand assets drawn by `npm run brand:images`: the logo, the icon and the preview card.
- The header and the footer, with the credit to NeverSink and the statement that the tool is not official, the same sentence as `DISCLAIMER` of `src/lib/header.ts`, compared by a test.
- The not-found page « Loot not found », drawn on the mock-up first, and the legal notice in the look of the site, its words still the placeholder ones (step 10c).
- The `github.io` preview checked after the merge: the fonts, the links, the not-found page, the preview card.
- Step 9 split with the owner on 2026-12-23: 1 pull request expected, then 2.

## 8. Design system

Pull request [#25](https://github.com/sylent-dev/filtersmith/pull/25), merged on 2026-12-23 (model: Opus 5.5; design system).

- The values written by hand in the mock-up brought to one per role, in `tokens.css`, each with its reason in [branding.md](branding.md#colors); the mock-up rewritten to use only them, compared before and after by the computed styles of every element in every state.
- With it, the last touches of the owner on the page (the title of the preview, the button « Reset to defaults », no counters), and the entry of [design-journal.md](../design-journal.md), here and in the template.
- 1 pull request expected, 1 opened.

## 7b-2. The legal notice, the icon and the preview card

Pull request [#24](https://github.com/sylent-dev/filtersmith/pull/24), merged on 2026-12-23 (model: Opus 5.5; mock-up).

- The legal notice in the look of the one of Exile Market, in cream, its words in English and in French (`docs/mockups/home/js/legal.js`), a state of the viewer of the home page.
- The icon « Two labels » and the preview card « The loot », chosen among four icons and three cards, on [docs/mockups/brand.html](mockups/brand.html); every decision: [branding.md](branding.md#logo).
- The end of step 7, split with the owner on 2026-12-23: 2 pull requests expected, 3 opened with the split of 7b.

## 7b-1. The states of the home page

Pull request [#23](https://github.com/sylent-dev/filtersmith/pull/23), merged on 2026-12-23 (model: Opus 5.5; mock-up).

- Every state of the page ([specs.md, Home page](../specs.md#home-page-)) in a list of the viewer (`docs/mockups/home/js/states.js`), with the warning of a rule or of an item left out next to the download, the install guide of one filter alone, and the reasons of a refused item each on one line.
- The weight of the page back under the 300 KB of `specs.md` (Constraints), from 491 KB of images loaded at once: an image is loaded when the page comes near it (`docs/mockups/home/js/images.js`).
- Checked on the owner's phone (a Poco, Firefox); every decision: [branding.md](branding.md#principles).

## 7a. The style of the home page chosen

Pull request [#22](https://github.com/sylent-dev/filtersmith/pull/22), merged on 2026-12-23 (model: Opus 5.5; mock-up).

- Four styles of the home page drawn first, from sober to spectacular (Labels, Codex, Temper, The floor), none kept: the owner wanted the look of exile-market.sylent.tools, with a cream accent in place of its red.
- Then one or two questions at a time on the real page: the honeycomb and its fluid, the real images of the game for the tiles (their terms in [external-services.md](external-services.md#path-of-exile-2-grinding-gear-games)), the unique weapons behind the titles, the slider, the preview held at mid-screen with its button, the install guide per system, the reset link, the Discord message, the footer, the logo « The labels »; in English and in French (`docs/mockups/home/js/texts.js`, the draft of the texts of cycle 2). Every decision and what was set aside: [branding.md](branding.md#principles).
- The page approved by the owner on 2026-12-23 and carried into `specs.md` (Home page, Player install text). Left to 7b: the other states, the legal notice, the icon and the preview card, the phone, the weight of the images.

## 6d-3b. The rule of the player's items

Pull request [#21](https://github.com/sylent-dev/filtersmith/pull/21), merged on 2026-12-23 (model: Fable 5.2, written on Opus 5.5; build).

- One block per item at the top of every file, `BaseType ==` and the rarity alone, a runeforged item with its plain base; its look (the shape of the minimap icon checked against the official reference) and the lines of the header; the items kept checked against the table when the files are generated, a base it no longer has left out and said next to the download (`readItems` keeps any name: no `BaseType ==` is written of a name the table doesn't hold); the evaluator and the snapshots; what the game does of a file that names a base it doesn't know, measured with a small file the owner loads (it doesn't block); validated like 6b, with broken versions of the code and tampered bases. The owner's copies of a rune, an omen, a soul core, a fragment, a relic, a key, a quest item, gold and an unidentified jewel, in English and in French, replace the cases written by hand when they come (asked on 2026-12-22, they don't block).

## 6d-3a. The copied text read

Pull request [#20](https://github.com/sylent-dev/filtersmith/pull/20), merged on 2026-12-22 (model: Fable 5.2, written on Opus 5.5 with its review, no Fable 5.2 quota being left; build; 11 pull requests expected for step 6 since the split of 6d-3). No generated file changed: the rule that writes the block is step 6d-3b.

- `src/lib/items/pasted.ts`: `readItem` reads the name plate from the client strings of Exiled Exchange 2 at the commit of the table (the item class line some gems lack, the rarity, the line of an item the character can't use, the words of quality of a normal item, the first two lines of the eight other clients); a rare or unique by its base line, a magic item by `baseInName` alone, a normal item by its word of quality taken off then a whole base, the rest by its whole name. The reasons are codes; the sentences come with the island (step 10e).
- The list: `addItem` (already there, 20 at most), `removeItem`, `sameItem`; `readItems`, and the items in the `Profile`, read back by `readProfile`.
- `src/lib/items/test-items/`: the 81 copies of rust-exile-market (76 copied in the game, in English and in French, 1.0 included; 5 written by hand), with their sources.
- `specs.md`, `docs/technical-choices.md` (The pasted item), `backlog.md` (gold pasted from a French client), `docs/lessons.md`; 2,330 tests.
- 27 broken versions of the code before the review, all caught; code review on Opus 5.5: one high, one medium and five low findings, all applied (a French magic name was read in lower case before `baseInName`, `Cotte de mailles Funeste` as a Death Mail); after its fixes, 39 broken versions all fail a test. To be reviewed again on Fable 5.2 at step 6e.
- Decided by the owner: step 6d-3 split into the reading and the rule; the items kept checked again against the table when the files are generated, a base gone left out and said next to the download.

## 6d-2. The table of the bases

Pull request [#19](https://github.com/sylent-dev/filtersmith/pull/19), merged on 2026-12-22 (model: Fable 5.2, written on Opus 5.5 with its reviews, no Fable 5.2 quota being left; build; 10 pull requests expected for step 6).

- `npm run update:bases` (`scripts/update-bases.ts`): the names of the bases, English and French, from the items of Exiled Exchange 2 (MIT) at its commit `66029a3`, written to `src/lib/items/exiled-exchange-2/bases.json` (152 KB, 30.5 KB compressed, kept under 35 KB by a test) with its `LICENSE`; the reads of GitHub and the loading through Vite shared in `scripts/github.ts` and `scripts/vite.ts`.
- `src/lib/items/table.ts` (`buildBaseTable`) and `bases.ts` (`basesNamed`, `baseInName`, `plainBase`, `loadBaseTable`): a French name to its English base or bases, the base inside a magic name (where the game writes it: in English the longest name ending it or before ` of `, in French the longest opening it, capitals first, the longest anywhere as a fallback), the base a runeforged or runemastered item is made from, and whether a kind is refused.
- Measured on NeverSink's 7 files before the code, and decided by the owner: the 121 gems he names accepted, the other gems refused; his 21 names absent from Exiled Exchange 2 added in English alone (`Gold` among them); the 7 French names of two English bases give both; relics, quest items, keys, Wombgifts and Prospero's Coin accepted, logbooks and Inscribed Ultimatums refused with the waystones; a runeforged item names its base and its plain base.
- `src/lib/items/affixes.ts`: each update writes every name a magic item can have with one affix of the game (from the RePoE fork), and with two where the reading could differ (259,731 English and 442,923 French names), reads each back with `baseInName`, and stops on degraded data.
- Every base type of NeverSink's 7 files found in the table, as he writes it; three code reviews on Opus 5.5, all their findings applied; roadmap 10e asks for the credit to Exiled Exchange 2 next to NeverSink's.

## 6d-1. Specifications and wireframe of the pasted item

Pull request [#18](https://github.com/sylent-dev/filtersmith/pull/18), merged on 2026-12-22 (model: Opus 5.5; specifications, wireframe; 10 pull requests expected for step 6 since the split of 6d). Documentation only.

- Open question 21 settled with the owner ([specs.md, Your items](../specs.md#your-items)): the player pastes the text of an item copied in an English or a French client, and every item of the same base and rarity stands out (normal and magic together; a unique makes every unique of its base stand out, which the page says; a stackable, its base alone), by one block per item at the top of every file, before NeverSink and the loot level; a list with « Remove », 20 items at most; gear, jewellery, jewels, flasks, charms and stackables accepted, skill gems, uncut gems, waystones and tablets refused with a reason; the `Profile` keeps the English base and the rarity, never the text.
- The look of a pasted item: size 45, the colours of the row « Major currency », a lasting orange beam (orange, green and red compared in the game at step 10e), a minimap icon of its own, NeverSink's sound of his red-beam drops.
- The wireframe, version 5 ([docs/wireframes/home.excalidraw](wireframes/home.excalidraw)): the group « Your items » after « The look », with its states; approved by the owner on 2026-12-22.
- Exiled Exchange 2 (MIT) checked as the source of the names of the bases, in `docs/external-services.md`; the other languages of the clients and the refused kinds in the backlog.
- Asked by the owner: the tiles of the class and of the weapons marked by a glowing outline, without a check box (step 7).

## 6c-3. Facts of the base, snapshots and the guide of the second test

Pull request [#17](https://github.com/sylent-dev/filtersmith/pull/17), merged on 2026-12-22 (model: Opus 5.5, with its review, no Fable 5.2 quota being left; build, the guide of a test by hand; 8 pull requests expected for step 6). Tests and documentation only: no code of `src/lib/` changed.

- `src/lib/profile/loot-levels.test.ts`: every claim of the 7 cards of the loot levels held on NeverSink's 7 files (1.0.1a), through the evaluator where it reads the items, by his blocks turned on or off for the rest.
- Two cards corrected in `specs.md`, measured: Very Strict hides the common runes « in maps »; Uber Plus Strict « most piles of gold ».
- Snapshots of three typical profiles (`src/lib/snapshots.test.ts`, `src/lib/snapshots/`): Filtersmith's header and blocks, each with the line of NeverSink's block it stands in front of; written again with `npx vitest run -u` once a difference is read, and at each release.
- [docs/tests/filter-rules-in-game.md](tests/filter-rules-in-game.md): 11 tests on two profiles, every item it names measured on the files the command writes.
- About 20 tampered bases before the review, each failing its fact alone; code review on Opus 5.5: no high, three medium and six low recommendations, all applied; 2,212 tests.
- Decided by the owner: every claim of the cards held; the snapshots hold the header and Filtersmith's blocks, not the whole files; the two profiles of the guide (a bow build in trade that doesn't craft; every weapon and family in SSF with the scrolls hidden).

## 6c-2. Trade or SSF, and craft

Pull request [#16](https://github.com/sylent-dev/filtersmith/pull/16), merged on 2026-12-22 (model: Fable 5.2, written on Opus 5.5 with its review, no Fable 5.2 quota being left; specifications, build; 7 pull requests expected for step 6, then 8 with the review of 6e).

- `src/lib/rules/craft.ts`: craft « No », in trade only: in front of each of NeverSink's blocks turned on of the craft bases of a high item level (`$type->endgame->normalcraft->any` and `->extra` with an `ItemLevel`: in 1.0.1a his two tiers of item level 82 and three wands of 81), a copy of its conditions that hides, with `Sockets 0`, `Quality 0` and `AlwaysShow False` and the look of his layers that hide. His economy bases, the jewellery and the bases to chance are out of its reach; Uber Plus Strict gets no block.
- `src/lib/rules/ssf.ts`: the four currency shards stay shown (one block in front of his block of the supplies, only where it doesn't show them, from Semi-Strict, drawn as in Regular); the rares of the build stay shown in the maps (a copy of each of his tiers of rares that doesn't show, narrowed to the build and to `AreaLevel >= 65`, in the row « Rare of the build » at his smallest size, 30 once themed, with no sound, beam or icon); the craft held on « Yes ».
- The header lists « Trade or SSF » and « Crafting », and what the new blocks change, read from the blocks.
- `specs.md` (Trade or SSF, Do you craft?, the loot levels, Generation pipeline, Tests), `docs/technical-choices.md` (Rules), `docs/lessons.md`; step 6e added to the roadmap; 2,186 tests.
- The facts of the base measured with the evaluator before the code; the craft also checked whatever the order of NeverSink's file (each of his blocks read alone against a closed list), with a tampered copy of Regular that fails it. 21 broken versions of the code before the review, all caught; the review ran 51 more and 11 tampered bases, and the 8 holes it found are now tests.
- Decided by the owner: the three guards of the gear the build doesn't use hold for the craft; a magic item of an economy base of item level 82 is hidden by « No »; the block of the shards only where his block doesn't show them, and a third line on the cards of the loot levels in SSF; a rare of the build with some quality or a socket shown in SSF as a rare of the build.

## 6c-1. Scrolls of Wisdom and the answers in the header

Pull request [#15](https://github.com/sylent-dev/filtersmith/pull/15), merged on 2026-12-21 (model: Fable 5.2; specifications, build; 7 pull requests expected for step 6 since the split of 6c).

- `src/lib/rules/scrolls.ts`: the Scrolls of Wisdom shown, discreet or hidden, in every area and at every loot level, by one block, `Show # Filtersmith: Scrolls of Wisdom (…)`, in front of the first block of NeverSink that names the scroll, turned on or off; none of his lines changes. Show: the size 32 and the three colours of the common currency of the theme; Discreet (suggested): the size 26, the text and the background of the same row, no border; Hide: the look of what NeverSink's layers hide.
- The suggested answers write that block too (discreet): the file of a visitor who downloads at once is NeverSink's with a theme and the scrolls shown small.
- The header: a section « YOUR ANSWERS » (the answers a rule reads, what Filtersmith's blocks change, read back from the blocks with `ownRulesOf` in `src/lib/rules/own.ts`, and the names a rule left out), in place of the sentence that named each rule; the generator gives no file with a block of Filtersmith's it can't name.
- The evaluator of the tests reads a stack of currency (`stackSize`); what it supposes of a currency is written in its header. The local command prints the answer about the scrolls and the names left out.
- `specs.md` (Scrolls of Wisdom, Generation pipeline, Tests), `docs/technical-choices.md` (Rules, Generator), `docs/branding.md` (a discreet scroll), `docs/tests/filter-in-game.md`, `docs/lessons.md`; 2,064 tests.
- Code review on Fable 5.2: no high, two medium and four low recommendations, all approved by the owner and applied; 32 broken versions of the code run before the review, 28 by the review with 14 tampered bases: what survived is now a test (the block compared line by line in the row of each theme through the generator, a block that names the scroll by a part of its name).
- Decided by the owner: step 6c split into 6c-1 to 6c-4; the draft of the header approved; « Trade or SSF » and « Crafting » join the header with their rules in 6c-2; the size of a discreet scroll (26) tuned at the second test in the game (6c-4).

## 6b-2. The gear the build doesn't use, hidden

Pull request [#14](https://github.com/sylent-dev/filtersmith/pull/14), merged on 2026-12-21 (model: Fable 5.2; specifications, build; 5 pull requests expected for step 6 since the split of 6b).

- `src/lib/rules/hide.ts`: the blocks that hide, `Hide # Filtersmith: gear the build doesn't use (…)`, in front of the first block of ordinary gear NeverSink has in three places (the normal and magic gear of the maps, the rares of the maps, the normal and magic gear of the campaign from the areas of level 17): one block for the weapons left unticked, then one for each family left unticked. Each holds `Sockets 0`, `Quality 0` and `AlwaysShow False`, and `UnidentifiedItemTier <= 1` for the rares: in the maps, NeverSink places the items with a socket or some quality and the always-shown items after the ordinary gear. 18 blocks and 6.5 KB for a build with one family on Regular.
- `src/lib/testing/evaluator.ts`: an evaluator of what an item sees, kept for the tests, which reads a filter as the official reference describes it and refuses a condition it doesn't know. About 150,000 sample items go through each of the 7 files with and without the rules of three builds: an item is hidden only where one of 53 tiers of ordinary gear of NeverSink decided of it (a list closed tier by tier), nothing in act 1, no rare in the campaign, and the copies of step 6b-1 change the three colours alone.
- The header of a generated file names the blocks that aren't NeverSink's and what they do (`ownBlocksOf` in `src/lib/rules/own.ts`); the file of the suggested answers stays byte for byte what it was.
- The local command takes a build (`npm run generate:filters -- '<profile in JSON>'`), stops on an answer the questionnaire doesn't have, and prints the names a rule left out and a place a base no longer holds.
- What the two rules share moved out of `highlight.ts` (`Gear`, `own.ts`, `isType`, the values of a written line).
- `specs.md` (The gear the build doesn't use, hidden; the lines under questions 3 and 4; the credit of the page), the wireframe of the two lines, `docs/technical-choices.md` (Rules), `docs/lessons.md`; 1,854 tests.
- Code review on Fable 5.2: nine recommendations, all approved by the owner and applied; 40 broken versions of the code run before the review, 26 by the review with a second evaluator and two tampered bases: what survived is now a test (a weapon the questionnaire doesn't have, a tier added to a known category).
- Two lines of a block that hides are ones the game hasn't read in NeverSink's files (`AlwaysShow False`, `Sockets 0`): the second test in the game, at step 6c, loads them first.
- Decided by the owner: `AlwaysShow False` kept; the two lines under questions 3 and 4 approved; the magic items of an unidentified tier of 2 or 3 on a low base of an unticked weapon stay hidden in the maps, as NeverSink hides them himself from Regular.

## 6b-1. The rares of the build highlighted

Pull request [#13](https://github.com/sylent-dev/filtersmith/pull/13), merged on 2026-12-20 (model: Fable 5.2; specifications, build; 4 pull requests expected for step 6, then 5 with the split of 6b).

- `specs.md`: open questions 9 and 18 settled: the rules of the build (the rares highlighted, the gear the build doesn't use hidden at step 6b-2), where the rules go (blocks added in front of the blocks of NeverSink they take over from, never at the top of the file), the gear in the words of the filter, the ten classes with what each fills in, and a name the base doesn't hold left out and reported next to the download instead of a refused download.
- `src/lib/profile/classes.ts`: the Shadow and the Duelist, which came with the 1.0, and what each class fills in.
- `src/lib/rules/`: `gear.ts` (the item classes of each weapon, the four pieces of armour, the conditions of a family), `names.ts` (the names checked against the blocks turned on of the base), `highlight.ts` (in front of each block of NeverSink that shows an ordinary rare, a copy narrowed to the build, in the row « Rare of the build » of the theme, with every condition of its block: the highlight follows the loot level) and `rules.ts` (`applyRules`); every block added is marked `Show # Filtersmith: …`, and the file without them is the themed file.
- The generator takes the profile and returns `{ text, leftOut }`; the local command writes the files of the suggested answers, unchanged byte for byte.
- `docs/technical-choices.md` (Rules), `docs/lessons.md`; 1,615 tests; 35 broken versions of the code run against the tests before the review and 50 by the review, with the tests they showed missing.
- Decided by the owner: step 6b split in two pull requests; the item pasted by the player necessary for the V1 (sub-steps 6d and 10e, open question 21); the Shadow fills in evasion / energy shield with the dagger and the trap, the Duelist armour / evasion with both swords.

## 6a. Profile and severity

Pull request [#12](https://github.com/sylent-dev/filtersmith/pull/12), merged on 2026-12-20 (model: Fable 5.2; specifications, wireframe, build; 3 pull requests expected for step 6, then 4 with the item pasted by the player).

- `specs.md`: open questions 5 to 8 and 20 settled: nine questions, where the character plays (six stages, from « Acts 1–3 » to « Tier 15+ ») in place of its level; the pack of filters (one file per stage, each with its suggested loot level, from Soft to Uber Strict, named in small letters with hyphens, downloaded whole in `filtersmith-filters.zip`, with a link for the one filter of the stage played); the slider, which moves the whole pack by the same notches and stops at both ends of NeverSink's scale; SSF, which only shows more and holds the craft question on « Yes »; the Scrolls of Wisdom (Show, Discreet, Hide at every loot level); the suggested answers, which add no rule that hides an item; the cards of the loot levels, with the facts of the base measured on what an item sees.
- `src/lib/profile/`: `severity.ts` (the seven severities, their base file, a move stopped at both ends), `stages.ts` (the six stages, their suggested loot level, the slider with `sliderOf`, the file names and `packOf`), `profile.ts` (the `Profile`, its frozen suggestions, `readProfile` and `parseProfile`, which read a stored profile answer by answer and never throw); 57 tests, the tables of the specifications written a second time in them.
- [docs/wireframes/home.excalidraw](wireframes/home.excalidraw): a row for the six stages, the loot level, the download of the pack and its states, approved by the owner.
- `docs/technical-choices.md` (Profile), `docs/external-services.md` (NeverSink's README on the severities), `docs/lessons.md`.
- Code review on Fable 5.2: ten recommendations, applied or written into the step that takes them (6c, 11); it measured, item by item, that the two files of the campaign differ by the flasks alone.
- Decided by the owner: the item pasted by the player is necessary for the V1, planned as sub-steps 6d (the logic) and 10e (the field), open question 21.

## 5. Wireframes

Pull request [#11](https://github.com/sylent-dev/filtersmith/pull/11), merged on 2026-12-19 (model: Opus 5.5; wireframes; 1 pull request expected).

- [docs/wireframes/home.excalidraw](wireframes/home.excalidraw): three layouts of the home page drawn side by side, then layout A (the questions on the left; the preview and the download kept on screen on the right) at phone and desktop width, with its states (welcome back, loot level changed by hand, building, downloaded, base file not loaded, JavaScript off, maps chosen) and the legal notice; layouts B « preview first » and C « quick start » set aside at the bottom of the file.
- `specs.md`: the agreed layout and states of the home page, the ten questions and their answers (where you play in two steps, six acts; several classes, weapons and defences; the traps; the six families of armour bases; « How much loot to show » with what each level hides, shown on the preview), the exact install text; open questions 5 and 6 completed (the ranges of the waystone tiers; whether the level stays a question, since NeverSink's file follows `AreaLevel` by itself).
- Decided by the owner: the pack of filters in the V1 (one filter for each stage of the progression, open question 20 settled at step 6a, built at the new step 10d); the images of the tiles of the questionnaire chosen in the mock-up (step 7).

## 4d. Guide of the test in the game

Pull request [#10](https://github.com/sylent-dev/filtersmith/pull/10), merged on 2026-12-19 (model: Opus 5.5; specifications; 4 pull requests expected for step 4).

- [docs/tests/filter-in-game.md](tests/filter-in-game.md) (`hand-test-guides` skill), listed in `docs/tests/README.md`: 9 tests in about 40 minutes, one map included: the install text, the 21 files loaded, the rows of each theme on a kit dropped in a map, the beams, a map played with grimoire, a white or blue item of level 82, the hidden items with the highlight key, the language of the client. The 21 files come from `npm run generate:filters`.
- Decided by the owner: a test by hand doesn't block the roadmap; step 4e (the test itself) is run when the owner plays, and recalled at the start of step 6.

## 4c. Generator and first file

Pull request [#9](https://github.com/sylent-dev/filtersmith/pull/9), merged on 2026-12-19 (model: Fable 5.2; build; 4 pull requests expected for step 4).

- `src/lib/generate.ts` (`generateFilter`: the text of a base file, a theme and a date → the text of the `.filter`) and `src/lib/header.ts` (`headerOf`: Filtersmith and its version, the address of the site, the date, the theme, NeverSink's version and repository, the disclaimer, what Filtersmith changed, where to report a problem, then the whole text of NeverSink's MIT `LICENSE`), its values read from `package.json`, `version.json` and `LICENSE`, none retyped.
- `src/lib/parser/`: `writeChecked`, which parses its own text again and refuses a tree that doesn't read back (`sameTree`), or a text that holds a character the game may read as a line end where the parser reads none.
- The local command `npm run generate:filters`, which runs the logic through Vite and writes a themed `.filter` of each severity and each theme to `outputs/filters/` (21 files, `filtersmith-<theme>-<severity>.filter`), for the test in the game.
- Decided by the owner: the whole licence in the header; the header in plain ASCII and in English; « licence » as the noun in every text the player reads; the problems sent to Filtersmith's issues; `vite` imported by the command without being a dependency of `package.json` ([Generator](technical-choices.md#generator)).
- The tests: each of the 21 files compared with NeverSink's on the text, line by line, without the parser nor the theme; the lines of the header written a second time; 19 trees that don't read back and 10 that hold a line end the parser doesn't read, refused; 1,002 tests in all.
- Code review on Fable 5.2: no high, 2 medium and 5 low recommendations, all applied.

## 4b. Themes

Pull request [#8](https://github.com/sylent-dev/filtersmith/pull/8), merged on 2026-12-19 (model: Fable 5.2; build; 4 pull requests expected for step 4).

- `src/lib/themes/`: the mapping of the styles to the 12 rows (`rows.ts`), the font scale and the beams shared by the three themes (`theme.ts`), one file of colours per theme (`dark-fantasy.ts`, `ink-and-vellum.ts`, `grimoire.ts`), and `applyTheme` (`apply.ts`), which writes a theme on the `Show` blocks of a parsed filter, as [What the theme writes](../specs.md#what-the-theme-writes) says.
- `src/lib/parser/`: the rule lines built by one function that puts the indentation and the space before the value (`buildRule`, `withValues`, `writeValues`); the writers of the values (a size, a colour, a beam, an icon to its text) moved from `base.test.ts` to `style.ts`, so that the test of the base runs the code delivered; `readRarities`, for the text of the gear.
- A rule of the specifications changed, confirmed by the owner: a decorator (a block with `Continue`) gets nothing added by the theme, since the game keeps on an item the actions of every block it went through; the blocks turned off (`#Show`) are themed like the others.
- The tests: every style of the `Show` blocks of the 7 files has a row; each theme on each of the 7 severities changes only the style actions (conditions, `Continue`, `Show`/`Hide` and the order identical before and after), and the themed tree reads back from its text; 837 tests in all.
- Code review on Fable 5.2: no high, 2 medium and 4 low recommendations; 1 to 5 applied, the sixth (the `Hide` blocks keep NeverSink's colours) left to the test in the game of step 4d and to the backlog.

## 4a. Theme decisions

Pull request [#7](https://github.com/sylent-dev/filtersmith/pull/7), merged on 2026-12-19 (model: Opus 5.5; specifications; 4 pull requests expected for step 4).

- On the page of the themes `docs/mockups/theme.html`, drawn from the real data of the base: three themes kept among thirteen (dark fantasy by default, ink and vellum, grimoire), chosen by the player at question 10; the ten others set aside, in the backlog, and every option compared kept on the page, at the owner's request.
- Open questions 2, 3 and 4 settled: the contrasted font scale, the lasting beams for NeverSink's red only, 12 rows and every style of the base mapped to one.
- Every colour written on every block, the rarity of the gear kept in muted tones ([The themes](../specs.md#the-themes)); the border marks of the decorators given up, a way to bring them back in the backlog.

## 3b. Markers and actions

Pull request [#6](https://github.com/sylent-dev/filtersmith/pull/6), merged on 2026-12-19 (model: Fable 5.2; build; 2 pull requests expected for step 3, 2 delivered).

- `src/lib/parser/`: `readValues`, `readMarkers` (`%H8`, `$type->…` as a path of names, `$tier->…`, `!…`), `readFontSize`, `readColour`, `readPlayEffect`, `readMinimapIcon` with the lists and ranges of the official reference, `STYLE_KEYWORDS`, and `listNames`, the exact `Class ==` and `BaseType ==` names of a file (46 classes and 1,422 base types in 1.0.1a) for the validation of step 6b.
- A reader gives nothing for a value the reference or NeverSink doesn't write, rather than a guess: the layout read widely, the values strictly.
- The test of the base reads every marker, style action and name of the 7 files and writes each one back as its text; 315 tests in all.
- Code review on Fable 5.2: no high, 3 medium and 5 low recommendations, all applied.

## 3a. Blocks and round trip

Pull request [#5](https://github.com/sylent-dev/filtersmith/pull/5), merged on 2026-12-19 (model: Fable 5.2; build; 2 pull requests expected for step 3).

- `src/lib/parser/`: a `.filter` text into typed lines and blocks (header `Show`/`Hide`/`#Show`/`#Hide`, conditions, actions, comments, section headers, empty lines, lines not understood kept as they are), and the writer back to text.
- The test of the round trip on each of the 7 base files (identical bytes, tabs and line ends included), with the blocks, the rules and the sections counted on the text without the parser, and the shape NeverSink writes.
- The section titles typed (decided by the owner: robustness first); the keywords as closed lists copied from the official reference; the design in `docs/technical-choices.md` (Parser).
- Code review on Fable 5.2: no high, 3 medium and 4 low recommendations, all applied.

## 2. NeverSink base

Pull request [#4](https://github.com/sylent-dev/filtersmith/pull/4), merged on 2026-12-18 (model: Opus 5.5; build; 1 pull request expected, 1 opened).

- `scripts/update-neversink.ts`, run with Node.js by `npm run update:neversink`, downloads the 7 `.filter` files and the `LICENSE` of a given NeverSink version (a tag or a commit, 1.0.1a first) into `src/lib/base/`, with a `version.json` file; the files committed, their bytes kept as they are.
- Nothing is written before everything is checked (the 7 files, their severity and version, the MIT license), and each error of the update names its cause.
- The README credit updated (the files are now there); the line supporting NeverSink next to the Ko-fi link in `specs.md`; the wireframes moved before the rules of the profile in the roadmap.
- Done when the script, run again on the same version, changes nothing.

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
