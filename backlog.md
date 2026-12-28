# Backlog

What is noted and not being done: an evolving list, read when the next work is chosen (process.md, The backlog), not at every session. When the owner picks an item, it leaves this file and becomes a step of [roadmap.md](roadmap.md).

<!--
One entry per item, in the section of its kind: what it is in one sentence, what it depends on, and the date it was noted. For example:
- The hover of the cards feels slow on a phone. Noted on 2026-11-02.
- A testimonials section. Waits on: at least three testimonials, with the consent to publish them. Noted on 2026-11-02.
-->

## Polish

<!-- Small touches, one small pull request each. -->

- The mark of the decorators that give only a border (the 16 blocks of the waystones of a higher tier, some rares: corrupted, exceptional), lost since the themes write a border on every block (specs.md, What the theme writes): carry it another way, such as a size one step larger written on the decorator, where the block that follows writes none. Depends on: the themes tested in the game (step 4e). Noted on 2026-12-19.

- `npm audit` reports 11 advisories (6 high, 5 moderate) in packages brought by others: `svgo`, `css-select`, `css-what`, `domutils` (by `astro`), `htmlparser2` (by `postcss-html`), `glob` and `minimatch` (by `linkinator`). They run at build or in the checks, on the files of the project, and none reaches the visitors. `npm audit fix` changes nothing more, and `--force` would go back to `astro` 5: they go with the updates of Dependabot. Depends on: their maintainers. Noted on 2026-12-18 (setup), updated on 2026-12-25 (dependency review).

- `scripts/check-island.mjs` (2,444 lines) split by subject in `scripts/island/`, with its repeated steps in one place, so that one subject runs alone in some seconds: tried by the review (12 files, 94 checks, 49 s). Nothing changes for the player. Depends on: the launch. Noted on 2026-12-24 (step 11, `build`, 5).

- The tests of the rules share their tools and their samples (the 7 files read in 15 test files, the plain item written six times, three lists of states that drifted apart), and the rules build their blocks in one place (`own.ts`) instead of seven. The counts written in the tests change with the samples: with an update of the base. Depends on: the launch. Noted on 2026-12-24 (step 11, `lib-filter`, 5 and 6).

- A unit test that passes the items the guides of the tests in the game name (`docs/tests/`) through the generated files, so that an update of the base names the guide to correct: at 1.0.3, three expected results had become wrong without a word. One more test to keep up to date with the guides. Depends on: nothing. Noted on 2026-12-25 (review of step 11b).

- A command that compares two versions of NeverSink's base (`npm run compare:base -- <Git reference of the former base>`): the blocks gone, new, moved, turned on or off, the names each line gains and loses, then what the items of the blocks touched see in the generated files of both, with their class in the game. Its output goes in the pull request of each update, instead of a measure written again each time: at 1.0.3a, the one of Claude Code missed a key that changed rows. About a hundred lines, run by hand, nothing in the CI. Depends on: nothing. Noted on 2026-12-28 (review of step 17).

- The small points of the quality review done nowhere, which change nothing for the player: the shadow of the `h1` written in three pages, the outline of the focus written four times, `stroke="#ffffff"` in `cubes.astro` where `--color-text` exists (`pages`, 5); the redirect pages found the same way in three scripts (`check-overflow.mjs`, `check-urls.mjs`, `sitemap.mjs`), and `ssrLoadModule`, which Vite plans to remove, written 14 times instead of once in `withVite` (`build`, 9). Depends on: the launch. Noted on 2026-12-26 (step 12).

- A check of the weight of the first load, on a phone and on a laptop, in `scripts/check-overflow.mjs`, which already opens every page: it fails over the budget of 300 KB (`specs.md`, Constraints; 176 KB and 254 KB on 2026-12-28; the larger screens may go over, accepted by the owner). Twice the weight was more than thought, and a measure by hand alone said so (the lessons of 2026-12-23 and 2026-12-24). Goes to the website template too. Depends on: nothing. Noted on 2026-12-28 (first retrospective).

- An item of two bases (9 French names) reads « Chain Vestments or Mail Vestments » in the list and in the header of the file, and « Chain Vestments / Mail Vestments » under the button and in the preview: proposed, « or » under the button, which sends back to the list, and « / » kept in the preview, where a long name shrinks, and written in `specs.md`. Depends on: the owner's choice of the text. Noted on 2026-12-26 (step 12; quality review, `island`, 9).

## Edge cases

<!-- Cases at the margin that need thought before a pull request. -->

- A pasted « Casque cassis runeforgé » makes `Gladiatorial Helm` stand out as the base it is made from, not `Cassis Helm`: the two runeforged helmets have one English name in the game, and `plainBase` reads the base in it. No runeforged item was ever seen to drop. Depends on: nothing. Noted on 2026-12-27 (code review of step 14c-2).

- The `Hide` blocks keep NeverSink's colours (specs.md, From NeverSink's styles to the rows): if the game draws a hidden item with them while the player holds the highlight key, give the `Hide` blocks of a row the colours of the theme, without touching their size, or write the limit in `specs.md`. Depends on: the test in the game (step 4e). Noted on 2026-12-19 (review of step 4b).

## Features

<!-- New pages, sections or behaviors for a later cycle. -->

- More themes beside the three of the V1, chosen on the questionnaire, each one file of colours in `src/lib/themes/`: the ten set aside on the page of the themes (`docs/mockups/theme.html`: slate, moss, ember, frost, royal velvet, neon, inferno, signal, abyss, phosphor), or new ones. Each costs its test in the game, and again after each update of the base. Depends on: the three themes of the V1 tested in the game (step 4e); the players' feedback. Noted on 2026-12-18 (brief), updated on 2026-12-19.
- A warning next to the download when a file of the base no longer holds one of the three places of the rule that hides (a category NeverSink renamed): nothing more is hidden there, and today only the tests and the local command say so (`countPlaces`, `src/lib/rules/hide.ts`), where a name left out of a rule is said on the page. Depends on: step 10c (the warnings next to the download); a change of `specs.md` (Generation pipeline, step 6). Noted on 2026-12-21 (review of step 6b-2).
- Your items from a client in another language than English and French (German, Spanish, Portuguese, Russian, Japanese, Korean, Chinese, Thai: the 8 other languages of Exiled Exchange 2), each about 125 KB more of the table of the bases, loaded only for its language. Depends on: step 6d; the players' feedback. Noted on 2026-12-22 (step 6d).
- Your items for the kinds refused in the V1, the uncut gems, the waystones and the tablets, whose level or tier matters: decide what stands out (this level or tier alone, or this one and above), as NeverSink already tiers them. Depends on: step 6d; the players' feedback. Noted on 2026-12-22 (step 6d).
- A profile shareable by link: the `Profile` encoded in the URL, so that a player sends their settings or finds them again after a patch. Depends on: the `Profile` serialisable to JSON (step 6a); the length of the URL. Noted on 2026-12-18 (brief).
- The filters made from a build file: the player drops a `.build` file (the format of the Build Planner of the game, exported by Mobalytics, Maxroll, poe.ninja and the converters of Path of Building) and gets the pack, or the one filter, that suits it, without answering the questions of the character: the class, the weapons and the family of armour read from its skills and its inventory slots, the bases and the uniques it names made to stand out, and, when the file gives them by level, what changes from one stage of the pack to the next. To announce in a « What’s next » of the site. Depends on: the V1 online; what the files really hold for the gear (often hints in words, not bases), to measure first on the corpus of [Pathweaver](https://pathweaver.sylent.tools), whose reader of the format (`crates/build-file`, Rust, AGPL) could be used here if its licence, which is the owner’s to give, and its weight allow it. Noted on 2026-12-23 (the owner).
- Content pages: guides, a gallery of the themes, notes of the updates of the base after each patch; the structure drawn in Excalidraw first (process.md, Structure). Depends on: the V1 online. Noted on 2026-12-18 (brief).

## Large works

<!-- Works of several cycles, or that change the structure. -->

- A filter of Filtersmith's own, independent of NeverSink's: its own lists of the items and of their tiers, built from the data of the game and the prices of the market, and followed at every patch. Today the base is NeverSink's (decided by the owner on 2026-12-18): its tiering is years of work, and NeverSink updates it within hours of a patch (five versions in the first week of the 1.0). Worth it only if NeverSink stops updating the filter or changes its markers beyond repair. Depends on: a source of the item data and of the prices; a large, lasting work. Noted on 2026-12-18 (step 2).
- The console: the filter sent to the player's pathofexile.com account, the only way for a console player to use it, through the OAuth of Grinding Gear Games; a server or a client flow to design, and the terms of the API to read first (docs/external-services.md). Depends on: the access to the OAuth of GGG; it may break the « no server » rule. Noted on 2026-12-18 (brief).
- Stricter lint rules, as in ts-sveltekit-agni: typescript-eslint `strictTypeChecked` and `stylisticTypeChecked` with the type information, `switch-exhaustiveness-check`, `no-unsafe-type-assertion`, an exception always one line with its reason, `--max-warnings 0`. Useful for the logic of `src/lib/`, where a quiet mistake breaks a filter; it costs a few rules to tune. Depends on: the owner's choice, before step 3 ideally. Noted on 2026-12-18 (setup).
- The method of the template lacks what the shared `refactoring-pass` skill needs, while `roadmap.md` plans refactoring (Models, step 11) and `CLAUDE.md` holds retrospectives « like the refactoring »: the rule of `CLAUDE.md`, Development, to refactor what the change touches before each commit; a Priorities section in `.claude/agents/code-reviewer.md` (the levels of a finding, read from its consequence); `docs/code-quality.md`, the rules of the code and its Refactoring section (the checks to run after each commit); and critical code in `CLAUDE.md`, Code review (a review run again, a test per fix, until no high or medium finding is left), which only `roadmap.md` (Models) names today. `rust-desktop-template` has all four, written for Rust: the rules for Astro, TypeScript and CSS are the owner's to choose, not copied. Until then, the skill stops at its Needs. Depends on: the owner's choice of the rules of the code. Noted on 2026-12-09 (prompt audit).

## Waiting on others

<!-- What depends on someone else than the owner and Claude Code; say on whom and on what. -->

- TypeScript 7: updated by hand, since Dependabot now ignores this major, with `typescript-eslint`, `@astrojs/check` (or what replaces `astro check`) and `@astrojs/svelte` in one `build` pull request; the lint commands may change. Depends on: these three accepting TypeScript 7 in their peer dependencies ([typescript-eslint, 13457](https://github.com/typescript-eslint/typescript-eslint/issues/13457)). Noted on 2026-12-25 (dependency review).

- `Runemastered Torment Jacket`, which the patch 1.0.1 renamed, still in the table of the bases: run `npm run update:bases -- latest` again once Exiled Exchange 2 has the patch; the lists of `src/lib/items/bases.test.ts` follow. Without effect meanwhile: no item copied in the game bears this name, and the new one, `Runemastered Reckoner Jacket`, is read. Depends on: Exiled Exchange 2, whose items haven't changed since 2026-12-17. Noted on 2026-12-25 (step 11b), updated on 2026-12-27 (step 14c-1).

## Explorations kept

<!-- Exploration branches kept unmerged, and why. -->
