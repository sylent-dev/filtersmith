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

- `npm audit` reports 17 advisories (16 moderate, 1 critical) in the packages inherited from the template, all fixable by `npm audit fix`: `astro` (an XSS through dynamic tag names, an image endpoint of `@astrojs/node`, which the site doesn't use), and, in the development tools only, `cross-spawn` (critical, on Windows), `minimatch`, `glob`, `semver`, `css-what`. Update them through the Dependabot pull requests or one `build` pull request, with `npm run check`. Depends on: nothing. Noted on 2026-12-18 (setup).

## Edge cases

<!-- Cases at the margin that need thought before a pull request. -->

- The `Hide` blocks keep NeverSink's colours (specs.md, From NeverSink's styles to the rows): if the game draws a hidden item with them while the player holds the highlight key, give the `Hide` blocks of a row the colours of the theme, without touching their size, or write the limit in `specs.md`. Depends on: the test in the game (step 4e). Noted on 2026-12-19 (review of step 4b).
- Your items: NeverSink's 21 names that Exiled Exchange 2 doesn't have (`Gold`, `Alchemy Shard`…) are in English alone in the table, so a French client that pastes one (`Or`) reads “This base isn't known yet (a patch?)”, which is wrong: give them their French name by hand, or a reason of their own. Depends on: step 10e (the texts of the field); the French names, copied in the game. Noted on 2026-12-22 (step 6d-3a).

## Features

<!-- New pages, sections or behaviors for a later cycle. -->

- More themes beside the three of the V1, chosen on the questionnaire, each one file of colours in `src/lib/themes/`: the ten set aside on the page of the themes (`docs/mockups/theme.html`: slate, moss, ember, frost, royal velvet, neon, inferno, signal, abyss, phosphor), or new ones. Each costs its test in the game, and again after each update of the base. Depends on: the three themes of the V1 tested in the game (step 4e); the players' feedback. Noted on 2026-12-18 (brief), updated on 2026-12-19.
- A warning next to the download when a file of the base no longer holds one of the three places of the rule that hides (a category NeverSink renamed): nothing more is hidden there, and today only the tests and the local command say so (`countPlaces`, `src/lib/rules/hide.ts`), where a name left out of a rule is said on the page. Depends on: step 10c (the warnings next to the download); a change of `specs.md` (Generation pipeline, step 6). Noted on 2026-12-21 (review of step 6b-2).
- Your items from a client in another language than English and French (German, Spanish, Portuguese, Russian, Japanese, Korean, Chinese, Thai: the 8 other languages of Exiled Exchange 2), each about 125 KB more of the table of the bases, loaded only for its language. Depends on: step 6d; the players' feedback. Noted on 2026-12-22 (step 6d).
- Your items for the kinds refused in the V1, the uncut gems, the waystones and the tablets, whose level or tier matters: decide what stands out (this level or tier alone, or this one and above), as NeverSink already tiers them. Depends on: step 6d; the players' feedback. Noted on 2026-12-22 (step 6d).
- A profile shareable by link: the `Profile` encoded in the URL, so that a player sends their settings or finds them again after a patch. Depends on: the `Profile` serialisable to JSON (step 6a); the length of the URL. Noted on 2026-12-18 (brief).
- The filters made from a build file: the player drops a `.build` file (the format of the Build Planner of the game, exported by Mobalytics, Maxroll, poe.ninja and the converters of Path of Building) and gets the pack, or the one filter, that suits it, without answering the questions of the character: the class, the weapons and the family of armour read from its skills and its inventory slots, the bases and the uniques it names made to stand out, and, when the file gives them by level, what changes from one stage of the pack to the next. To announce in a « What’s next » of the site. Depends on: the V1 online; what the files really hold for the gear (often hints in words, not bases), to measure first on the corpus of [Pathweaver](https://pathweaver.sylent.tools), whose reader of the format (`crates/build-file`, Rust, AGPL) could be used here if its licence, which is the owner’s to give, and its weight allow it. Noted on 2026-12-23 (the owner).
- A prompt to copy in the install guide, for an AI agent that can reach the files of the computer (Claude Code, Codex…): it unzips the pack and puts the six filters in the folder of the game while the player plays, who then only picks one in the options (idea of the owner, who had it done that way on 2026-12-24). A static text with « Copy »: nothing runs on the site. To settle: its place (« Your system » is a choice of three systems, which this isn’t), its name (« AI agent » says who can use it), and a short text the player can read whole, which lets the agent replace the files of Filtersmith alone and delete nothing. Depends on: a mock-up; the prompt tried on Windows and Linux. Noted on 2026-12-24.
- A button « Install in my game folder », for the same need without an AI: the browser asks for the folder once, then writes the six filters there (`showDirectoryPicker`, File System Access API; Chromium browsers on a computer, neither Firefox nor Safari, which keep the archive). Depends on: a test that the browsers accept `Documents\My Games\Path of Exile 2` and the folder of Steam on Linux, which their documentation doesn’t say (read on 2026-12-24); how the permission comes back at the next visit; a mock-up. Noted on 2026-12-24.
- Content pages: guides, a gallery of the themes, notes of the updates of the base after each patch; the structure drawn in Excalidraw first (process.md, Structure). Depends on: the V1 online. Noted on 2026-12-18 (brief).

## Large works

<!-- Works of several cycles, or that change the structure. -->

- A filter of Filtersmith's own, independent of NeverSink's: its own lists of the items and of their tiers, built from the data of the game and the prices of the market, and followed at every patch. Today the base is NeverSink's (decided by the owner on 2026-12-18): its tiering is years of work, and NeverSink updates it within hours of a patch (five versions in the first week of the 1.0). Worth it only if NeverSink stops updating the filter or changes its markers beyond repair. Depends on: a source of the item data and of the prices; a large, lasting work. Noted on 2026-12-18 (step 2).
- The console: the filter sent to the player's pathofexile.com account, the only way for a console player to use it, through the OAuth of Grinding Gear Games; a server or a client flow to design, and the terms of the API to read first (docs/external-services.md). Depends on: the access to the OAuth of GGG; it may break the « no server » rule. Noted on 2026-12-18 (brief).
- Stricter lint rules, as in ts-sveltekit-agni: typescript-eslint `strictTypeChecked` and `stylisticTypeChecked` with the type information, `switch-exhaustiveness-check`, `no-unsafe-type-assertion`, an exception always one line with its reason, `--max-warnings 0`. Useful for the logic of `src/lib/`, where a quiet mistake breaks a filter; it costs a few rules to tune. Depends on: the owner's choice, before step 3 ideally. Noted on 2026-12-18 (setup).
- The method of the template lacks what the shared `refactoring-pass` skill needs, while `roadmap.md` plans refactoring (Models, step 11) and `CLAUDE.md` holds retrospectives « like the refactoring »: the rule of `CLAUDE.md`, Development, to refactor what the change touches before each commit; a Priorities section in `.claude/agents/code-reviewer.md` (the levels of a finding, read from its consequence); `docs/code-quality.md`, the rules of the code and its Refactoring section (the checks to run after each commit); and critical code in `CLAUDE.md`, Code review (a review run again, a test per fix, until no high or medium finding is left), which only `roadmap.md` (Models) names today. `rust-desktop-template` has all four, written for Rust: the rules for Astro, TypeScript and CSS are the owner's to choose, not copied. Until then, the skill stops at its Needs. Depends on: the owner's choice of the rules of the code. Noted on 2026-12-09 (prompt audit).

## Waiting on others

<!-- What depends on someone else than the owner and Claude Code; say on whom and on what. -->

## Explorations kept

<!-- Exploration branches kept unmerged, and why. -->
