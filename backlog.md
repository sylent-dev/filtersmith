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

## Features

<!-- New pages, sections or behaviors for a later cycle. -->

- More themes beside the three of the V1, chosen on the questionnaire, each one file of colours in `src/lib/themes/`: the ten set aside on the page of the themes (`docs/mockups/theme.html`: slate, moss, ember, frost, royal velvet, neon, inferno, signal, abyss, phosphor), or new ones. Each costs its test in the game, and again after each update of the base. Depends on: the three themes of the V1 tested in the game (step 4e); the players' feedback. Noted on 2026-12-18 (brief), updated on 2026-12-19.
- A profile shareable by link: the `Profile` encoded in the URL, so that a player sends their settings or finds them again after a patch. Depends on: the `Profile` serialisable to JSON (step 6a); the length of the URL. Noted on 2026-12-18 (brief).
- Content pages: guides, a gallery of the themes, notes of the updates of the base after each patch; the structure drawn in Excalidraw first (process.md, Structure). Depends on: the V1 online. Noted on 2026-12-18 (brief).
- **An item pasted by the player** (idea of the owner, 2026-12-20, who holds it necessary: the customisation the players ask for, kept simple): a field at the end of the questionnaire, before the download, where the player pastes the text of an item copied in the game; the site checks it as it is typed (the class and the base type found among the exact names of the base, `listNames`) and adds a rule that makes the item stand out in every file of the pack. To settle: what « stand out » draws (a row of the themes, a beam, an icon: mock-up); the text copied by a client in another language than English (the owner's is in French), whose names the base doesn't hold; a unique, which a filter can't tell from the other items of its base; a magic item, whose base type sits inside its name; several items and how to remove one; where the list is kept in the `Profile`. Depends on: step 6b (the validation of the names and the blocks added at the top), step 4e (what the game copies, and the names a French client gives). Noted on 2026-12-20.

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
