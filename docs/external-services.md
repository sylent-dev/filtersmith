# External services

The external services of the site, their limits and terms of use, and the risks the owner accepts, with their date. Check them again before relying on a figure, since the terms change.

## GitHub Pages (hosting)

Source: [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), checked on 2026-10-27.

| Limit | Value |
|---|---|
| Published site size | 1 GB maximum |
| Source repository | 1 GB recommended |
| Bandwidth | 100 GB per month (soft limit) |
| Builds | 10 per hour (soft limit), not applied to a custom GitHub Actions workflow |
| Deployment | Times out after 10 minutes |

- No server-side code and no server-side redirects: the redirects are static pages (`src/pages/3xx.astro`).
- Not for sensitive transactions (passwords, credit card numbers).
- **Commercial use**: GitHub Pages « is not intended for or allowed to be used as a free web-hosting service to run your online business, e-commerce site, or any other website that is primarily directed at either facilitating commercial transactions or providing commercial software as a service (SaaS) ». A showcase site with no sale and no payment is a gray area, tolerated in practice. If GitHub ever suspended the site, the static build moves to Cloudflare Pages or Netlify (free plans that allow commercial use) in a few minutes, then the DNS records change. Record here whether the owner accepts this risk, with the date.
- On a free account, the repository must be public for GitHub Pages and for the rulesets that protect `main`.
- GitHub Pages logs the IP address of each visitor for security purposes ([GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages), as read for exile-market.sylent.tools on 2026-11-30): the legal notice says it, with a link to the GitHub General Privacy Statement.

For Filtersmith: no sale, no payment, no account; a free fan tool. The commercial-use clause doesn't apply (noted on 2026-12-18).

## NeverSink's filter for PoE2 (data source)

Source: [NeverSinkDev/NeverSink-Filter-for-PoE2](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2), version 1.0.1a examined on 2026-12-18, 1.0.3 used from 2026-12-25, 1.0.3a since 2026-12-28.

- **License MIT**: the files may be copied, modified and published, provided the copyright and license notice is kept. Filtersmith keeps NeverSink's `LICENSE` next to the files, the credit in the README and on the site, and the notice in the header of every generated `.filter` (specs.md, The NeverSink base).
- **What NeverSink advises**, in the README of the repository (read on 2026-12-20, at its commit `fa17bd4` of 2025-01-16, written during the early access): « 7 levels of strictness ranging from soft to uber-plus-strict (semi-strict is recommended for beginners) » and « Very Strict or above should not be used while leveling, unless you're twinked out in leveling gear ». The loot levels the pack suggests rest on these two sentences (specs.md, The pack of filters); the README isn't copied into the project, so read it again when the base is updated (unchanged at 1.0.3a).
- The files are downloaded by a script of the project (`npm run update:neversink`, through the GitHub API, unauthenticated: 60 requests an hour, the script uses one or two) and committed, with their version: the site never loads them from GitHub at run time, so a change or an outage of that repository doesn't break the site.
- **Risk**: the item names change with the patches of the game (1.0.0c renamed three currencies); until the base is updated, a generated filter may miss new items. The update script and the tests of the names keep the delay short.

## Exiled Exchange 2 (names of the bases)

Source: [Kvan7/Exiled-Exchange-2](https://github.com/Kvan7/Exiled-Exchange-2), its items of each language (`renderer/public/data/<language>/items.ndjson`), examined on 2026-12-22 at its commit `66029a3` of 2026-12-17, with the data of Path of Exile 2 1.0 (specs.md, Your items).

- **License MIT**, like NeverSink's filter: the table of the bases Filtersmith generates from it keeps its credit and its licence next to the generated file. The names themselves are the game's (Grinding Gear Games): the table holds only names, no image, no text of an item.
- **What it gives**: one line per item of the game in the language, with its name there and its English name (`refName`): 4,574 lines in English and in French at that commit (2,635 items, 1,025 gems, 914 uniques, each unique with its base). The lines without `refName` are 14 uniques without any name, in both languages, not released (measured at step 6d-2). Its French names are those of the game before its patch 1.0.1: the table takes them from the RePoE fork since 2026-12-27 ([below](#repoe-fork-french-names-prefixes-and-suffixes-of-the-game)), and from here only for a base the fork doesn't have. It lacks 26 base types NeverSink names at 1.0.3a (`Gold`, `Alchemy Shard`…), which the table adds from his files. Kept: the items, in English and French; the 8 other languages it holds are in the backlog.
- **Weight**: 156 KB for the table (2,713 bases at 1.0.3a, English and French), 31.5 KB compressed, loaded only for a player who enters the field of the items or comes back with some.
- **Updated** after a patch of the game, within days or more (its data of 1.0 since 2026-12-11, the kinds of shields told apart on 2026-12-17; nothing for the patch 1.0.1 on 2026-12-27); also used by the owner's other project, [rust-exile-market](https://github.com/sylent-dev/rust-exile-market) (its `docs/game-data.md`).
- The file is generated by a command of the project and committed, as NeverSink's base: the site never loads it from GitHub at run time.
- **Risk**: in the days after a patch, a new base is missing from the table, and the field refuses it (“This base isn’t known yet…”) until the table is generated again; a base renamed by a patch keeps its former name in a list saved on the player's device, which the next generation of the table must catch (step 6d-3).

## RePoE fork (French names, prefixes and suffixes of the game)

Source: [repoe-fork/poe2](https://github.com/repoe-fork/poe2), the data exported from the files of Path of Exile 2: its modifiers and its bases in English and in French (`data/mods.json`, `data/base_items.json`, and the same in `data/French/`), read on 2026-12-22 at its commit `789d4e6`, the export of the game 1.0.0.5.3 (`exported-version.txt`), then on 2026-12-27 at `a81cb43`, the game 1.0.1.2.2. Also used by the owner's other project, [rust-exile-market](https://github.com/sylent-dev/rust-exile-market).

- **License MIT** (`LICENSE.txt`, a notice without a name of holder). Filtersmith **redistributes the French names of the bases of its table, and the two names of the 39 bases it adds, nothing else** (accepted by the owner on 2026-12-27; until then, nothing was): the notice is in the file the browser loads and in `src/lib/items/repoe-fork/LICENSE.txt`, the credit on the site. Exiled Exchange 2 keeps its notice in the same file and its credit in the README; the pages no longer name it (decided by the owner on 2026-12-27: it competes with their Exile Market, and the MIT licence asks for the notice alone). The rest is downloaded by `npm run update:bases` to check the table, then dropped. The names themselves are the game's.
- **The French names**: `data/base_items.json` and `data/French/base_items.json` hold the same 5,957 bases, matched by their id. Between the exports of 1.0.0.5.3 and 1.0.1.2.2, the game translated 70 bases of the table it left in English (`Dark Blade`, « Lame sombre », seen by the owner in their French client on 2026-12-27) and renamed 10 (`Clamping Trap`, « Piège à mâchoires » then « Piège mordant », the former name going to `Jaw Trap`); at 1.0.0.5.3, every French name of Exiled Exchange 2 was the fork's.
- **What it gives**: the name of each prefix and suffix as the game writes it on an item, in each gender and number in French (`<if:MS>{Corsé}<elif:FS>{Corsée}…`), with its spawn weights; the tags of each base. The check of step 6d-2 (`src/lib/items/affixes.ts`) writes every name a magic item of the table can have with one affix of its domain that rolls on its tags, and those with two where the reading could differ, reads each back as the site does, and stops the update on one read as another base: 259,731 names in English and 442,923 in French at that commit, each read as its base. It also stops on data that look degraded (fewer than 1,800 forms in English or 3,000 in French, against 2,181 and 3,644; fewer than 40 % of the prefixes and suffixes of the equipment with a positive weight, against 1,590 of 2,703; fewer than 200,000 names written in English or 350,000 in French; a base of the equipment or a flask with no prefix or no suffix that rolls on it, where each has both today; more than 500 French forms written as an English one, against 334; a base without tags, or more than five magic bases the fork doesn't know). Up to five, it goes on and prints them, their magic names unchecked (decided by the owner on 2026-12-24): the fork and Exiled Exchange 2 are never at the same patch the same day. At 1.0.3 of NeverSink's base, one: `Runemastered Torment Jacket`, which the patch 1.0.1 renamed `Runemastered Reckoner Jacket` (the same key, `FourBodyDexInt11VerisiumUnique1`, in the fork at `789d4e6`, the game 1.0.0.5.3, and at `a81cb43`, the game 1.0.1.2.2). The late one is Exiled Exchange 2, whose items haven't changed since `66029a3` (2026-12-17). The former name stays in the table until it has the patch (decided by the owner on 2026-12-25): no item copied in the game bears it any more; the new one is taken from the fork since 2026-12-27.
- **Weight**: about 50 MB downloaded at each update of the table (two files of modifiers of 15 MB, two of bases of 9 MB), never by the site.
- **Updated** at each patch of the game, often within a day (the export of 1.0.0.5.3 on 2026-12-22; all its languages since that day).
- **Risk**: a change of the shape of its files stops the update with a message that names the file, until the check reads them; the fork stopped, the check would run on its last export, or be left out of the update by a decision of the owner, and the French names would stay those of that export.

## Path of Exile 2 (Grinding Gear Games)

- Filtersmith is a fan project: it names the game and generates files for it, but uses no API and no account; the images of the game it shows are below. The site states that it is not affiliated with Grinding Gear Games, and that Path of Exile is their trademark.
- **The images of the game on the site**: asked by the owner on 2026-12-23, as on Pathweaver, where they accepted the same risk on 2026-11-16 (its `docs/game-data.md`: no policy allows it, but the guide sites and databases use far more of this art, and Grinding Gear Games lets them). What the terms say, read on 2026-12-23: the [terms of use](https://www.pathofexile.com/legal/terms-of-use-and-privacy-policy) count « all graphics, logos, text, images and all other elements » among their rights (clause 4), give a licence for a « personal and non-commercial use » (clause 6), and forbid to « adapt, reproduce, store, distribute, print, display, publish » them without their prior written approval (clause 7a); the [developer documentation](https://www.pathofexile.com/developer/docs) adds: « we cannot allow our Intellectual Property to be used to generate commercial revenue ». **The point that differs here: the Ko-fi link of the page**; no image stands near it, nothing is sold or unlocked. **Accepted for Filtersmith by the owner on 2026-12-23**, the Ko-fi link included: many third-party tools use these images without a word from Grinding Gear Games, some of them selling subscriptions, while Filtersmith sells nothing and only takes donations. The way out, if Grinding Gear Games asks: the images are removed, and the icons drawn at step 7a (Git history) take their place. Sources and notice: [NOTICE.md](../src/assets/game/NOTICE.md). Read by Claude Code, not by a lawyer.
- **The systems of the game** (read on 2026-12-23): Windows, a Mac client since the 1.0 (macOS 13 or later, Apple M1 Pro or later: the [Steam page](https://store.steampowered.com/app/2694490/Path_of_Exile_2/)), and the Steam Deck « fully supported » ([FAQ of the 1.0](https://pathofexile2.com/news/93)). The folder of the filters: known on Windows; on Linux with Steam, read on the owner's computer; **on the Mac client, written nowhere** by Grinding Gear Games, so the guide sends to the folder button of the game and gives no path.
- The same documentation asks every public tool to show, in a visible place, a form of « This product isn't affiliated with or endorsed by Grinding Gear Games in any way. »: the footer of the site and the header of each file do.
- The console (out of the V1) would need the OAuth of pathofexile.com, whose terms are to be read before that step (backlog.md).

## Legal notice

The same choices as on the owner's other site, exile-market.sylent.tools (owner, 2026-12-18), whose `docs/external-services.md` (Legal notice) reads the law of 21 June 2004 (LCEN) on Légifrance, consolidated text read on 2026-11-06.

- **Chosen (owner, 2026-12-24): article 1-1, II**, the notice of exile-market as it is online: a publisher « à titre non professionnel » stays anonymous and names only the host, which holds their identity. The issues on GitHub are the contact.
- **Its condition**: it holds for a non-professional site; for a professional one, article 1-1, I asks for the identity, the address and the registration number of the publisher. Read by Claude Code, not by a lawyer.
- **Replaced on 2026-12-24**: the professional notice (article 1-1, I) chosen on 2026-12-18 and put on the preview by pull request [#34](https://github.com/sylent-dev/filtersmith/pull/34), with the domiciliation address and the SIRET. Its words are in the history of `src/content/legal.json`, to take back if the site becomes professional.
- **The donation link** stays with this notice, as on exile-market (owner, 2026-12-24); it was tied to the professional one until then.
- **Accepted (owner, 2026-11-06, for sylent.art and exile-market): the phone number of the host**. GitHub's own pages publish none; the notice uses +1 877 448 4820, the number given for GitHub by third-party records ([datarequests.org](https://www.datarequests.org/db/github.json)), public but without an official source.

## Ko-fi (donations)

The owner's page [ko-fi.com/sylentdev](https://ko-fi.com/sylentdev), shared with exile-market (chosen there on 2026-11-14; owner, 2026-12-18 for Filtersmith).

- Shown under the name « Sylent », paid through Stripe alone: the donors see neither the owner's legal name nor their personal email address. Ko-fi takes no fee on one-off donations; Stripe takes its card fee.
- **For this site**: a plain link, without a Ko-fi script, button image or widget, so the site loads nothing from Ko-fi and sends it nothing before the click; the notice of the visit counter stays true.
- NeverSink's MIT license allows a use that brings revenue; the risk is one of image, not of law (specs.md, open question 19).

## Discord (the community)

The server « Sylent », the owner's server for their tools of Path of Exile 2, the same as on exile-market.sylent.tools, whose `docs/external-services.md` (Discord) reads its [brand guidelines](https://discord.com/branding) on 2026-11-28.

- **The invite** `https://discord.gg/ACYSWVZsV9` never expires and opens the channel `#fs-help`, the one of Filtersmith (made by the owner, checked on 2026-12-27 on the public address of the invite). It replaces the one of `#em-help`, the channel of Exile Market. If it is deleted, the two links of the page lead nowhere, and no check sees it (linkinator skips the links to other sites).
- **The logo**: « Feel free to use our logo in color, black or white », and « Please do not edit, change, distort, recolor, or reconfigure the Discord logo »: black and whole on a cream square of the site. Its drawing comes from Simple Icons (CC0).
- **For this site**: a plain link, without a widget nor a call to its API: nothing is loaded from Discord nor sent to it before the click.

## GoatCounter (visit counter)

Sources, read on 2026-12-18: [home page and pricing](https://www.goatcounter.com/), [terms](https://www.goatcounter.com/help/terms) (dated 2020-01-16), [privacy](https://www.goatcounter.com/help/privacy) (dated 2025-06-08), [GDPR](https://www.goatcounter.com/help/gdpr), [events](https://www.goatcounter.com/help/events); the CNIL on [audience measurement exempt from consent](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience) (dated 2025-07-04).

| Point | Value |
|---|---|
| Plan | Free « for reasonable public usage »: a personal site is fine, millions of page views a day are not. No commercial clause, no attribution required; donations optional (GitHub Sponsors). |
| Limits | No figure given: no cap of page views or events, no number of sites. |
| Operator and data | Martin Tournoij, in Ireland; servers of Hetzner in Finland and Germany (inside the EU); no data shared with third parties. |
| Data kept | Aggregates per hour or day: paths, referrer, browser and system names and versions, country (from the IP), language, width of the screen; events (`filter-downloaded`). |
| Not kept | No IP address, no full User-Agent, no identifier; the hash that counts a unique visit lives in memory for 8 hours at most. No cookie, no `localStorage` on the visitor's browser. |
| Changes of the terms | At least two weeks of notice by email. |
| Events | `window.goatcounter.count({ path: 'filter-downloaded', event: true })` when the file is generated and downloaded (the event name cannot start with `/`). |

- **Consent**: the CNIL exempts an audience measurement tool from consent when it serves only the publisher, produces anonymous statistics only, and allows no tracking across sites nor cross-referencing with other data; it recommends informing the visitors and keeping the data 25 months at most. GoatCounter fits these conditions as described by its privacy page: no consent banner. The legal notice says what is measured, by whom, where, and links to GoatCounter's privacy page; never present the tool as « approved by the CNIL ».
- **Risks accepted by the owner on 2026-12-18**: the retention of the aggregates is not stated by GoatCounter (the CNIL recommends 25 months at most): the publisher can delete the data from the dashboard, or ask GoatCounter; GoatCounter is run by one person and may stop or change: the site doesn't depend on it (the counter fails silently, and the success criteria lose their figures, nothing else); a content blocker removes the counter for some visitors, so the figures are a lower bound.
- **Not counting oneself**: opening the site once with `#toggle-goatcounter` at the end of its address stops the counting in this browser, and once more starts it again. It is the only case where the script writes in the browser (`skipgc`, in `localStorage`), at the request of the visitor.
- The script is loaded from GoatCounter, pinned to one version, on the real domain alone ([technical-choices.md, Visit counter](technical-choices.md#visit-counter)).

## Writing in the folder of the game (File System Access API)

For step 10f-1. Read on 2026-12-24 in the code of Chromium 159.0.8154.112, the stable version of that day (`chrome/browser/file_system_access/chrome_file_system_access_permission_context.cc`), not tried in a browser:

- **Windows: accepted.** `Documents` itself is refused, not the folders inside it, so `Documents\My Games\Path of Exile 2` can be picked. Still to try on a real Windows, by the owner, once online.
- **Linux: refused where Steam is by default.** All of `~/.local/share` is blocked, which holds `Steam`, and links are followed (`~/.steam/steam`). The rule isn't in version 156: it is recent. Only a Steam library on another disk would pass.
- **Mac: `~/Library` is blocked**, with exceptions such as `Library/Containers`. Where the game keeps its filters there isn't known.
- **The name `.filter`** isn't in Chromium’s list of file types, whose default is « not dangerous »: nothing forbids writing it.
- **Browsers**: Chrome and Edge from version 86, and Opera ([MDN's data](https://github.com/mdn/browser-compat-data/blob/main/api/Window.json)); neither Firefox nor Safari; Brave keeps it behind a flag ([Chrome's documentation](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access)).
- **At the next visit**, the site can keep the folder (IndexedDB) and ask again for the permission; since Chrome 122, the visitor may answer « Allow on every visit » ([Chrome's documentation](https://developer.chrome.com/blog/persistent-permissions-for-the-file-system-access-api)).
- **Risk**: these rules change without notice, as the one of Linux did. The archive and its four steps therefore always stay on the page.

## Other services

<!-- One section per service the site uses (a form service, analytics, maps, videos…): its documentation, plan and limits, the personal data it collects and where, whether it needs a consent banner, and the alternatives rejected. -->
