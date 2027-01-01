# Filtersmith

> Your Path of Exile 2 loot filter in a minute. Pick up what matters.

Filtersmith is a static website that generates a personalised **loot filter for Path of Exile 2** from a short questionnaire: where the character plays, its weapons and defence, trade or solo self-found, crafting, and how strict the filter should be. The player sees a live preview, then downloads their filters, one `.filter` file for each stage of the game, to load in the game. The filter is built on top of [NeverSink's filter for PoE2](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2), with muted themes close to the mood of the game (« dark fantasy » by default) instead of the bright default colours.

Everything runs in the browser: no server, no account. The interface is in English first, then in French; the item names stay in English in the filter, as the game expects. The site will live at [filtersmith.sylent.tools](https://filtersmith.sylent.tools); it is in development (see the [roadmap](roadmap.md)).

Filtersmith is not an official tool of Grinding Gear Games or of NeverSink, and is not endorsed by them.

## Stack

| Part | Choice | Version |
|---|---|---|
| Static site | [Astro](https://astro.build/), static output, hosted on GitHub Pages | 7 |
| Interactive island (questionnaire, preview, download) | [Svelte](https://svelte.dev/) 5 with runes, through [`@astrojs/svelte`](https://docs.astro.build/en/guides/integrations-guide/svelte/), `client:load` | Svelte 5, `@astrojs/svelte` 9 |
| Language | TypeScript, strict; the business logic in `src/lib/`, plain TypeScript with no Svelte dependency | 6 |
| Unit tests | [Vitest](https://vitest.dev/) | 5 |
| Checks | Prettier, ESLint, Stylelint, `astro check`, `svelte-check`, linkinator, Playwright (page width and weight) | Prettier 3, ESLint 10, Stylelint 18 |
| Runtime | Node.js, npm | 24 LTS |

The reasons for each choice are in [docs/technical-choices.md](docs/technical-choices.md).

## Project documents

| File | Content |
|---|---|
| [specs.md](specs.md) | What the site does: the questionnaire, the theme, the generation of the filter, the tests, the open questions. |
| [roadmap.md](roadmap.md) | The steps of the first version, one pull request each, and the model recommended for each. |
| [backlog.md](backlog.md) | What is noted for later: more themes, a shareable profile link, the console, content pages. |
| [process.md](process.md) | How the site goes from an idea to online, and keeps growing. |
| [docs/](docs/) | Technical choices, branding, external services, lessons, the shared agents' facts. |
| [CLAUDE.md](CLAUDE.md) | The rules of the project, for Claude Code and for anyone contributing. |

The project was made from [ts-astro-static-website-template](https://github.com/sylent-dev/ts-astro-static-website-template), whose conventions and process it keeps.

## Requirements

- Node.js 24 or later (see `.nvmrc`), npm
- Python 3, for the skills (wireframes and mock-up server)
- Firefox, for the headless screenshots of the mock-up

## Development

```sh
npm ci
npx playwright install --only-shell chromium   # once, for the width check
npm run dev            # http://localhost:4321
npm test               # unit tests of src/lib/ (Vitest)
npm run lint           # astro check, svelte-check, ESLint, Stylelint
npm run check          # format, lint, tests, build, links and addresses, width and weight of the pages, the tool in a browser
npm run brand:images   # favicon and preview card, from src/assets/brand/
npm run update:neversink -- latest   # NeverSink's base at its latest release (or a tag, a commit)
npm run update:bases -- latest       # the names of the bases, English and French, from Exiled Exchange 2 (or a commit) and the RePoE fork
npm run compare:base -- main         # what this update changes, block by block and item by item
npm run generate:filters             # every theme at every loot level, to outputs/filters/, for the test in the game
npm run generate:filters -- '{"weapons":["bow","quiver"],"defences":["evasion"]}'   # the same files with the rules of a build
```

Every command is described in [docs/technical-choices.md](docs/technical-choices.md#commands).

## Deployment

Every merge into `main` deploys the site to GitHub Pages (`.github/workflows/deploy.yml`). The site is online at [filtersmith.sylent.tools](https://filtersmith.sylent.tools/), the custom domain set in the Pages settings.

## Credits

The loot filter is built on [NeverSink's filter for Path of Exile 2](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2), by NeverSink, released under the MIT license. Its 7 files and its [`LICENSE`](src/lib/base/LICENSE) are in [`src/lib/base/`](src/lib/base/), with the version used in `version.json`, downloaded by `npm run update:neversink -- <version>`; every generated `.filter` holds the credit and the whole license in its header.

The names of the bases with which an item pasted by the player is read come from the items of [Exiled Exchange 2](https://github.com/Kvan7/Exiled-Exchange-2), released under the MIT license: the table generated from them, and its [`LICENSE`](src/lib/items/exiled-exchange-2/LICENSE), are in [`src/lib/items/exiled-exchange-2/`](src/lib/items/exiled-exchange-2/), downloaded by `npm run update:bases -- <commit>`; their French names, and the newest bases, come from the files of the game exported by the [RePoE fork](https://github.com/repoe-fork/poe2), under the MIT license too ([`LICENSE.txt`](src/lib/items/repoe-fork/LICENSE.txt)); the file the browser loads holds both licenses. The names themselves are those of the game.

Path of Exile is a trademark of Grinding Gear Games. Filtersmith is a fan project, not affiliated with Grinding Gear Games.

## License

The code is under the [MIT license](LICENSE).

The brand isn't ([LICENSE-BRAND.md](LICENSE-BRAND.md)): no right to the name « Filtersmith » or to its logo as a trademark is granted, so that a modified version takes another name and another logo. The drawing of the logo may be shared unchanged, for a non-commercial purpose only, under [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/).
