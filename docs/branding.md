# Branding

The visual identity of the site: the brand assets, then every design decision settled with the owner during the mock-up, with its tokens. Each decision is written here in the same commit as the change; the options set aside go to [Set aside](#set-aside). The tokens are applied in `src/styles/tokens.css`.

## Brand assets

What the owner provides (process.md, Specifications), where it is kept, and what is missing. The sources go in `src/assets/brand/`; the images derived from them are made by `npm run brand:images`.

| Asset | Format | File | Status |
|---|---|---|---|
| Logo for a light background | SVG (or PNG at least 512 px) | `src/assets/brand/logo.svg` | Placeholder |
| Logo for a dark background | SVG (or PNG at least 512 px) | | To ask |
| Wordmark (the name, if apart from the symbol) | SVG | | To ask |
| Square icon, readable at 16 px | SVG | `src/assets/brand/icon.svg` | Chosen (`docs/mockups/home/js/brand.js`); the file is a placeholder until step 9 |
| Favicon (SVG, ICO 16/32/48 px) and iPhone icon (180 px) | Made from the icon | `public/` | Made by the script |
| Preview card of the links (1200 × 630 px) | HTML drawn to PNG, converted to JPEG by the build | `src/assets/brand/social-card.html` | Chosen (`docs/mockups/brand.html`); the file is a placeholder until step 9 |
| Colors of an existing charter | Hex values | | To ask |
| Fonts, with their license (self-hosting allowed) | Name, or files | | To ask |
| Photos of the owner or the team, with their rights | JPEG or PNG, large | | To ask |
| Logos of the partners or clients, with the permission to show them | SVG | | To ask |
| Public contact details and legal information | Text | `src/i18n/en.json`, `src/content/legal.json` | Written on the mock-up (`docs/mockups/home/js/legal.js`), but the SIRET, to ask; written in the files at step 10c |

## Themes of the filter

The colours the generated `.filter` draws in the game, apart from the colours of the site itself (below). Settled with the owner on 2026-12-19, on the page of the themes [docs/mockups/theme.html](mockups/theme.html), which draws every style of NeverSink's base with each theme; the values and the rules are in [specs.md, The themes](../specs.md#the-themes).

- **Three themes**, chosen by the player near the end of the questionnaire: **dark fantasy** (the default), **ink and vellum** and **grimoire**. Every colour (text, background, border) is written on every block that shows an item, for an even look, and the gear keeps its rarity in muted tones of each theme (« Rarity kept, borders everywhere », with the decorators' border marks given up; a decorator, a block with `Continue`, gets nothing added: step 4b).
- **Font scale « contrasted »**: NeverSink's order of the tiers kept, the lower ones pulled down (42 → 40, 40 → 36, 38 → 34…), « not too large, what it takes to be readable ».
- **Beams**: lasting for NeverSink's red only, `Temp` for the others; the minimap icons kept as NeverSink writes them.
- **A discreet Scroll of Wisdom** (2026-12-21, step 6c-1): the text and the background of the common currency of the theme, at the size 26 (a scroll shown is 32), with no border, no sound, no beam and no icon. The size is Claude Code's choice, to tune with the owner at the second test in the game (step 6c-4).
- The page keeps every option compared, set aside included, at the owner's request, in case they go back.

## Principles

The look of [exile-market.sylent.tools](https://exile-market.sylent.tools), the owner's other tool for the same players, with a **beige accent in place of its red** (owner, 2026-12-23): neutral blacks and white, a thin honeycomb in place of its grid, sharp corners, headings in tight capitals. The page is made alive by the images of the game, not by drawn icons. The mock-up is [docs/mockups/home.html](mockups/home.html); the tokens are written here once the open decisions are settled (step 7b).

Decided by the owner on 2026-12-23:

- **The beige is Cream**, `#ece0c8`.
- **A background of small hexagons, turned by 15°**, in place of the grid of Exile Market, with its fluid: under a mouse, the beige runs along the edges and fades out in about a second (`docs/mockups/home/js/hexagons.js`); never with reduced motion.
- **The title**: « Your loot filter in a minute », without a full stop, under « Path of Exile 2 » written in full, in small spaced capitals, as on the first page of Pathweaver; its subtitle « Pick up what matters », without a full stop, 10 px under it (owner, 2026-12-23). « Path of Exile 2 » is in the thinnest Manrope (200).
- **The groups are separated by unique weapons of the game**, in place of a line: laid flat behind the title of the group and on its very line, coming from the right, transparent, and dimmer still under the letters, so that the title stays easy to read (9:1 at worst). The four: Saitha's Spear (« Your loot »), Riptide (« The look »), Splinter of Lorrata (« Add your items »), The Ordained (« Install your filters »).
- **The scroll brings the weapons in, and the tip of each one is a torch for the letters of its title** (owner, 2026-12-23: the variant Scroll, mixed with Torch on the letters only): the title waits in the dark, each letter turns warm as the tip goes by, then white, and stays white once the title is at 60 % of the height of the screen. Scrolling back undoes it. Nothing happens under the mouse: a title isn’t a link, and the scroll is enough (owner, 2026-12-23). With reduced motion, everything is in its place, lit.
- The titles of the groups are 44 px high on a computer, 35 px on a phone.
- **The download button is attached under the preview**, as its lower edge, without a gap.
- The field of « Your items » can't be resized by the visitor.
- **The footer** has four headings with their links, « Legal », « Project », « Community » (Discord, a plain link) and « Other tools » (Exile Market and Pathweaver, their names alone, in the words of the footer of Exile Market; owner, 2026-12-23). It has no line above it, and its honeycomb fades in from the top, as the one of the header fades out. Its texts are short: no name of a service in brackets after a link, one line for the base (« Built on NeverSink’s loot filter for PoE2 – MIT licence »), then the affiliation and the trademark on a line each, no full stop at the end of a line.
- The band of the install guide keeps its background for now.
- **The full beige download button, the ground of the theme behind the preview, the honeycomb at the top and in the footer only**: recommended by Claude Code, shown twice, taken without a remark of the owner.
- The names of the themes are in capitals on their tiles.
- **The Ko-fi link is the thin line above the header**, as on Exile Market, « Filtersmith is free. Support it on Ko-fi », still shown only once the professional legal notice is written; the line supporting NeverSink is a link of the footer.
- **No shards** behind the first screen.
- **The preview and its download button follow the whole page** (owner, 2026-12-23): on a computer, held at the middle of the screen from the first question to the end of the install guide, which stays in the left column; on a phone, the button alone stays at the foot of the screen, and the preview keeps its place after the questions.
- **The slider of the loot level is a thread**: a line of 1 px, seven cream marks and a bar of 3 × 23 px, with the hand of the level slider of Pathweaver (it lifts, leaves its ghost and a short trail, then settles) (owner, 2026-12-23).
- **The text of a card is moved down by 1.25 px, the one of the download button by 2 px**, tuned by eye by the owner on 2026-12-23: Manrope looks too high when it is centred by its line box. The band of a card is 35 px high, an odd number as its capitals.
- **« Reset to defaults » is a small grey link after « Add your items »**, the last thing of the questions (owner, 2026-12-23); it puts back every answer, the items too, and becomes « Undo » until the next answer.
- **The Discord link under the title is the message of Exile Market** (owner, 2026-12-23): a square box of 51 px on `--color-surface`, the logo of Discord on a cream square of 30 px, « Sylent », then « Join us on Discord » typed letter by letter once when the page opens, and the cream dot of an unread message; at rest at once with reduced motion. The logo is black and whole: Discord allows it in colour, in black or in white, never recoloured, and white on cream can’t be read.
- **The questions carry no number.** The steps of the install guide keep theirs, since their order matters.
- **The header holds EN and FR**, on the right; the language shown is written in beige and in a heavier weight, without a background.
- « Endgame » rather than « Maps (atlas) »; « ACTS » in capitals on the tiles of the campaign.
- **Manrope** for every text of the site. The labels of the drops alone keep a face close to the one of the game.
- **A link is never underlined**: it is told by its beige and its weight.
- **Real images of the game**: the acts, the classes (the portraits of Pathweaver), an example of each weapon, the waystones, and a different ground of the game behind each of the three themes.
- « Add your items »: the title alone says that it is a choice, without « Optional »; the shortcuts are in a bold monospace, without brackets (« Paste an item here with **Ctrl+V** »); the items added are rows of two backgrounds barely apart, with some padding, without lines between them, and without a counter (the limit of 20 is only said once reached). The field never shows the copied text, nor a scroll bar: only the name of the item, « **Recurve Bow** pasted », for a moment, then its hint again; what isn’t an item is refused in one short line, on a phone too (owner, 2026-12-23).
- **The install guide has one version per system**: Windows, Linux, Mac; the four steps and nothing else, each a short order and one line, the path copied with a click. Everything stands on the left edge; one thin spear in cream at 13 % runs behind the four steps, its shaft a line of 1 px, its point (23 × 50 px, one half in the shade) under the last one, as the weapons behind the titles; the number is a watermark on the right, the four centred on one axis, clear of the path to copy (540 px wide at most), in cream at 13 %, 84 px high on a computer and 68 px on a phone; the last step names the file of the stage chosen in the first question (owner, 2026-12-23).

Decided by the owner on 2026-12-23, on the states of the page (step 7b-1; the list « State of the page » of the mock-up; what each one says: [specs.md, Home page](../specs.md#home-page-)):

- **What happens to the download is said under its button**, never between it and the preview: white for what is done, cream and bold for what comes next, `--color-error` for a failure; the names left out in a box of small text with a cream line on its left, as the card of the loot level.
- **A failure turns the big button into « Try again »**, rather than a second button beside one turned off.
- **At the foot of a phone, the messages are short**: no name of a file, one line each, on a full background, so that the page doesn’t show through.
- **« Welcome back » is one line in cream above the first title**, without a box.
- **Without JavaScript, the message takes the place of the questions**, on `--color-surface`, with a cream line on its left.
- The reasons of a refused item are 14 px high on a phone, one line even at 320 px, without a full stop.
- **Checked on the owner’s phone** (a Poco, Firefox, 2026-12-23): nothing to change.
- **An image is loaded when the page comes near it** (`docs/mockups/home/js/images.js`; the weight: [specs.md, Constraints](../specs.md#constraints)); the acts and the grounds are WebP at the quality 60.

Decided by the owner on 2026-12-23, on the legal notice (step 7b-2; the state « The legal notice » of the mock-up):

- **The legal notice has the look of the one of Exile Market, in cream**: the header and the footer of the home page, the title in capitals on the honeycomb (38 px and centred on a computer, 25 px on the left on a phone), one column of 720 px, white headings (they can't be clicked), cream links, white under the pointer.
- **The button back to the home page is outlined**: 46 px high, a line of `--color-line`, over which a cream line draws itself clockwise in 0.7 s under the pointer or the keyboard focus; at once with reduced motion.
- **« Sylent » is the only name shown**, on the notice as in the footer, where « by Sylent » leads to sylent.art.

## Logo

The logo is « The labels » (owner, 2026-12-23): an F made of loot labels, a white stem, the first label in Cream, the second in white, the last at 30 %, hidden by the filter; every end is cut at the angle of the tags of the footer (`docs/mockups/home/js/logo.js`). In the header, 26 px beside the name in capitals.

**The icon is « Two labels »** (owner, 2026-12-23): the logo without its hidden label, a thicker white stem, the first label in Cream and the second in white, on a square of `#0a0a0a`, drawn on a grid of 16 so that its edges fall on whole pixels in a browser tab. For the icon only: the logo keeps its three labels.

**The preview card is « The loot »** (owner, 2026-12-23): the logo, the name in capitals and the address, on the ground of the dark fantasy theme darkened at the middle, among eight drops drawn with the colours of that theme. No sentence, so that one image serves both languages; the name stays whole when an application crops the card to a square. It shows an image of the game, with the risk accepted for the site ([external-services.md](external-services.md#path-of-exile-2-grinding-gear-games)). Both: [docs/mockups/brand.html](mockups/brand.html).

<!-- Which variant where (header, footer, favicon, card), the minimum size, the clear space. -->

## Colors

<!-- One line per token: name, value, use, contrast checked against WCAG AA. -->

| Token | Value | Use |
|---|---|---|

## Typography

<!-- The fonts and their license, one size per role (display, title, body, label), weights, line heights. -->

## Spacing

<!-- The scale: --space-N = N × 4 px, and where each common value is used. -->

## Layout and shapes

<!-- Content width, gutters, corner radius, the breakpoints (written as numbers in the media queries). -->

## Components

<!-- Buttons, cards, form fields, navigation: their states (hover, focus, active, disabled). -->

## Motion

<!-- What moves, how long, and what happens when the visitor asked to reduce motion. -->

## Tone of the texts

Decided with the owner on 2026-12-18:

- **Short and direct**: get to the point as fast as possible and keep the experience easy; one idea per sentence, no marketing filler.
- **The vocabulary of the players**: loot filter, drop, waystone, SSF, the item names of the game as they are written in it.
- **English first, in British spelling** (colour, armour, personalised), the spelling of the game; in the French version (cycle 2), the player is addressed with « tu », in French typography.
- **« licence » is the noun** in every text the player reads (the header of the generated file, the footer, the legal notice): « the MIT licence » (decided by the owner on 2026-12-19, at the review of step 4c). « MIT License », the first line of NeverSink's own text, is a name and stays as he writes it. The documents of the project keep « license », as the files of the repository are named.
- How the calls to action and the errors are worded: written with the wireframes (roadmap.md, step 5).

## Icons and images

<!-- Where they come from, their license, their format and sizes. -->

## Accessibility

<!-- Contrast, focus, the minimum size of touch targets, the alternative texts. -->

## Set aside

<!-- The options compared and not kept, with the reason, so that they are not proposed again. -->

- **Four styles of the site** (2026-12-23): Labels (sober, verdigris), Codex (light, an illuminated manuscript), Temper (tempered steel) and The floor (a dungeon floor in WebGL behind the preview). None is the art direction of the owner, who wants the look of Exile Market; their page is in the Git history of the branch of step 7a.
- **Icons drawn for the tiles** (2026-12-23): the owner wants the real images of the game, which make the page alive.
- **The swords, the common spears and the mixed set** as separators, the weapons coming from the left or from both sides, a weapon higher than its title, Atziri's Contempt on « Your items », « Optional » in every form (a tag, a small line, after the title in grey), the ten other ways to bring in the titles (Glide, Mist, Engraving, Unsheathed, Echoes, Impact, Slash, Forge, Honeycomb, Loot drop), the notes under the install guide (one filter only, the next filter, no update by themselves), the outlined download button, the plain preview, the honeycomb behind the whole page (2026-12-23).
- **The eight other logos of the first round** (the cell, the stamp, the one that matters, the sieve, the filter blade, the hammer, the anvil, the drop), the owner keeping « The labels »; the filter blade was liked, but it recalls FilterBlade, the site of NeverSink (2026-12-23).
- **The eight variants of « The labels »** (two labels, the hidden label, tempered, one piece, in the cell, leaning, the list, the beam), **the five other sliders** (filled thread, named levels, cells, the loot left, torch) and **the other layouts of the install steps** (cards, big numbers, small screens, one at a time, strip), the numbers in hexagons, behind the titles or outlined, an arrow between each step, and a plain arrowhead at the end of the line (2026-12-23).
- **The box « Enjoying Filtersmith? »** beside the install guide, and the first title « Forge your PoE2 loot filter in a minute. » with its line on the nine questions (2026-12-23).
- **« Forget my answers »** (2026-12-23): a player doesn't know what it does. **« Reset to defaults » beside the first title**, shown once an answer has changed, with « Undo » after it: taken off the same day, its wording liked; it went after the items.
- **The beiges Sand** `#e0c9a6`, **Gold** `#d8b67e` **and Clay** `#cfae92`, **the shards of Exile Market and its square grid** (2026-12-23).
- **« Try again » beside the download button turned off**, “Now install them: 4 steps, just below ↓” and the name of the file at the foot of a phone (2026-12-23): one dead button, and a foot that took a third of the screen.
- **Three icons** (2026-12-23): the logo as it is (its edges fall between two pixels at 16 px), its three labels tuned to the grid (the hidden one is a grey spot at 16 px), and the same in black on cream.
- **Two preview cards** (2026-12-23): the one of Exile Market with the logo and the honeycomb, which doesn't say what the tool does, and the name with Saitha's Spear behind it.
- **Ten themes of the filter** (2026-12-19), kept on the page of the themes and in the backlog for later: slate, moss (normal); ember, frost, royal velvet (high); neon, inferno, signal (explosive); abyss, phosphor (fun). The owner preferred dark fantasy, ink and vellum and grimoire; each theme kept costs its test in the game.
- **NeverSink's font sizes as they are**, and the « strong » scale (2026-12-19): NeverSink's sizes are almost all at 40 or 42, so the size barely tells the rarity; the strong scale risks unreadable common drops at 1080p.
- **NeverSink's beams as they are**, and the beams for the red tier only (2026-12-19): the brief keeps the beams for the very large drops, and a `Temp` beam still signals the drop.
- **The actions a block doesn't write** (2026-12-19): left to the game (the light backgrounds of grimoire unreadable); text and background together but the gear left to the game, and every colour with the borders only where NeverSink writes them (both less even); every action written with one text for the gear (a rare and a magic item alike); every colour without any border (tried: the labels flatter, the tiers less clear on the dark ground).
