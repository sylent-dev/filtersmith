# Branding

The visual identity of the site: the brand assets, then every design decision settled with the owner during the mock-up, with its tokens. Each decision is written here in the same commit as the change; the options set aside go to [Set aside](#set-aside). The tokens live in [src/styles/tokens.css](../src/styles/tokens.css), one file read by the site and by the mock-up.

## Brand assets

What the owner provides (process.md, Specifications), where it is kept, and what is missing. The sources go in `src/assets/brand/`; the images derived from them are made by `npm run brand:images`.

| Asset | Format | File | Status |
|---|---|---|---|
| Logo, for a dark background, the only one of the site | SVG | `src/assets/brand/logo.svg` | Chosen, « The ring » |
| Wordmark (the name, if apart from the symbol) | SVG | | To ask |
| Square icon, readable at 16 px | SVG | `src/assets/brand/icon.svg` | Chosen, « The small ring » |
| Favicon (SVG, ICO 16/32/48 px) and iPhone icon (180 px) | Made from the icon | `public/` | Made by the script |
| Preview card of the links (1200 × 630 px) | HTML drawn to PNG, converted to JPEG by the build | `src/assets/brand/social-card.html` | Chosen, « The loot » |
| Colors of an existing charter | Hex values | | To ask |
| Fonts, with their license (self-hosting allowed) | Name, or files | | To ask |
| Photos of the owner or the team, with their rights | JPEG or PNG, large | | To ask |
| Logos of the partners or clients, with the permission to show them | SVG | | To ask |
| Public contact details and legal information | Text | `src/i18n/<language>.json`, `src/content/<language>/legal.json` | Given, and written in the files at step 10c-3, in French at step 14b |

## Themes of the filter

The colours the generated `.filter` draws in the game, apart from the colours of the site itself (below). Settled with the owner on 2026-12-19, on the page of the themes [docs/mockups/theme.html](mockups/theme.html), which draws every style of NeverSink's base with each theme; the values and the rules are in [specs.md, The themes](../specs.md#the-themes).

- **Three themes**, chosen by the player near the end of the questionnaire: **dark fantasy** (the default), **ink and vellum** and **grimoire**. Every colour (text, background, border) is written on every block that shows an item, for an even look, and the gear keeps its rarity in muted tones of each theme (« Rarity kept, borders everywhere », with the decorators' border marks given up; a decorator, a block with `Continue`, gets nothing added: step 4b).
- **Font scale « contrasted »**: NeverSink's order of the tiers kept, the lower ones pulled down (42 → 40, 40 → 36, 38 → 34…), « not too large, what it takes to be readable ».
- **The S tier has a look of its own** (owner, 2026-12-31): NeverSink's `apex_stier` (Divine Orb, Orb of Annulment, Mirror, Omen of Light, the best uniques, runes, gems and fragments) had the row of his A tier (Greater Chaos Orb…), with the same colours, size and red beam. Its label is **white in every theme** (`#ffffff`), with a text in the strong colour of the theme and a border of the theme, at the size 45:

  | S tier | Text | Border | Contrast of the text |
  |---|---|---|---|
  | Dark fantasy | `#8c1712` | `#c9a45c` | 9.3:1 |
  | Ink and vellum | `#8a4a14` | `#a0703c` | 6.8:1 |
  | Grimoire | `#7a0f2a` | `#d09a10` | 10.9:1 |

- **The A tier on a strong ground, with a light text** (owner, 2026-12-31): the parchment of ink and vellum and of grimoire was nearly as light as the white of the S tier. Ink and vellum: `#f3e6c8` on `#6b4426`, border `#d0a878`; grimoire: `#f7e6b8` on `#6e1616`, border `#d9a520`; dark fantasy, on blood red already, doesn't change. The items the player pastes keep the row of the A tier.
- **Beams**: a lasting **white** beam for the S tier alone (owner, 2026-12-31), a lasting red one for the rest of NeverSink's red, `Temp` for the others; the minimap icons kept as NeverSink writes them. On a light ground (snow, sand), the white beam shows less than the red: to look at in the game.
- **Four levels for the scrolls and the currency of quality** (owner, 2026-12-31): hidden; discreet (the common currency, size 26, no border); shown (the common currency, size 32); imposing (the useful currency, size 40, as NeverSink's tier has it today). Suggested: the scrolls shown in Soft and Regular, then discreet; the quality shown up to Strict, then discreet; never hidden without the player's asking.
- **A discreet Scroll of Wisdom** (2026-12-21, step 6c-1): the text and the background of the common currency of the theme, at the size 26 (a scroll shown is 32), with no border, no sound, no beam and no icon. The size is Claude Code's choice, to tune with the owner at the second test in the game (step 6c-4).
- The page keeps every option compared, set aside included, at the owner's request, in case they go back.

## Principles

The look of [exile-market.sylent.tools](https://exile-market.sylent.tools), the owner's other tool for the same players, with a **beige accent in place of its red** (owner, 2026-12-23): neutral blacks and white, thin cubes in place of its grid, sharp corners, headings in tight capitals. The page is made alive by the images of the game, not by drawn icons. The mock-up is [docs/mockups/home.html](mockups/home.html); its values are named in the sections below, from [Colors](#colors) to [Accessibility](#accessibility).

Decided by the owner on 2026-12-23:

- **The beige is Cream**, `#ece0c8`.
- **A background of cubes**, in place of the grid of Exile Market, with its fluid: hexagons of 25 px a side, upright, each with the three lines that make a cube of it, in white at 9 %; under a mouse, the beige runs along the edges and fades out in about a second (`docs/mockups/home/js/cubes.js`); never with reduced motion (owner, 2026-12-27, among ten textures tuned with sliders; a honeycomb turned by 15° until then).
- **The title**: « Your loot filter in a minute », without a full stop, under « Path of Exile 2 » written in full, in small spaced capitals, as on the first page of Pathweaver; its subtitle « Pick up what matters », without a full stop. **The spaces, tuned by eye by the owner on 2026-12-27**: « Path of Exile 2 » 48 px over the title, the subtitle right under it (0 px), then 32 px before the Discord message, and 40 px under it on every screen: the title and its subtitle are one block. « Path of Exile 2 » is in the thinnest Manrope (200).
- **The groups are separated by unique weapons of the game**, in place of a line: laid flat behind the title of the group and on its very line, coming from the right, transparent, and dimmer still under the letters, so that the title stays easy to read (9:1 at worst). The four: Saitha's Spear (« Your loot »), Riptide (« The look »), Splinter of Lorrata (« Add your items »), The Ordained (« Install your filters »).
- **The scroll brings the weapons in, and the tip of each one is a torch for the letters of its title** (owner, 2026-12-23: the variant Scroll, mixed with Torch on the letters only): the title waits in the dark, each letter turns warm as the tip goes by, then white, and stays white once the title is at 60 % of the height of the screen. Scrolling back undoes it. Nothing happens under the mouse: a title isn’t a link, and the scroll is enough (owner, 2026-12-23). While the keyboard is in a group, its title is lit wherever it is on the screen, since one doesn’t choose where the page stops; and the weapon is late on the scroll by the same time on every screen, 95 % of its way in about 0.1 s, as on the owner’s (owner, 2026-12-23). With reduced motion, everything is in its place, lit.
- The titles of the groups are 44 px high on a computer, 35 px on a phone.
- **The first question is « Progression »**, the same word in both languages, short as « Class » under it, for the acts as for the tiers (owner, 2026-12-27; « Where you play », « Où tu joues » until then).
- **The gear is asked under « Weapons » and « Defensive layer »**, in French « Armes » and « Couche défensive » (owner, 2026-12-27; « Weapons you use » and « Defence of your armour », « Tes armes » and « Défense de ton armure » until then: armour is itself one of the answers, which read oddly).
- **The download button is attached under the preview**, as its lower edge, without a gap.
- The field of « Your items » can't be resized by the visitor.
- **The footer** has four headings with their links, « Legal », « Project », « Community » (Discord, a plain link) and « Other tools » (Exile Market, its name alone, in the words of the footer of Exile Market; owner, 2026-12-23; Pathweaver removed on 2026-12-30, its website closed). It has no line above it, and its cubes stand behind its links: they fade in from the top, then out, a little behind the first line of the notes (« Built on NeverSink’s loot filter… »), so that the watermark is on a plain ground (owner, 2026-12-27). Its texts are short: no name of a service in brackets after a link, one line for each work it is built on (« Built on NeverSink’s loot filter for PoE2 – MIT licence », « French item names from the RePoE fork – MIT licence »; owner, 2026-12-24, then 2026-12-27: Exiled Exchange 2, which competes with the owner’s Exile Market, is named nowhere on the pages, the legal notice included; its licence stays in the file of the names the browser loads, as it asks, and the README credits it), then the affiliation and the trademark on a line each, no full stop at the end of a line.
- **The logo is a watermark behind the end of the footer**, as the emblem of Exile Market: 320 px, its lower 35 % cut by the bottom of the page, but at 12 % (6 % there), and held 50 px to the right of the name, so that it always runs a little under « Filtersmith by Sylent », at every width (owner, 2026-12-23, tuned by eye).
- The band of the install guide keeps its background for now.
- **The full beige download button, the ground of the theme behind the preview, the texture at the top and in the footer only**: recommended by Claude Code, shown twice, taken without a remark of the owner.
- The names of the themes are in capitals on their tiles.
- **The Ko-fi link is the thin line above the header**, as on Exile Market, « Filtersmith is free. Support it on Ko-fi », since step 10c-3; the line supporting NeverSink is a link of the footer.
- **No shards** behind the first screen.
- **The preview and its download button follow the whole page** (owner, 2026-12-23): on a computer, held at the middle of the screen from the first question to the end of the install guide, which stays in the left column; on a phone, the button alone stays at the foot of the screen, and the preview keeps its place after the questions.
- **The six stages stand in one row, in small tiles** (two rows of three on a phone), an image of 72 px, the name, then the loot level of its filter in cream (`--size-tile`, 700, on one line down to « Uber Plus Strict »), with the slider right under them; the levels change together, each one coming up by 5 px, when the slider moves (owner, 2026-12-27, among three layouts).
- **« Scrolls and quality » in place of « Scrolls of Wisdom »: each line shows its real label** (owner, 2026-12-31, among six controls): the image of the item, its name and what it serves, the label as the filter draws it in the theme chosen, then four rising bars that set the level, over an unseen native slider; a dot under the bar suggested. The six are the scroll, the etcher, the scrap, the whetstone, the bauble and the prism. **A line the player changed says so** (asked by the owner the same day): a cream line on its left, « Your choice » in place of « Suggested », an arrow that gives the line back to its suggestion, and under the six lines how many were changed, with « Back to the suggestions » for all. A line never touched follows the loot level of each filter; once touched, its level holds in the six. On a computer, the names and what they serve hold on one line; a text too long ends with an ellipsis and shows whole in a tip, in the colours of the page (owner, the same day); the six labels are drawn at one scale, so that an imposing one is always the largest; a line holds on one row from 655 px of room (580 on the mock-up, where « Blacksmith's Whetstone » and « Pierre à aiguiser de forgeron », imposing, met the bars), and folds in two under it (step 18c). The bars not lit are `#5e5e5e`, 3:1 on the page (owner, the same day, after the review): in the grey of the lines (`#404040`, 1.9:1), a line hidden, its four bars unlit, hardly showed. The arrow « ↺ » isn't in Manrope: the system draws it.
- **The slider of the loot is a thread**: a line of 1 px, seven cream marks and a bar of 3 × 23 px, with the hand of the level slider of Pathweaver (it lifts, leaves its ghost and a short trail, then settles) (owner, 2026-12-23); its middle is « Suggested », between « More loot » and « Less loot » (owner, 2026-12-27).
- **The text of a card is moved down by 1.25 px, the one of the download button by 2 px**, tuned by eye by the owner on 2026-12-23: Manrope looks too high when it is centred by its line box. The band of a card is 35 px high, an odd number as its capitals.
- **« Reset to defaults » is a button after « Add your items »**, on the left edge, drawn as an answer not chosen; the last thing of the questions (owner, 2026-12-23, after a small grey link too faint to be seen). It puts back every answer, the items too, at once, with no word beside it and no way back; only a screen reader hears that it is done.
- **No counter and no « Clear »** beside the classes, the weapons and the defences: a second click on an answer takes it off (owner, 2026-12-23).
- **The title of the preview is centred**, as the drops, in white, « Preview » on a line of its own (17 px), the stage and its loot level under it (15 px; the stage in place of the theme, which the drops show, since 2026-12-27); behind them, the black of the page, out of which the ground of the game and the border come between 55 and 122 px (the fade tuned by the owner, moved down by the line added); the note under the drops says only that the preview is indicative, since « hidden » is written beside each hidden drop (owner, 2026-12-23). The drops of the mock-up are a sample: the real ones, with an exceptional base always there and a piece of armour once a family is ticked (owner, 2026-12-23), are in [specs.md, The preview](../specs.md#the-preview).
- **« by Sylent » in the footer** is in the weight of the text, in cream, white under the pointer (owner, 2026-12-23).
- **The Discord link under the title is the message of Exile Market** (owner, 2026-12-23): a square box of 51 px on `--color-surface`, the logo of Discord on a cream square of 30 px, « Sylent », then « Join us on Discord » typed letter by letter once when the page opens, and the cream dot of an unread message; at rest at once with reduced motion. The logo is black and whole: Discord allows it in colour, in black or in white, never recoloured, and white on cream can’t be read.
- **The note for the phones doesn’t send the download to the computer**: « The filter is installed on a computer: open this page there, on Windows, Linux or Mac. », since the download works on a phone too (owner, 2026-12-23, step 9b).
- **The questions carry no number.** The steps of the install guide keep theirs, since their order matters.
- **The header holds EN and FR**, on the right; the language shown is written in beige and in a heavier weight, without a background. Each one leads to the same page in its language, and has the room of a finger (44 px).
- « ACTS » in capitals on the tiles of the campaign.
- **Manrope** for every text of the site. The labels of the drops alone keep a face close to the one of the game.
- **A link is never underlined**: it is told by its beige and its weight.
- **Real images of the game**: the acts, the classes (the portraits of Pathweaver), an example of each weapon, the waystones, and a different ground of the game behind each of the three themes.
- « Add your items »: the title alone says that it is a choice, without « Optional »; the shortcuts are in a bold monospace, without brackets (« Paste an item here with **Ctrl+V** »); the items added are rows of two backgrounds barely apart, with some padding, without lines between them, and without a counter (the limit of 20 is only said once reached). The field never shows the copied text, nor a scroll bar: only the name of the item, « **Recurve Bow** pasted », for a moment, then its hint again; what isn’t an item is refused in one short line, on a phone too (owner, 2026-12-23). An item whose base a patch took away stays in the list, the reason in small grey text under it (owner, 2026-12-24).
- **« Install in my game folder » is the first of two steps** (owner, 2026-12-24), for the browsers that can do it: the button outlined in cream, since the download stays the main one; what happened under it, then what the site writes there; the four steps by hand folded under the two, « Or by hand » in cream as a link.
- **The prompt for an AI agent on a card** under the systems (owner, 2026-12-24), on a computer alone: its title on a lighter band, the first lines of the prompt, which fade, and one click anywhere on them copies it whole; « Read it all » unfolds the rest in place, so that the player can read what they give to an agent.
- **The install guide has one version per system**: Windows, Linux, Mac; the four steps, each a short order and one line, the path copied with a click; one line more, for the player who downloads again, set as the next line of the one above: the same size, the same line spacing (owner, 2026-12-24). Everything stands on the left edge; one thin spear in cream at 13 % runs behind the four steps, its shaft a line of 1 px, its point (23 × 50 px, one half in the shade) under the last one, as the weapons behind the titles; the number is a watermark on the right, the four centred on one axis, clear of the path to copy (540 px wide at most), in cream at 13 %, 84 px high on a computer and 68 px on a phone; the last step names the file of the stage chosen in the first question (owner, 2026-12-23).

Decided by the owner on 2026-12-23, on the states of the page (step 7b-1; the list « State of the page » of the mock-up; what each one says: [specs.md, Home page](../specs.md#home-page-)):

- **What happens to the download is said under its button**, never between it and the preview: white for what is done, cream and bold for what comes next, `--color-error` for a failure; the names left out in a box of small text with a cream line on its left, as the card of the loot level.
- **A failure turns the big button into « Try again »**, rather than a second button beside one turned off.
- **Under the button, the name of the archive and « 6 filters », without its size**; and after one filter alone, the button stays « Download the filters », since it gives the pack (owner, 2026-12-24; « the » rather than « your » since 2026-12-27: a player may take them for someone else).
- **With items, the preview keeps its height** (owner, 2026-12-24, step 10e-2): they take the place of the Exalted Orb, then of the Divine Orb, on every screen, and the count of the others, « + 2 other items », is beside the last one, or under it when its name is too long for both. « Other items », not « more »: beside « Omen of Chance », « + 2 more » read as two more of them.
- **The names left out are said on one line for the rules and one for the items**, the names in white and bold: « Items left out: **Patched Ring** and **2 others** »; **the failure of the files starts with its cause**, since « Try again » says that nothing was built (owner, 2026-12-24).
- **At the foot of a phone, the messages are short**: no name of a file, one line each, on a full background, so that the page doesn’t show through.
- **« Welcome back » is one line in cream above the first title**, without a box.
- **Without JavaScript, the message takes the place of the questions**, on `--color-surface`, with a cream line on its left.
- The reasons of a refused item are 14 px high on a phone, one line even at 320 px, without a full stop.
- **Checked on the owner’s phone** (a Poco, Firefox, 2026-12-23): nothing to change.
- **An image is loaded when the page comes near it** (`docs/mockups/home/js/images.js`; the weight: [specs.md, Constraints](../specs.md#constraints)); the acts and the grounds are WebP at the quality 60.

Decided by the owner on 2026-12-23, on the legal notice (step 7b-2; the state « The legal notice » of the mock-up):

- **The legal notice has the look of the one of Exile Market, in cream**: the header and the footer of the home page, the title in capitals on the cubes (38 px and centred on a computer, 25 px on the left on a phone), one column of 720 px, white headings (they can't be clicked), cream links, white under the pointer.
- **The button back to the home page is outlined**: 46 px high, a line of `--color-line`, over which a cream line draws itself clockwise in 0.7 s under the pointer or the keyboard focus; at once with reduced motion.
- **« Sylent » is the only name shown**, on the notice as in the footer, where « by Sylent » leads to sylent.art.

Decided by the owner on 2026-12-23, on the not-found page (step 9a; the state « The not-found page » of the mock-up):

- **The layout of the one of Exile Market, in cream**: a huge 404 at 5 %, 170 to 440 px high, on the left of a computer and at the top of a phone; in front of it, in the second half of a computer screen, « Loot not found » in the look of a page title, its sentence close under it (4 px), then the outlined button.
- **Both languages, one under the other**, English first, 48 px apart, each with its title, its sentence and its button, as on Exile Market (owner, 2026-12-27; built at step 14b).
- **The cubes stay behind the header and the footer**, never behind the 404: both together were too heavy.

## Logo

The logo is « The ring » (owner, 2026-12-30): the mark the owner drew for Pathweaver, closed that day, its P turned into an F. Two rings of a triangle pointing down, every edge flat or at 60°: the outer one in three bars, in Cream, the inner one the F, in white; bars of 28 and gaps of 21, which give every point (`docs/mockups/home/js/logo.js`). Its angles are those of the cubes behind the page, a quarter turn apart. In the header, 26 px beside the name in capitals.

**The icon is « The small ring »** (owner, 2026-12-30): the logo with bars of 2 and gaps of 1, drawn on a grid of 16 so that its flat edges fall on whole pixels in a browser tab, but for the foot. For the icon only: the logo keeps its proportions. **It has no ground** (owner, 2027-01-01): on a dark browser, the colours of the logo; on a light one, its negative, the F in `#15141a` and the frame in a darkened Cream, `#8a7443` (4.5:1 on white, where Cream has 1.3:1). The SVG follows the scheme of the browser, as the icon of Pathweaver does; the ICO, which can't, holds the negative, whose F hardly shows on a dark tab: a limit known, for the browsers that don't read the SVG alone. The icon of an iPhone holds the negative too, on Cream, since iOS shows no transparency.

**Its licence** (owner, 2027-01-01): the drawing is under CC BY-NC-ND 4.0, as the mark of Pathweaver, not under the MIT licence of the code ([LICENSE-BRAND.md](../LICENSE-BRAND.md)).

**The preview card is « The loot »** (owner, 2026-12-23): the logo, the name in capitals and the address, on the ground of the dark fantasy theme darkened at the middle, among eight drops drawn with the colours of that theme. No sentence, so that one image serves both languages; the name stays whole when an application crops the card to a square. It shows an image of the game, with the risk accepted for the site ([external-services.md](external-services.md#path-of-exile-2-grinding-gear-games)). Both: [docs/mockups/brand.html](mockups/brand.html).

**Which one where**: the logo in the header (26 px, 8 px from the name) and on the card (140 px); the icon for the tab of the browser and the home screen of a phone, from 16 px up. At 16 px, the edges of the logo fall between two pixels: the icon takes its place.

## Colors

Neutral blacks and whites, one accent, one colour for the errors. A token is named after its role, never after its hue. The contrast is the one of a text on `--color-background`, then on `--color-surface`, its worst ground (WCAG AA asks for 4.5:1).

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--color-background` | `#0a0a0a` | The page, an answer not chosen, the path to copy | |
| `--color-band` | `#0d0d0d` | The band of the install guide, the name of a card | |
| `--color-surface` | `#1a1a1a` | What stands on the page: a card, the field, a message | |
| `--color-row`, `--color-row-alt` | White at 5 %, at 2 % | The rows of the items, one in two; the card of the loot level | |
| `--color-border` | `#262626` | The line around a surface, under the banner | |
| `--color-line` | `#404040` | The line around an answer or a button, the thread of the slider | |
| `--color-text` | `#ffffff` | Titles, texts, whatever is under the pointer | 19.8, 17.4 |
| `--color-text-soft` | `#d4d4d4` | « Path of Exile 2 » over the title, the note of the preview, the names left out | 13.4, 11.7 |
| `--color-text-weak` | `#a3a3a3` | Hints, second lines, the legal notice, the footer | 7.9, 6.9 |
| `--color-text-faint` | `#858585` | The banner of Ko-fi, the dashed line of the field | 5.4, 4.7 |
| `--color-accent` | `#ece0c8` | Cream: what is chosen, a link, the download, what comes next | 15.1, 13.3 |
| `--color-on-accent` | `#17120a` | A text on cream | 14.2 on cream |
| `--color-accent-deep` | Cream at 62 % on the background | The line of the Discord message under the pointer | |
| `--color-glow` | Cream at 45 % | The halo of a chosen card, of the download under the pointer | |
| `--color-focus` | `#ffffff` | The outline of the keyboard focus | 19.8, 17.4 |
| `--color-error` | `#f2a08e` | A refused item, a failed download | 9.6, 8.5 |
| `--color-unlit`, `--color-torch`, `--color-torch-halo` | `#26231e`, `#ffdca6`, `#ffb25c` | The letters of a title before, then while the tip of the weapon goes by | |
| `--color-tile-light` | `#4a453c` | The light behind the image of a weapon or of a waystone | |
| `--color-hidden`, `--color-hidden-line` | `#c4c0b2`, `#8b877a` | A drop the filter hides, on the preview | 10.9 |

The colours of the drops themselves are the ones of the themes of the filter ([Themes of the filter](#themes-of-the-filter)), read from `src/lib/themes/`, never copied into a token.

## Typography

**Manrope** for the site and **Alegreya SC** for the labels of the drops, both under the SIL Open Font License, served by the site itself; the paths and the shortcuts in the monospace of the system (`--font-text`, `--font-drop`, `--font-code`). One size per role, for a phone, then from 1000 px:

| Token | Phone | Computer | Weight | Use |
|---|---|---|---|---|
| `--size-display` | 30 to 37 px | 54 px | 800 | The first title |
| `--size-group` | 35 px | 44 px | 800, capitals | The title of a group |
| `--size-page` | 25 px | 38 px | 800, capitals | The title of a page of text (the legal notice) |
| `--size-step` | 25 px | 25 px | 700 | A step of the install guide |
| `--size-question` | 18 px | 20 px | 700 | A question, a heading of the legal notice |
| `--size-action` | 17 px | 17 px | 800, 700 for the preview | The download, the name in the header, the title of the preview |
| `--size-lead` | 16 px | 18 px | 400, 200 for the game | Around the first title: the game over it, the sentence under it |
| `--size-body` | 16 px | 16 px | 400 | A text |
| `--size-answer` | 15 px | 15 px | 600, 700 chosen | An answer in words, an item added, the loot level |
| `--size-label` | 14 px | 15 px | 400 | A hint, the footer, the banner |
| `--size-small` | 13 px | 13 px | 400 to 700 | A second line, a small link, the path to copy |
| `--size-tile` | 12 px | 13 px | 600, 800 chosen | The name of a card |
| `--size-caption` | 12 px | 12 px | 400 to 800 | A note on the preview, the name of the file, the headings of the footer |
| `--size-tag` | 11 px | | 600 | The names of the themes and their examples, on a phone only |
| `--size-watermark` | 68 px | 84 px | 800 | The number behind a step |

Line heights: 1.15 for a title (`--line-title`), 1.2 for a line on its own (`--line-tight`), 1.35 for a heading (`--line-heading`), 1.55 for a text (`--line-body`). Letters: tight for the titles (−0.045 em, `--tracking-title`), slightly for the headings (−0.015 em, `--tracking-heading`), wide for the small capitals (0.1 em, `--tracking-wide`). A drop is drawn at 47 % of the size the filter writes on a phone, 52 % on a computer, 43 % on a laptop (`--drop-scale`).

## Spacing

`--space-N` is N × 4 px: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 and 80 px.

- **4 px**: between a title and its hint. **8 px**: between two cards, two answers, two drops. **12 px**: between a question and its answers. **16 px**: inside a surface.
- **20 px**: the margin on each side of the screen (`--gutter`).
- **32 px**: between two questions. **48 px**: between two blocks, between the two columns. **80 px**: over the title of a group, where the weapon goes by.

Two values are outside the scale, tuned by eye by the owner on 2026-12-23: the text of a card is moved down by 1.25 px (`--nudge-tile`), the one of the download by 2 px (`--nudge-action`). And 10 px between « Path of Exile 2 » and the first title.

## Layout and shapes

- **The header** is 56 px high (`--height-header`), under the donation line, 37 px (`--height-donation`).
- **The content** is 1120 px wide at most (`--width-content`): on a computer, the questions on 660 px (`--width-questions`) and the preview beside them. The legal notice is one column of 720 px (`--width-notice`), a line of text 68 characters at most (`--width-text`). In the install guide, a line is 56 characters at most (`--width-step`), and what is copied there, a path or the prompt, 540 px (`--width-copy`).
- **Two breakpoints**, written as numbers in the media queries: from **640 px**, more cards on a line and the weapons at their full width; from **1000 px**, the two columns and the sizes of a computer. Under 350 px, three weapons on a line instead of four, so that « Quarterstaff » holds. On a computer screen of 800 px high or less, the preview tightens, so that it stays whole with the download.
- **Every corner is square**: no radius, but for the dots of the Discord message. The headings of the footer are cut at the angle of the logo, near enough for the eye.
- **No shadow** to lift a surface: a line, or a black a little lighter. A black shadow only behind a text over an image or over the cubes.

## Components

Every state is on [the mock-up](mockups/home.html). The keyboard focus is the same everywhere: a white line of 2 px, 3 px away. A button whose files are being built no longer answers the pointer (owner, 2026-12-25).

| Component | At rest | Under the pointer | Chosen or active | Off |
|---|---|---|---|---|
| Download (`--height-action`, 54 px; 46 px on a laptop) | Full cream | White, with a halo | | 55 % (`--opacity-busy`), while the files are built |
| Button (`--height-button`, 46 px) | A line of `--color-line` | A cream line draws itself around it | | |
| Small button (`--height-choice`, 44 px): « Reset to defaults », and « Install in my game folder », in cream | A line of `--color-line`, or cream | A white line | | 55 %, while the files are built |
| Answer in words (`--height-choice`, 44 px) | A line of `--color-line` | A white line | Full cream, in bold | 45 % |
| Card with an image | A line of `--color-border`, the name on a band of 35 px | A white line, the image grows by 6 % | A cream line and its halo, the name in bold on cream; the images not chosen step back | |
| Slider of the loot level | A thread, seven marks, a bar of 3 × 23 px in a zone of 40 px | A halo | The bar grows while it is held | |
| Field of the items | A dashed line of `--color-text-faint` | | The name of the item in cream, for a moment | 50 %, at 20 items |
| Link, and a button that reads as one (44 px): « Remove », « Read it all », « Only the filter… », « Back to… » | Cream, 600, never underlined | White | | |
| Path to copy | A line of `--color-border` | A cream line | « Copied », for a moment | |
| Discord message (51 px) | A line of `--color-border`, on `--color-surface` | A line of `--color-accent-deep` | | |
| Message | A surface with a cream line of 2 px on its left | | | |

What is chosen is never told by the colour alone: its name is also in a heavier weight, on a full ground.

## Motion

- **What changes under the pointer changes under a mouse alone** (`@media (hover: hover)`): a finger would leave lit what it has just touched, an answer taken off above all (step 11a). The outline of the focus and its colours stay for the keyboard.
- **0.2 s** for whatever changes under the pointer (`--time-hover`); **0.7 s** for a line that draws itself (`--time-draw`).
- Four curves: `--ease-draw` for a line or an image, `--ease-rise` for what comes in, `--ease-slide` for the hand of the slider, `--ease-settle`, which goes a little too far then comes back, for what lands.
- What moves on its own does it once, when the page opens: « Path of Exile 2 » rises in 1.4 s, then lights up once, lightly, so that the visitor knows which game this is (owner, 2026-12-23), the Discord message is typed in about 3 s. The rest answers the player: the scroll (the weapons and their torch), the pointer (the cubes), an answer.
- **With reduced motion**, everything is in its place at once: no light under the pointer, the titles lit, the weapons laid down, the lines drawn, the message typed.

## Tone of the texts

Decided with the owner on 2026-12-18:

- **Short and direct**: get to the point as fast as possible and keep the experience easy; one idea per sentence, no marketing filler.
- **The vocabulary of the players**: loot filter, drop, waystone, SSF, the item names of the game as they are written in it.
- **English first, in British spelling** (colour, armour, personalised), the spelling of the game; in the French version (cycle 2), the player is addressed with « tu », in French typography.
- **« licence » is the noun** in every text the player reads (the header of the generated file, the footer, the legal notice): « the MIT licence » (decided by the owner on 2026-12-19, at the review of step 4c). « MIT License », the first line of NeverSink's own text, is a name and stays as he writes it. The documents of the project keep « license », as the files of the repository are named.
- How the calls to action and the errors are worded: written with the wireframes (roadmap.md, step 5).

## Icons and images

- **The images of the game** make the page alive: the acts, the classes, the weapons, the waystones, a ground for each theme. They belong to Grinding Gear Games; their sources are in [NOTICE.md](../src/assets/game/NOTICE.md), the risk accepted by the owner in [external-services.md](external-services.md#path-of-exile-2-grinding-gear-games).
- WebP, at the size they are shown, the large ones at the quality 60; loaded when the page comes near them (`src/scripts/near-screen.ts`, and `docs/mockups/home/js/images.js` on the mock-up).
- **No drawn icon**, but for the logo of Discord, black and whole.
- The cubes, the spear of the install guide and the thread of the slider are drawn by the code; their measures stay with their drawing.

## Accessibility

- **Contrast**: every text is at 4.5:1 or more on its ground, the weakest, the banner of Ko-fi, at 5.4:1 ([Colors](#colors)); a title over a weapon at 9:1 at worst. The line around an answer not chosen is faint (1.9:1): its white words tell it, not its line.
- **Focus**: white, always visible, on the answer itself although its native field is hidden from the eye.
- **To press with a finger**: 44 px high at least for an answer, the download, a button and the path to copy; 40 px for the slider, 40 × 32 px for EN and FR.
- **Alternative texts**: the images repeat the name written under them, so theirs is empty; the logo, the weapons and the cubes are hidden from the screen readers.
- The page holds from 320 px wide.

## Set aside

<!-- The options compared and not kept, with the reason, so that they are not proposed again. -->

- **Five other controls of « Scrolls and quality »** (2026-12-31): the thread of the loot slider, one per line; four buttons joined; the image of the item as the cursor, which grows and lights up; a mixing desk of six faders (the least height); the tiles of the weapons with four notches. The owner preferred to see the result at once. With them, « Miscellaneous » as the title, which doesn't say what is set there.
- **Three other looks of the S tier** (2026-12-31): an ink text with a border of the theme, a text and a border of the same strong colour, a white slab without a border; NeverSink's own red text and border, since the owner wanted them proper to each theme. **A darker parchment for the A tier**: in grimoire, it came close to the useful currency.
- **The choice « Campaign » or « Endgame » before the stages** (2026-12-27), « Endgame » having been preferred to « Maps (atlas) »: the six stages now stand at once.
- **Two other layouts of the stages with their loot levels** (2026-12-27): large tiles, the campaign then the endgame (they push the classes far down); a ladder, one line per filter with its level on a thread (clear when the slider moves, more technical for a beginner). With them, the slider that stands on the level of the stage chosen, and jumps with it.
- **The question « Progression » taken off, its stage chosen in the preview** (2026-12-27): recommended by Claude Code, since it changes nothing in the pack; the owner preferred to bring the loot level beside it, which explains both.
- **The honeycomb turned by 15°, and eight other textures of the background** (2026-12-27): squares, graph paper, triangles, diamonds, stars, octagons, chain mail and scales, or none, compared with sliders for their angle, their size and their line. Squares are the grid of Exile Market.
- **Exiled Exchange 2 credited in the footer and in the legal notice** (2026-12-27): a competitor of the owner’s Exile Market, named beside it; its licence asks for its notice with the file, not for a place on the pages.
- **The button that installs over the four steps, or under the download button** (2026-12-24): the first keeps a long guide that the button makes useless; the second puts two large buttons one under the other, takes 50 px of a screen already full, and works on Windows alone.
- **The whole prompt in a window over the page** (2026-12-24): one more thing to close, for a text that fits in the page.
- **The prompt for an AI agent as one folded line**, under the steps or under the systems (2026-12-24): a card that shows its first lines and copies with one click is simpler.
- **The line for the player who downloads again smaller and apart**, and its « its name may end in “(1)” » (2026-12-24): the guide took more height, and the player understands without it.
- **On the not-found page** (2026-12-23): a dashed label « The Lost Page », marked « hidden », over the title; the honeycomb behind the 404; the 404 at 13 %, then 9 %.
- **A sweep of light over « Path of Exile 2 »** (2026-12-23), lost in letters that thin: the whole name lights up instead; and the legend of the dashed drops, « Dashed: hidden in the game at this level », which said again what « hidden » says beside each one.
- **The values written by hand during the mock-up** (step 8): sizes a point apart (19 px for « Path of Exile 2 », 17 and 19 px for the headings of the legal notice) and greys nobody tells apart (`#c9c9c9`, `#b9b6af`, `#111111`), brought to one value per role.
- **Four styles of the site** (2026-12-23): Labels (sober, verdigris), Codex (light, an illuminated manuscript), Temper (tempered steel) and The floor (a dungeon floor in WebGL behind the preview). None is the art direction of the owner, who wants the look of Exile Market; their page is in the Git history of the branch of step 7a.
- **Icons drawn for the tiles** (2026-12-23): the owner wants the real images of the game, which make the page alive.
- **The swords, the common spears and the mixed set** as separators, the weapons coming from the left or from both sides, a weapon higher than its title, Atziri's Contempt on « Your items », « Optional » in every form (a tag, a small line, after the title in grey), the ten other ways to bring in the titles (Glide, Mist, Engraving, Unsheathed, Echoes, Impact, Slash, Forge, Honeycomb, Loot drop), the notes under the install guide (one filter only, the next filter, no update by themselves), the outlined download button, the plain preview, the honeycomb behind the whole page (2026-12-23).
- **The logo « The labels »** (owner, 2026-12-23 to 2026-12-30): an F made of loot labels, a white stem, the first label in Cream, the second in white, the last at 30 %, hidden by the filter; and its icon « Two labels », without the hidden one. The ring of Pathweaver, which the owner drew and likes better, took their place.
- **The icon on a square of `#0a0a0a`** (2026-12-23 to 2027-01-01): it looks cheap, like a terminal of the sixties (owner).
- **For the ring** (2026-12-30): its P kept, with the frame, the letter or both in Cream, a P for a name in F; the F in Cream in a white frame; and as the icon, the F alone, in Cream or in white, easier to read at 16 px but without the ring.
- **The eight other logos of the first round** (the cell, the stamp, the one that matters, the sieve, the filter blade, the hammer, the anvil, the drop), the owner keeping « The labels »; the filter blade was liked, but it recalls FilterBlade, the site of NeverSink (2026-12-23).
- **The eight variants of « The labels »** (two labels, the hidden label, tempered, one piece, in the cell, leaning, the list, the beam), **the five other sliders** (filled thread, named levels, cells, the loot left, torch) and **the other layouts of the install steps** (cards, big numbers, small screens, one at a time, strip), the numbers in hexagons, behind the titles or outlined, an arrow between each step, and a plain arrowhead at the end of the line (2026-12-23).
- **The box « Enjoying Filtersmith? »** beside the install guide, and the first title « Forge your PoE2 loot filter in a minute. » with its line on the nine questions (2026-12-23).
- **« Undo » in place of « Reset to defaults » once clicked**, with « Back to the defaults » beside it (2026-12-23): noise, for answers given again in a few clicks.
- **« Forget my answers »** (2026-12-23): a player doesn't know what it does. **« Reset to defaults » beside the first title**, shown once an answer has changed, with « Undo » after it: taken off the same day, its wording liked; it went after the items.
- **The beiges Sand** `#e0c9a6`, **Gold** `#d8b67e` **and Clay** `#cfae92`, **the shards of Exile Market and its square grid** (2026-12-23).
- **« Try again » beside the download button turned off**, “Now install them: 4 steps, just below ↓” and the name of the file at the foot of a phone (2026-12-23): one dead button, and a foot that took a third of the screen.
- **With items on a low screen** (2026-12-24): every drop kept but smaller, hard to read; the names left out folded behind « 4 names left out », which hides a warning behind a click, or a sentence each, 854 px for a screen of 650.
- **Three icons for « The labels »** (2026-12-23): the logo as it is (its edges fall between two pixels at 16 px), its three labels tuned to the grid (the hidden one is a grey spot at 16 px), and the same in black on cream.
- **Two preview cards** (2026-12-23): the one of Exile Market with the logo and the honeycomb, which doesn't say what the tool does, and the name with Saitha's Spear behind it.
- **Ten themes of the filter** (2026-12-19), kept on the page of the themes and in the backlog for later: slate, moss (normal); ember, frost, royal velvet (high); neon, inferno, signal (explosive); abyss, phosphor (fun). The owner preferred dark fantasy, ink and vellum and grimoire; each theme kept costs its test in the game.
- **NeverSink's font sizes as they are**, and the « strong » scale (2026-12-19): NeverSink's sizes are almost all at 40 or 42, so the size barely tells the rarity; the strong scale risks unreadable common drops at 1080p.
- **NeverSink's beams as they are**, and the beams for the red tier only (2026-12-19): the brief keeps the beams for the very large drops, and a `Temp` beam still signals the drop.
- **The actions a block doesn't write** (2026-12-19): left to the game (the light backgrounds of grimoire unreadable); text and background together but the gear left to the game, and every colour with the borders only where NeverSink writes them (both less even); every action written with one text for the gear (a rare and a magic item alike); every colour without any border (tried: the labels flatter, the tiers less clear on the dark ground).
