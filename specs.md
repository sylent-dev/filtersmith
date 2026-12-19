# Specifications

What Filtersmith says and does, from the owner's brief of 2026-12-18 and the decisions taken the same day. Behavior and content only: the technical choices are in [docs/technical-choices.md](docs/technical-choices.md). What the brief left open is listed in [Open questions](#open-questions), not decided here.

## Goal

> “Forge your PoE2 loot filter in a minute.”

A static website that generates a personalised **loot filter for Path of Exile 2** from a short questionnaire, with a **« dark fantasy » visual theme** (muted colours, close to the mood of the game) instead of the bright default colours. The player answers a few questions, sees a live preview, then downloads their `.filter` file.

The filter is not written from scratch: it is built on top of **NeverSink's filter for PoE2** (MIT license), the reference filter of the game, which Filtersmith themes and adjusts to the player's profile.

Scope of the V1:

1. The questionnaire (on-boarding).
2. The dark fantasy theme, with a live preview.
3. The generation and the download of the `.filter`.

Later, in [backlog.md](backlog.md): other themes, a profile shareable by link, the console, content pages (guides, gallery of themes, patch notes). The French version comes in cycle 2 ([Content](#content)).

## Success criteria

Decided by the owner on 2026-12-18 (open question 1), checked some weeks after the launch (process.md, Launch):

1. The generated filter loads in the game without an error for the 7 severities, after each update of NeverSink's base (checked by hand, [Validation in the game](#validation-in-the-game)).
2. A first-time visitor downloads a filter in under a minute, at desktop width, with the suggested answers.
3. The filter is downloaded every week, and some visits come from the players' forums or Reddit: read in the visit counter ([Contact details and legal information](#contact-details-and-legal-information)), the downloads as the event `filter-downloaded`, the origin as the referrer.

## Audiences

- **The players of Path of Exile 2 on PC**, English-speaking first (the largest community), then French-speaking (cycle 2), who want a good filter without learning a filter editor: newcomers to the game or to filters, and players who find the existing tools too detailed. They come to get a file, quickly.
- They must find, before acting: that the tool is free and runs without an account; what the questions change; a preview of what the filter looks like; how to install the file in the game; that it is built on NeverSink's filter, which they may already know.
- The V1 is **PC only**: the console needs the filter to be sent to the player's pathofexile.com account (OAuth of Grinding Gear Games), out of the V1.

## Value proposition

- **Positioning**: FilterBlade (by NeverSink) and poe2filter.com already exist and go very far in the settings. Filtersmith stands out by its **simplicity** (a few questions, a filter ready in a minute) and by **themes consistent with the mood of the game**.
- **Proof**: the base is NeverSink's filter, credited and linked; the preview shows the theme before the download; the questions are visible at once.
- Filtersmith **never presents itself as an official tool** of Grinding Gear Games or of NeverSink.

## Main action

Answer the questionnaire, look at the preview, **download the `.filter`**, then install it in the game following the instructions shown on the site ([Player install text](#player-install-text)). The answers are never sent: the file is generated in the browser.

A local filter file **does not update by itself**: the site says it must be generated again after some patches.

**The answers are kept between visits** (decided by the owner on 2026-12-18, open question 16): the `Profile` is saved in the browser (`localStorage`, on this device only, never sent), so that a player who comes back after a patch finds their answers and downloads their filter again at once. A « Forget my answers » button clears them and brings back the suggested answers. A saved profile that no longer matches the questionnaire (a question added or changed) is read as far as it can be, and the rest takes the suggested answers.

**The phone visitor** (decided by the owner on 2026-12-18, open question 13): the page stays fully usable at phone width, the download included, but a short note says that the filter is installed on a PC and invites the visitor to open the page on their computer. Since the answers stay on the device, they must be given again there; the profile shareable by link (backlog) would carry them.

## Content tree

The V1 is one page that does the job, plus the legal notice. The content pages (guides, gallery of themes, patch notes) wait in the backlog; the structure is drawn in Excalidraw when they come.

## Pages

The layout of each page is agreed on the wireframes, then the mock-up is the reference (roadmap.md).

### Home page (`/`)

Its blocks, in order, to be laid out on the wireframes:

1. The promise in one sentence (“Forge your PoE2 loot filter in a minute.”) and one line on what the tool does.
2. **The questionnaire** ([The questionnaire](#the-questionnaire)).
3. **The live preview**: a set of example drops shown with the theme and the profile, updated at each answer. It is indicative: the exact font and frame come from the game.
4. **The download** of the `.filter`, with its file name.
5. **The install instructions** ([Player install text](#player-install-text)) and the reminder to generate the file again after a patch.
6. The credit to NeverSink's filter and its MIT license, and the statement that Filtersmith is not official (also in the footer).

Acceptance criteria:

- A visitor who answers the questions with the suggested values downloads a `.filter` in under a minute, at desktop width.
- The severity is suggested from the level and the progression, and can be changed; the preview and the file follow the change.
- Every answer changes the preview at once, without reloading the page.
- The downloaded file loads in the game without an error, for each of the 7 severities (checked by hand in the game: [Validation in the game](#validation-in-the-game)).
- The header of the downloaded file names Filtersmith and its version, NeverSink's version, the credit and the MIT license, the disclaimer ([Contact details and legal information](#contact-details-and-legal-information)), the date and the summary of the profile.
- The questionnaire is usable with the keyboard only, every field has a visible label, and the focus is visible.
- No answer is sent to a server: the site works with the network cut once the page and the base file are loaded (the visit counter then counts nothing, without an error).
- A visitor who comes back finds their answers; « Forget my answers » brings back the suggested answers.
- At phone width, the page is readable and usable and a note says that the filter is installed on a PC ([Main action](#main-action)).

### Legal notice (`/legal-notice/`)

One column, in this order ([Contact details and legal information](#contact-details-and-legal-information)): the publisher, the host, the personal data (the visit counter, the answers kept in the browser, the logs of the host), the credits (NeverSink's filter and its MIT license, the fonts), the trademarks (Path of Exile belongs to Grinding Gear Games, Filtersmith is not affiliated), and a link back to the home page. French law (LCEN) requires it, the publisher being in France, whatever the language of the site: in English first, in French under `/fr/mentions-legales/` in cycle 2. One page holds the personal data too: with no form and no account, a separate privacy policy would say little more.

### Not-found page

From the template: a link back to the home page.

## The questionnaire

The answers are stored in a typed `Profile` object, serialisable to JSON (so that a shareable link can encode it later).

| # | Question | Answers |
|---|---|---|
| 1 | **Level of the character** | A number. |
| 2 | **Progression** | Campaign (which act) or atlas (waystone tier, e.g. T1 to T15+). |
| 3 | **Class / ascendancy** played | One of the classes and ascendancies of the game. |
| 4 | **Weapons** used | One or several weapon classes. |
| 5 | **Defence** | Armour / evasion / energy shield / hybrid. |
| 6 | **Trade or SSF** (solo self-found) | Changes what is worth keeping. |
| 7 | **Craft** | Yes / no: show or not the bases to craft. |
| 8 | **Scrolls of Wisdom** | Yes / discreet / no. |
| 9 | **Severity** | Suggested from the level and the progression, and changeable. |

Severity suggested by default:

- Campaign and the first maps → **Semi-Strict** (recommended by NeverSink to beginners).
- Advanced maps → **Strict** or **Very Strict**.

The exact thresholds, what the level and the class change, and what « discreet » means are open questions (5 to 8).

## The NeverSink base

- Repository: <https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2>. **MIT license**: the files may be embedded and modified, publicly too, **provided the license notice is kept**: its `LICENSE` in the repository, the credit in the README, on the site, and in the header of every generated `.filter`.
- Version examined: **1.0.1a** (2026-12-17). The game came out in 1.0 on 2026-12-11.
- Patch **1.0.0c** renamed three currencies (Crimson Copper/Leather/Silver → Sanguar Resin/Thread/Oil) and broke filters; NeverSink fixed it in 1.0.1 at once. **The item names change with the patches: the base must be easy to update.** A script downloads the 7 files and the `LICENSE` into the project, versioned, with the NeverSink version written next to them; the site loads **only** the file of the chosen severity.

### The 7 severities, 7 files (about 290 KB each)

```
NeverSink's filter 2 - 0-SOFT.filter
NeverSink's filter 2 - 1-REGULAR.filter
NeverSink's filter 2 - 2-SEMI-STRICT.filter
NeverSink's filter 2 - 3-STRICT.filter
NeverSink's filter 2 - 4-VERY-STRICT.filter
NeverSink's filter 2 - 5-UBER-STRICT.filter
NeverSink's filter 2 - 6-UBER-PLUS-STRICT.filter
```

Filtersmith keeps them in `src/lib/base/` as `0-soft.filter` … `6-uber-plus-strict.filter`, with NeverSink's `LICENSE` and `version.json` (the version, the commit and the original names), downloaded by `npm run update:neversink` ([docs/technical-choices.md](docs/technical-choices.md#neversinks-base)).

They differ almost only by `Show`/`Hide` blocks turned on, off or commented out (`#Show`). The repository also holds `(STYLE) …` folders (AURA, COBALT, DARKMODE…), which Filtersmith doesn't use: it applies its own theme.

### Structure of a block

```
Show # %H8 $type->currency $tier->a !currency_a
	Class == "Incubators" "Stackable Currency"
	BaseType == "Architect's Orb" "Orb of Annulment" ...
	SetFontSize 45
	SetTextColor 255 255 255 255
	SetBorderColor 255 255 255 255
	SetBackgroundColor 245 105 90 255
	PlayAlertSound 1 300
	PlayEffect Red
	MinimapIcon 0 Red Circle
```

- The header line: `Show` / `Hide` (or `#Show` / `#Hide`: turned off), then a comment holding **markers**:
  - `$type->…`: the category (e.g. `currency`, `currency->omen`, `uniques`, `gems->uncut`, `waystones`, `rr`, `ut->rare`, `leveling->rare->weapons`, `endgame->normalcraft->economy`, `sockets->general`, `hidelayer`, `gold`…);
  - `$tier->…`: the tier within the category (`s`, `a`, `b`, `c`, `d`, `e`, `t1`, `t2`, `exhide`…);
  - `!…`: NeverSink's style (`apex_stier`, `currency_a`, `uniques_a`, `gear_highlightedsize`, `utility_minimize`…);
  - `%H8`, `%D5`…: NeverSink's internal markers.
- **The theme relies on these markers** (`$type` / `$tier` / `!style`), never on a guess from the existing colours.
- A block ends with an empty line. Indentation by tab.
- The file also holds section headers as comments (`# [[0100]] …`, `# !! Waypoint …`).

## The filter language

Rules the generated file must respect. Official reference of the syntax: <https://www.pathofexile.com/item-filter/about> (the exact values allowed for `PlayEffect` and `MinimapIcon` are checked there before the theme uses them).

- **Order is priority**: the **first** block that matches an item applies, **unless** it holds `Continue` (then the evaluation goes on). → The rules of the profile go **at the top** of the file.
- Conditions seen in the base: `Class`, `BaseType`, `Rarity`, `ItemLevel`, `AreaLevel`, `WaystoneTier`, `UnidentifiedItemTier`, `Quality`, `Sockets`, `StackSize`, `GemLevel`, `Corrupted`, `Mirrored`, `Identified`, `BaseArmour`, `BaseEvasion`, `BaseEnergyShield`, `Width`, `Height`, `HasExplicitMod`, `AnyEnchantment`…
- Actions: `SetFontSize`, `SetTextColor`, `SetBorderColor`, `SetBackgroundColor` (R G B [A], 0–255), `PlayAlertSound`, `PlayEffect <Colour> [Temp]`, `MinimapIcon <size> <Colour> <Shape>`, `DisableDropSound`, `Continue`.
- Item classes present in the base, used exactly as written: Amulets, Belts, Body Armours, Boots, Bows, Bucklers, Charms, Crest Shields, Crossbows, Daggers, Foci, Gloves, Helmets, One Hand Maces, One Hand Swords, Quarterstaves, Quivers, Rings, Sceptres, Spears, Staves, Talismans, Targes, Tower Shields, Traps, Two Hand Maces, Two Hand Swords, Wands, Jewels, Life Flasks, Mana Flasks, Skill Gems, Support Gems, Stackable Currency, Augment, Omen, Waystones… (46 in 1.0.1a; `Map Fragments` and `Tablet` are written only without `==`, as texts the game looks for in the names: [docs/technical-choices.md](docs/technical-choices.md#parser))
- The item names stay **in English** in the filter, whatever the language of the interface.

What the game does **not** allow: changing the font, the shape of the frame, rounding the corners, adding images or gradients. The colours of the **beams** (`PlayEffect`) and of the minimap icons are imposed by the game and stay rather bright → keep them for the very large drops.

## The dark fantasy theme

Validated by the owner. Principle: rarity reads mostly through **size** and **contrast**. Common drops blend into the scenery; only the major currency has a real blood-red background. Thin borders, tones of old gold, bronze, blood red and verdigris.

| Category | Text | Background | Border | Size (preview) |
|---|---|---|---|---|
| Major currency | `#f0dfb4` | `#4a1a16` | `#c9a45c` | the largest |
| Useful currency | `#d9bd82` | `#2b2114` | `#8f7240` | large |
| Common currency | `#ab9a78` | `#1c1814` | `#4a4030` | small |
| Unique | `#cf8a58` | `#2a170e` | `#8c4f2b` | large |
| Rare of the build | `#d6c78f` | `#24211a` | `#857a4e` | large |
| Other rare | `#a39a74` | `#1a1815` | `#3d392c` | small |
| Base to craft | `#c9cdc6` | `#20262a` | `#6f7f86` | large |
| Gem | `#8fb0a6` | `#14211f` | `#476b63` | medium |
| Waystone | `#c8bba6` | `#2a2420` | `#7d6b58` | medium |

- Font sizes in the game go up to 45 (NeverSink uses about 18 to « minimise » and 45 for the top). The scale is an open question (2).
- The theme lives in **one file** (e.g. `src/lib/themes/dark-fantasy.ts`), used **both** by the preview and by the generator.
- NeverSink's `utility_minimize` style and the `Hide` blocks are kept as they are: they serve to hide.
- The preview of the site is indicative: the exact font and frame come from the game.

## Generation pipeline

1. Choose the base file of the chosen severity.
2. **Parse** it into blocks, keeping the comments and the lines not understood as they are.
3. **Apply the theme**: replace only the style actions (`SetTextColor`, `SetBackgroundColor`, `SetBorderColor`, `SetFontSize`, maybe `PlayEffect`/`MinimapIcon`: open question 3) from the `$type`/`$tier` markers. **Never touch** the conditions, `Continue`, `Show`/`Hide`, nor the order.
4. **Add the rules of the profile at the top**: highlight the weapons and the defence type of the build, hide the useless weapons and armours (without hiding what has value: uniques, high-level craft bases, etc.), the Scrolls of Wisdom, the bases to craft if craft is yes, etc.
5. **Add a header**: Filtersmith and its version, NeverSink's version, the credit and the MIT license, the date, the summary of the profile.
6. **Validate**: every `Class` / `BaseType` used in Filtersmith's rules exists in the base.
7. **Download** the `.filter`, under a simple file name (e.g. `Filtersmith.filter`).

All the logic lives in `src/lib/`, in plain TypeScript with no Svelte dependency: the island only asks questions, shows the preview and starts the download.

## Tests

With Vitest, on `src/lib/`:

- **Round trip of the parser**: parse then write back the base without a theme → identical file, for each of the 7 severities.
- **The theme only changes the style**: conditions, `Continue`, `Show`/`Hide` and order identical before and after.
- **Valid names**: every `Class` / `BaseType` of Filtersmith's rules exists in the base.
- A few typical profiles → snapshot of the generated file.

## Validation in the game

The filter can't be tested in the game automatically. **Generating a first `.filter` early and loading it in the game** is the only real validation: if the game shows a loading error, it usually names the faulty line. The roadmap plans this test as soon as the parser and the theme can write a file, then again before the release, for each severity.

## Player install text

To show on the site, in English (content of `src/content/`):

> **Install your filter (PC)**
> Drop the `.filter` file into the folder that the **folder** button next to **Options > Game > Item Filter** opens (usually `%userprofile%\Documents\My Games\Path of Exile 2`), press the reload button, then pick the filter in the list.
>
> A local file **doesn’t update by itself**: generate it again after some patches.

**The language of the game client** (decided by the owner on 2026-12-18, open question 12): the text names the menus in English, gives the path of the folder, which doesn't depend on the language, and says in one line that the menus have other names in a client in another language. The exact words are written with the wireframes (step 5); the French page of cycle 2 may name the menus of the French client. To check in the game at step 4d: that the filter reads the English names of the items whatever the language of the client.

## URLs and redirects

No former site: no former URL to keep.

| URL | Page or redirect |
|---|---|
| `/` | Home page: questionnaire, preview, download, install instructions |
| `/legal-notice/` | Legal notice |
| `/legal` | Redirect to `/legal-notice/` (from the template) |

**Languages** (decided by the owner on 2026-12-18): English at the root, French under `/fr/` in cycle 2, with translated paths (`/fr/` for the home page, `/fr/mentions-legales/`); each page links to its translation, and tells the search engines about it (`hreflang`). No redirect by the language of the browser: the visitor chooses. The reasons are in [docs/technical-choices.md](docs/technical-choices.md#languages).

The site lives at **`https://filtersmith.sylent.tools`** (decided by the owner on 2026-12-18): a custom subdomain of GitHub Pages, set at the launch (a DNS `CNAME` record to `sylent-dev.github.io`, set by the owner; the domain in **Settings › Pages**, HTTPS enforced). Until then, the preview is `https://sylent-dev.github.io/filtersmith/`.

## Content

- The interface is **in English first**, in **British spelling** (colour, armour, personalised), the spelling of the game and of its item names, to reach the most players, then **translated into French in cycle 2** (decided by the owner on 2026-12-18), where the player is addressed with « tu »; the item names stay in English in the filter, in both languages. The texts live in `src/content/` and `src/i18n/en.json`, so that the translation can be added.
- The texts of the questions, of the preview and of the install instructions are written with the wireframes; the tone is **short and direct**, to get to the point as fast as possible and keep the experience easy, in the vocabulary of the players (loot filter, drop, waystone, SSF…).

## Brand assets

- Name: **Filtersmith** (one word).
- Colours: the theme table above gives the palette of the filter; the colours and fonts of the site itself are chosen in the mock-up, in the same mood.
- Missing: a logo and an icon (placeholders of the template for now), the fonts of the site (with a license that allows self-hosting). Designed in the mock-up step unless the owner provides them.

## Contact details and legal information

Decided by the owner on 2026-12-18 (open question 14): « as on exile-market.sylent.tools », the owner's other site ([docs/external-services.md](docs/external-services.md#legal-notice)), with the same donation link, which makes the publisher professional.

- **Publisher**: a professional publisher (LCEN, article 1-1, I), since the donations are revenue of the owner's individual business: « Sylent », with the items of I, the domiciliation address in place of the owner's home address, and the director of publication; never the home address. The domiciliation address is expected the week of 2026-12-21; the exact items are written from Légifrance and exile-market's step 5e when it comes. **Contact**: the issues of the repository on GitHub, where the players also report a filter broken by a patch.
- **Donations** (decided by the owner on 2026-12-18): a link to the same Ko-fi page as exile-market, [ko-fi.com/sylentdev](https://ko-fi.com/sylentdev), a plain link without a Ko-fi script, image or widget, so that the site loads nothing from Ko-fi before the click. The donations are free gifts: nothing is paid, nothing is unlocked, no image or logo of Grinding Gear Games stands near the link, and no text says or implies that Grinding Gear Games or NeverSink approves or supports them. Its place on the page is drawn on the wireframes (step 5). **NeverSink is supported too** (decided by the owner on 2026-12-18, open question 19): next to the Ko-fi link, a short line invites the players to support NeverSink as well, whose filter Filtersmith rests on, with a plain link to [NeverSink's Patreon](https://www.patreon.com/Neversink), the support link of the filter's README; shown with the Ko-fi link, never alone before it. **The link is shown only once the legal notice follows article 1-1, I with the domiciliation address** (owner, 2026-12-18), never before.
- **Host**: GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, United States, +1 877 448 4820.
- **Credits**: NeverSink's filter for PoE2, its copyright and MIT license, linked; the fonts of the site and their licenses (chosen in the mock-up).
- **Disclaimer**, in the footer of every page and in the header of every generated `.filter`: « Filtersmith isn’t affiliated with or endorsed by Grinding Gear Games or NeverSink in any way. Path of Exile is a trademark of Grinding Gear Games. »
- No account and no form. The answers of the questionnaire stay in the browser (`localStorage`), never sent.
- **Visit counter** (decided by the owner on 2026-12-18, open question 15): **GoatCounter**, a counter without cookies, which keeps only anonymous statistics (the pages seen, the referrer, the browser, the system, the country, the language, the width of the screen; no IP address and no identifier) and one event, `filter-downloaded`, counted when the file is downloaded. It measures the success criteria. Audience measurement of this kind is exempt from a consent banner in France under the conditions of the CNIL (anonymous statistics for the publisher only, no tracking across sites): no banner, but the legal notice says what is measured, by whom, and links to GoatCounter's privacy page. Its terms, limits and risks are in [docs/external-services.md](docs/external-services.md#goatcounter-visit-counter). If the counter is blocked or down, the site works the same.
- **The logs of the host**: GitHub Pages logs the IP address of each visitor for security purposes; the legal notice says it, with a link to GitHub's privacy statement.
- NeverSink's license and credit, and the trademark notice of Grinding Gear Games, are shown on the site.

## Constraints

- The site is static, hosted on GitHub Pages: no server, no server-side redirects. **Everything runs in the browser**, with no AI on the site.
- Every page has a title, a meta description, its language (`lang="en-GB"`, `lang="fr"` for the French pages), and is usable at phone width.
- Accessibility: semantic HTML, contrast WCAG AA, keyboard access, reduced motion respected. The colours of the theme are those of the game, shown on the preview as they will look in the game: the WCAG AA contrast applies to the interface of the site, not to the example drops.
- The repository is **public** (decided by the owner on 2026-12-18).
- **Budget of the page** (decided by the owner on 2026-12-18, open question 10): under 300 KB transferred on the first load (HTML, styles, scripts, fonts, images; the visit counter included); the base file of the chosen severity (about 290 KB, much less compressed) loaded only when it is needed, never the 7; Lighthouse 90 or more on a phone in its four categories (performance, accessibility, best practices, SEO), checked at the launch. A heavy effect of the mock-up (a 3D scene) is loaded apart, after the page, or set aside.
- **Browsers supported** (decided by the owner on 2026-12-18, open question 11): the last two versions of Chrome, Edge, Firefox and Safari on a computer, where the filter is generated and installed; Safari on iOS and Chrome on Android on a phone ([Main action](#main-action), the phone visitor).

## Open questions

What the brief left open, to settle with the owner in the step that needs it (roadmap.md):

1. **Success criteria**: settled on 2026-12-18 ([Success criteria](#success-criteria)).
2. **The font size scale** of the theme, in the game (up to 45): e.g. 45 / 42 / 38 / 34… for the rows of the theme table, and the size of the « minimised » items.
3. **`PlayEffect` and `MinimapIcon`**: whether the theme changes them, and for which categories (the brief keeps the beams for the very large drops).
4. **The categories outside the theme table** (flasks, charms, jewels, omens, fragments, normal and magic gear, gold…): which row of the table each `$type`/`$tier` maps to, or whether NeverSink's style stays for them.
5. **The suggested severity**: the exact thresholds (which act or waystone tier switches from Semi-Strict to Strict, then to Very Strict).
6. **The level and the class / ascendancy**: what each changes in the filter beyond the suggested severity (e.g. a default for the weapons and the defence).
7. **Trade or SSF**: what each answer keeps or hides exactly.
8. **Scrolls of Wisdom « discreet »**: what it means in the filter (a smaller font, no sound, no icon…).
9. **What the profile rules hide**, and from which progression: hiding the other weapons during the campaign may hide a useful upgrade; the brief keeps what has value (uniques, high-level craft bases).
10. **The budget of the page**: settled on 2026-12-18 ([Constraints](#constraints)).
11. **The browsers supported**: settled on 2026-12-18 ([Constraints](#constraints)).
12. **The language of the game client**: settled on 2026-12-18 ([Player install text](#player-install-text)).
13. **The phone visitor**: settled on 2026-12-18 ([Main action](#main-action)).
14. **The legal notice**: settled on 2026-12-18 ([Contact details and legal information](#contact-details-and-legal-information)).
15. **Analytics**: settled on 2026-12-18 ([Contact details and legal information](#contact-details-and-legal-information)).
16. **The answers between visits**: settled on 2026-12-18 ([Main action](#main-action)).
17. **The console**: out of the V1; when and how to support it (the filter sent to the player's pathofexile.com account through the OAuth of Grinding Gear Games), in the backlog.
18. **When the validation of the names fails** (a `Class` or `BaseType` of a rule no longer in the base, after a patch): the tests catch it before a deployment; at generation, whether the rule is dropped silently or the download is refused with a message.
19. **Supporting NeverSink too**: settled on 2026-12-18 ([Contact details and legal information](#contact-details-and-legal-information)).
