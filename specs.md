# Specifications

What Filtersmith says and does, from the owner's brief of 2026-12-18 and the decisions taken the same day. Behavior and content only: the technical choices are in [docs/technical-choices.md](docs/technical-choices.md). What the brief left open is listed in [Open questions](#open-questions), not decided here.

## Goal

> “Your loot filter in a minute”

A static website that generates a personalised **loot filter for Path of Exile 2** from a short questionnaire, with **muted visual themes** close to the mood of the game (« dark fantasy » by default) instead of the bright default colours. The player answers a few questions, sees a live preview, then downloads their filters: one `.filter` file for each stage of the game.

The filter is not written from scratch: it is built on top of **NeverSink's filter for PoE2** (MIT license), the reference filter of the game, which Filtersmith themes and adjusts to the player's profile.

Scope of the V1:

1. The questionnaire (on-boarding).
2. Three themes (dark fantasy by default, ink and vellum, grimoire), with a live preview.
3. The generation and the download of the filters: a pack of filters, one for each stage of the progression, built with the player's answers ([The pack of filters](#the-pack-of-filters)).

Later, in [backlog.md](backlog.md): more themes, a profile shareable by link, the console, content pages (guides, gallery of themes, patch notes). The French version comes in cycle 2 ([Content](#content)).

## Success criteria

Decided by the owner on 2026-12-18 (open question 1), checked some weeks after the launch (process.md, Launch):

1. The generated filter loads in the game without an error at the 8 loot levels, after each update of NeverSink's base (checked by hand, [Validation in the game](#validation-in-the-game)).
2. A first-time visitor downloads their filters in under a minute, at desktop width, with the suggested answers.
3. The filters are downloaded every week, and some visits come from the players' forums or Reddit: read in the visit counter ([Contact details and legal information](#contact-details-and-legal-information)), the downloads as the event `filter-downloaded`, the origin as the referrer.

## Audiences

- **The players of Path of Exile 2 on PC**, English-speaking first (the largest community), then French-speaking (cycle 2), who want a good filter without learning a filter editor: newcomers to the game or to filters, and players who find the existing tools too detailed. They come to get a file, quickly.
- They must find, before acting: that the tool is free and runs without an account; what the questions change; a preview of what the filter looks like; how to install the file in the game; that it is built on NeverSink's filter, which they may already know.
- The V1 is **PC only**: the console needs the filter to be sent to the player's pathofexile.com account (OAuth of Grinding Gear Games), out of the V1.

## Value proposition

- **Positioning**: FilterBlade (by NeverSink) and poe2filter.com already exist and go very far in the settings. Filtersmith doesn't compete with them: it stands out by its **simplicity** for the beginners (a few questions, a filter ready in a minute), by **a pack of filters that follows the progression**, from the first act to the maps, so that the player moves to the next file from the game without coming back to the site (decided by the owner on 2026-12-19), and by **themes consistent with the mood of the game**.
- **Proof**: the base is NeverSink's filter, credited and linked; the preview shows the theme before the download; the questions are visible at once.
- Filtersmith **never presents itself as an official tool** of Grinding Gear Games or of NeverSink.

## Main action

Answer the questionnaire, look at the preview, **download the filters** (the pack, or the one `.filter` of the stage where the player plays: [The pack of filters](#the-pack-of-filters)), then install them in the game following the instructions shown on the site ([Player install text](#player-install-text)). The answers are never sent: the files are generated in the browser.

Local filter files **do not update by themselves**: they must be generated again after some patches. The page no longer says so (decided by the owner on 2026-12-23: the install guide holds its steps, and one line for the player who does it).

**The answers are kept between visits** (decided by the owner on 2026-12-18, open question 16): the `Profile` is saved in the browser (`localStorage`, on this device only, never sent), so that a player who comes back after a patch finds their answers and downloads their filters again at once. A button after the questions, « Reset to defaults », clears them, the items pasted included, and brings back the suggested answers (decided by the owner on 2026-12-23, in place of « Forget my answers », whose name didn’t say what it does; it doesn’t undo itself, decided the same day: one more button is noise; a line that only a screen reader reads says that it is done). A saved profile that no longer matches the questionnaire (a question added or changed) is read as far as it can be, and the rest takes the suggested answers.

**The phone visitor** (decided by the owner on 2026-12-18, open question 13): the page stays fully usable at phone width, the download included, but a short note says that the filter is installed on a PC and invites the visitor to open the page on their computer. Since the answers stay on the device, they must be given again there; the profile shareable by link (backlog) would carry them.

## Content tree

The V1 is one page that does the job, plus the legal notice. The content pages (guides, gallery of themes, patch notes) wait in the backlog; the structure is drawn in Excalidraw when they come.

## Pages

The layout of each page is agreed on the wireframes, then the mock-up is the reference (roadmap.md): for the home page, [docs/mockups/home.html](docs/mockups/home.html), approved by the owner on 2026-12-23, its look in [docs/branding.md](docs/branding.md).

### Home page (`/`)

The layout was agreed on the wireframes ([docs/wireframes/home.excalidraw](docs/wireframes/home.excalidraw), layout A, approved by the owner on 2026-12-19, with the layouts set aside, B « preview first » and C « quick start », at the bottom of the file; the group of the items drawn in version 5, approved on 2026-12-22), then changed on the mock-up, which the wireframes don’t follow. Its blocks, in order:

1. **The Ko-fi line**, thin, above the header (“Filtersmith is free. Support it on Ko-fi”), once the legal notice allows it ([Contact details and legal information](#contact-details-and-legal-information)); then **the header**: the logo and the name, and on the right the two languages, « EN » and « FR ».
2. **The title**: « Path of Exile 2 », the title “Your loot filter in a minute”, and one line, “Pick up what matters”; then the link to the Discord server of the owner, “Join us on Discord”, drawn as a message of the server, as on exile-market.sylent.tools (asked by the owner on 2026-12-23). At phone width, the note that the filter is installed on a PC follows it ([Main action](#main-action)).
3. **The questionnaire** ([The questionnaire](#the-questionnaire)), in three groups with a title each: « Your character » (questions 1 to 4, with question 8 in the block of question 1), « Your loot » (5 to 7), « The look » (9), without numbers in front of the questions; then the optional group « Add your items », the field where the player pastes an item copied in the game, and the list of the items added ([Your items](#your-items)); then the button « Reset to defaults » ([Main action](#main-action)).
4. **The live preview** ([The preview](#the-preview)): a set of example drops shown with the theme, the loot level and the profile, updated at each answer; the drops the chosen level hides are drawn dashed and marked « hidden »; the player’s items come first, with their look ([Your items](#your-items)). It is indicative: the exact font and frame come from the game.
5. **The download** ([The pack of filters](#the-pack-of-filters)): the button « Download the filters » (rather than « your filters », decided by the owner on 2026-12-27: a player may take them for someone else), attached under the preview, then the name of the archive and « 6 filters », on a computer, then the link “Only the filter of this stage” with the name of that file. No size is said (decided by the owner on 2026-12-24): about 200 KB, it changes with the answers and helps no one decide.
6. **The install instructions** ([Player install text](#player-install-text)): one guide per system, Windows, Linux and Mac, the one of the visitor shown first, in four steps; in two for Chrome, Edge or Opera on Windows, where a button writes the filters in the folder of the game, the four others folded under them. On a computer, a card under the systems gives a prompt for an AI agent ([The prompt for an AI agent](#the-prompt-for-an-ai-agent)).
7. **The footer**, in four columns: « Legal » (the legal notice), « Project » (« Report a problem », the issues of the repository; NeverSink’s filter; « Support NeverSink », once the legal notice allows it), « Community » (“Join us on Discord”) and « Other tools » (Exile Market, the owner’s other tool for the game; Pathweaver left it on 2026-12-30, its website closed); then the credits, “Built on NeverSink’s loot filter for PoE2 – MIT licence” and “French item names from the RePoE fork – MIT licence” (step 14c-1; Exiled Exchange 2 isn’t named on the pages, decided by the owner on 2026-12-27: [docs/branding.md](docs/branding.md#set-aside)), and the statement that Filtersmith is not official, with the trademark on a line of its own; then the name of the site and “by Sylent”, which leads to [sylent.art](https://sylent.art), the owner’s main site, over the logo as a watermark. The sentence on what Filtersmith adds to the filter is gone from the page (decided by the owner on 2026-12-23).

**On a computer** (from 1000 px), two columns: the questionnaire then the install instructions on the left, and on the right the preview and the download, which follow the whole page, held at the middle of the screen, so that each answer shows at once and the button is always at hand. **At phone width**, every block stacked in the order above, the download button alone staying at the foot of the screen down to the footer.

**Its states** (drawn on the mock-up, in its list « State of the page », approved by the owner on 2026-12-23):

- **Welcome back**: a visitor whose answers are saved finds them, with a line above the questions (“Welcome back: your answers are restored from this device.”); « Reset to defaults » clears them.
- **Loot level changed by hand**: the slider leaves its middle, the level under each of the six stages follows, and so does the preview; the card adds for whom the level is, and a link, “Back to the suggestion”, which clears the shift. The link is there for any shift, even when an end of the scale holds the level of the stage chosen (a player who asked for more loot, at « Acts 1–3 »: its level stays Soft, and the other files are still moved).
- **Your items**: an item added (“**Recurve Bow** pasted” in the field, for a moment, and its line first in the list); a unique added, whose line says “every unique of this base”; a text not recognised, with its reason under the field, on one line; an item whose base is gone, said on its line; 20 items, the field turned off ([Your items](#your-items)).
- **Building the files**: the button is turned off and says “Building the filters…”. An answer changed meanwhile is in the files that come: they are built again before they are given.
- **Downloaded**: “✓ Downloaded · <file name>” (the name of the file on a computer only, so that the foot of a phone stays low), then a link that stands out, “Now install them: 4 steps”; the button becomes « Download again ». After the link of one filter alone, the name is the one of that file, the link says “Now install it: 3 steps”, the install guide follows ([Player install text](#player-install-text)), and the button stays « Download the filters », since it gives the pack, not that file again (decided by the owner on 2026-12-24). **An answer changed after a download, or after a failure, brings the button back to « Download the filters »**: the files downloaded no longer hold it.
- **Something left out**: under the lines of a download, one line for the rules (“Rule left out: **Bows**, gone from NeverSink’s base”) and one for the items (“Items left out: **Patched Ring** and **2 others**”), however many there are, so that the message stays on the screen (decided by the owner on 2026-12-24); the list of the items names each one with its reason ([Generation pipeline](#generation-pipeline), step 6).
- **A base file didn’t load**: a message under the button (“NeverSink’s files didn’t load. Check your connection, then reload the page and try again.”) and « Report a problem »; the button itself becomes « Try again », rather than a second button beside one turned off, and asks again for what failed, the pack or the one filter. A pack one of whose files is missing isn’t given. Reloading is said since a new version of the site, put online while the page is open, takes the former files away: trying again would then always fail, and the answers are kept (decided by the owner on 2026-12-24).
- **A file not built**: the text doesn’t read back as it was written (step 7 of the pipeline), a bug: “The filters couldn’t be built: this is a bug of Filtersmith, not of your answers.” and « Report a problem ».
- **JavaScript off or failed** (at once when it is off; ten seconds after the rest of the page when the script of the tool didn’t load, thirty at most after the page is read): in place of the questions, the preview and the download, a message that the filter is built in the browser, with JavaScript, and a link to NeverSink’s filter as it is, on GitHub; the install instructions and the rest of the page stay.

Acceptance criteria:

- A visitor who answers the questions with the suggested values downloads their filters in under a minute, at desktop width.
- The six stages show at once the loot level of their filter; moving the slider changes the six levels, the preview and the files.
- Every answer that changes the filter of the stage changes the preview at once, without reloading the page; on a computer, the preview and the download stay in view while the questions scroll.
- A drop that the chosen loot level hides is marked as hidden on the preview.
- Every downloaded file loads in the game without an error, at each of the 8 loot levels (checked by hand in the game: [Validation in the game](#validation-in-the-game)).
- The header of the downloaded file names Filtersmith and its version, NeverSink's version, the credit and the whole MIT license, the disclaimer ([Contact details and legal information](#contact-details-and-legal-information)), the date and the summary of the profile ([Generation pipeline](#generation-pipeline)).
- The questionnaire is usable with the keyboard only, every field has a visible label, and the focus is visible.
- No answer is sent to a server: the site works with the network cut once the page and the base files are loaded (the visit counter then counts nothing, without an error).
- A visitor who comes back finds their answers; « Reset to defaults » brings back the suggested answers.
- On a computer, the download button is on the screen from the first scroll to the end of the page, and what is said under it too, on a screen of 1280 × 650 px with items, unless a rule was left out; at phone width, at all times down to the footer.
- The last step of the install guide names the file of the stage chosen in question 1, and the path of the folder is copied with one click.
- In Chrome, Edge or Opera on Windows, « Install in my game folder » writes the six filters in the folder the player picks, the same as those of the archive, and changes nothing else in it; another folder gets nothing, the one where the game is installed included.
- On a computer, the prompt for an AI agent is copied whole with one click, and can be read whole on the page.
- An item copied in an English or a French client and pasted in the field is added to the list at once, and every item of its base and rarity stands out in every file of the pack; a text the field can’t read is refused with the reason on one line; an item is removed with one click.
- At phone width, the page is readable and usable and a note says that the filter is installed on a PC ([Main action](#main-action)); a mouse tells a computer, which never shows it, however narrow its window.

### Legal notice (`/legal-notice/`)

The look of the notice of exile-market.sylent.tools, in cream (decided by the owner on 2026-12-23): the title on the cubes of the background, one column (about 720 px wide on a computer), white headings, cream links, in this order ([Contact details and legal information](#contact-details-and-legal-information)): the publisher, the host, the personal data (the visit counter, the answers kept in the browser, the logs of the host), the credits (NeverSink's filter and its MIT license, the fonts), the trademarks (Path of Exile belongs to Grinding Gear Games, Filtersmith is not affiliated), and an outlined button back to the home page. The words are in `src/content/<language>/legal.json`. French law (LCEN) requires it, the publisher being in France, whatever the language of the site: in English, and in French under `/fr/mentions-legales/`. One page holds the personal data too: with no form and no account, a separate privacy policy would say little more.

### Not-found page

“Loot not found”, then “This page doesn’t exist, or your filter hides it”, and an outlined button back to the home page, in front of a huge 404: the layout of the not-found page of exile-market.sylent.tools, in cream (decided by the owner on 2026-12-23). GitHub Pages serves one file, `404.html`, for every missing address: it holds both languages, English then French under it, each with its button, as on exile-market (decided by the owner on 2026-12-27).

## The questionnaire

The answers are stored in a typed `Profile` object, serialisable to JSON (so that a shareable link can encode it later).

| # | Question | Answers |
|---|---|---|
| 1 | **Progression** | The six stages of [the pack](#the-pack-of-filters) at once, each with the loot level of its filter under its name (decided by the owner on 2026-12-27, in place of « Campaign » or « Endgame » first): « Acts 1–3 » and « Acts 4–6 » of the campaign, then the waystone tier, in four ranges (« Tier 1–5 », « Tier 6–10 », « Tier 11–14 », « Tier 15+ »). One answer; suggested: « Acts 1–3 ». **It changes nothing in the six files**: it chooses the filter the preview shows, the one the link of one filter alone gives, and the one the install guide names. Its line says so, one sentence per line: “You get all six filters, each with its own amount of loot.”, then “Pick a stage to see its filter in the preview.” |
| 2 | **Class** | One or more of the 10 classes (Warrior, Ranger, Witch, Sorceress, Mercenary, Monk, Huntress, Druid, and the two that came with the 1.0, Shadow and Duelist); the ascendancy isn’t asked (decided by the owner on 2026-12-19). The classes fill in the weapons and the defence (several classes: all of theirs, [What each class fills in](#what-each-class-fills-in)), which the player then changes, and which another click on a class leaves as they are; they change nothing else in the filter. |
| 3 | **Weapons** | One or more, main hand (crossbow, bow, spear, quarterstaff, one-hand mace, two-hand mace, one-hand sword, two-hand sword, dagger, sceptre, wand, staff, talisman, trap) and off hand (shield, buckler, quiver, focus). Both hands are one answer: with one weapon ticked, every weapon left unticked counts as not used, the off hand included ([The rules of the build](#the-rules-of-the-build)). Its line says what the answer does: “Pick one or more: their rares stand out, and the other weapons are hidden from act 2 (rare ones in maps only). Pick none and nothing is hidden.” |
| 4 | **Defensive layer** | One or more of the six families of armour bases: armour, evasion, energy shield, armour / evasion, armour / energy shield, evasion / energy shield. It is about the four pieces of armour (body armour, boots, gloves, helmet), not about the shields, which are weapons of question 3. Its line: “Pick one or more: their rares stand out, and armour of the other families is hidden from act 2 (rare pieces in maps only). Pick none and nothing is hidden.” (the two lines were approved by the owner on 2026-12-21). |
| 5 | **Trade or SSF** (solo self-found) | One answer; suggested: trade. SSF only shows more, and never hides more ([Trade or SSF](#trade-or-ssf)). |
| 6 | **Do you craft?** | Yes / no; suggested: yes. Its line says what is at stake: “Yes shows the bases worth crafting on (high item level, the best types). No hides them: fewer drops to sort.” In SSF, the question is turned off on « Yes », with the line “In SSF, you craft your own gear: the bases stay shown.” |
| 7 | **Scrolls and quality** | Six currencies, each on one of four levels: hidden, discreet, shown, imposing. Until the player touches a line, it follows the loot level of each filter; once touched, its level holds in the six ([Scrolls and quality](#scrolls-and-quality)). |
| 8 | **How much loot to show, in all six filters** | In the block of question 1, right under the stages (decided by the owner on 2026-12-27: seven questions lower, nothing showed that the two go together). A slider of seven notches, from « More loot » to « Less loot », its middle « Suggested »: it moves the six filters together ([The pack of filters](#the-pack-of-filters)), and doesn’t move when another stage is chosen. A card under it gives the level of the stage chosen and what it hides ([The loot levels](#the-loot-levels)). |
| 9 | **Theme** | Dark fantasy (default), ink and vellum or grimoire, seen on the live preview ([The themes](#the-themes)). |

The classes, the stages of question 1 and the weapons are tiles with an image of the game (accepted by the owner on 2026-12-23: [docs/external-services.md](docs/external-services.md#path-of-exile-2-grinding-gear-games)), the themes too, on the ground of the game; the other answers are buttons. The questions with several answers (2, 3, 4) are check boxes, the others take one answer (radio buttons, the slider for question 8), each usable with the keyboard. Every answer has a suggestion, so that a visitor can download at once.

After the questions, the optional group « Add your items » ([Your items](#your-items)) lets the player paste items copied in the game: it isn’t a question. Empty, it adds nothing to the filter.

**The level of the character isn’t asked** (decided by the owner on 2026-12-20, open question 6). NeverSink’s file already follows the progression by itself, through the level of the area (273 `AreaLevel` lines in each file, 112 to 235 of them in blocks turned on), so a rule tied to the player’s level would make the file go out of date as they progress; and where the player plays is enough to suggest the loot level. The class only fills in the weapons and the defence.

**The suggested answers add no rule that hides an item** (decided by the owner on 2026-12-20): no class, no weapon and no defence, trade, craft on, the scrolls and the currency of quality on their suggestions, the slider on its own. A visitor who downloads at once gets NeverSink’s choices with a theme, but for these six currencies, shown at every loot level and small in the strict ones ([Scrolls and quality](#scrolls-and-quality)); what the profile hides is always something the player asked for.

### What each class fills in

Confirmed by the owner, who plays, on 2026-12-20 (the Shadow and the Duelist came with the 1.0). A class fills in its weapons and the one family of armour bases of its attributes (strength: armour, dexterity: evasion, intelligence: energy shield); the player then ticks or unticks what they want, and the rules read the weapons and the defences, never the classes.

**A click on a class never undoes what the player changed by hand** (decided by the owner on 2026-12-23, step 10a): ticked, a class adds its gear; unticked, it takes back only the gear that no class left ticked fills in; the rest stays. A Ranger without a quiver who ticks Huntress gets the spear and the buckler, and the quiver stays out. Filling in everything again at each click, as the mock-up first did, would have ticked a weapon again or taken one off without the player seeing it, and a weapon left unticked is hidden.

| Class | Weapons | Defence |
|---|---|---|
| Warrior | one-hand mace, two-hand mace, shield | armour |
| Ranger | bow, quiver | evasion |
| Witch | sceptre, wand, staff, focus | energy shield |
| Sorceress | wand, staff, focus | energy shield |
| Mercenary | crossbow | armour / evasion |
| Monk | quarterstaff | evasion / energy shield |
| Huntress | spear, buckler | evasion |
| Druid | staff, talisman | armour / energy shield |
| Shadow | dagger, trap | evasion / energy shield |
| Duelist | one-hand sword, two-hand sword | armour / evasion |

### Trade or SSF

Decided by the owner on 2026-12-20 (open question 7). NeverSink’s tiers follow the prices of the market: **trade changes nothing**. **SSF only shows more**, since everything the player uses comes from their own drops:

- the four currency shards that Semi-Strict and the stricter levels hide (Alchemy, Artificer’s, Regal and Transmutation Shard) stay shown at every loot level;
- the rare items of the build (the weapons of question 3, the families of armour of question 4) stay shown in the maps at every loot level but [Pinnacle Strict](#pinnacle-strict), which shows them at tier 5 alone; with no weapon and no defence chosen, this rule adds nothing;
- the bases worth crafting on stay shown: a player who finds everything alone crafts their gear, so question 6 is turned off on « Yes ». The `Profile` keeps the answer the player gave to question 6, which comes back if they return to trade.

The consequence, accepted: at a strict loot level, SSF shows more rares than trade.

Built at the second pull request of step 6c, decided by the owner on 2026-12-21 and 2026-12-22, from the base measured on 1.0.1a with sample items through the 7 files:

- **The shards: one block of Filtersmith's, in front of the first block of NeverSink that names one of them**, written only where that block doesn't show them (`Hide`, or turned off), so that the header of each file says what it changes there: in 1.0.1a, the block of the supplies (`$type->currency $tier->supplieslow`, which also names the scroll), the one block that decides of the four shards in every area and at every size of stack, `Show` in Soft and Regular and `Hide` from Semi-Strict. The block (`Show # Filtersmith: SSF (currency shards)`) holds his conditions with the four shards alone as base types, and his look drawn as the theme draws his block where it is `Show`: a shard looks the same in SSF at every loot level. A shard his base no longer names is left out and reported (step 6 of the pipeline).
- **The rares of the build: a copy of each tier of rares of the maps that doesn't show** (`$type->rr`, turned off or `Hide`; turned on: 15, 15, 13, 10, 5, 1 and 0 of his 15 tiers from Soft to Uber Plus Strict), narrowed to the build as the highlight narrows a tier ([The rares of the build highlighted](#the-rares-of-the-build-highlighted)) and to the maps (`AreaLevel >= 65`: his tiers ask for an item level, not an area, so a rare of an item level of 65 or more dropped in the last areas of the campaign reaches them, and stays with his blocks of the campaign), placed where the tier stands, and turned on: `Show # Filtersmith: SSF (rares of the build, weapons)`, then one for each family. It is drawn in the row Rare of the build, at the smallest size of his tiers (his 32, which the theme writes 30), with no sound, no beam and no minimap icon: a rare that his level hides is shown again, smaller than the rares he shows. Measured on 1.0.1a: of 11,520 sample rares of the maps that Soft shows (weapons and armour of three families, on a base of each of his tiers and on one he doesn't tier, from the areas of level 65 to 82, plain or with a socket, some quality, a higher unidentified tier, corrupted, mirrored, always shown…), his layer that hides the rares of the maps (`$type->hidelayer $tier->raresendgame`) hides 960 in Semi-Strict up to 9,120 in Uber Plus Strict, and none once his 15 tiers are turned on: the copies show every rare of the build Soft shows. The rares of the build in the tiers turned on keep the highlight and the size of their tier. A rare of the build with some quality or a socket, which Semi-Strict to Very Strict show after his tiers for what it salvages into (`$type->rare->salvagable`: some quality, or a socket on a small item, such as gloves of 2 × 2 or a wand of 1 × 3), is shown by the copy instead, as a rare of the build (accepted by the owner on 2026-12-22): a guard `Quality 0` or `Sockets 0` would leave it to his layer that hides where his block of salvage is off.
- **The bases worth crafting on stay shown**: no block of the craft rule ([Do you craft?](#do-you-craft)), and no base turned back on where a strict file turned it off.
- With no weapon and no family ticked, SSF writes the block of the shards alone.

### Do you craft?

Decided by the owner on 2026-12-21 and 2026-12-22, from the base measured on 1.0.1a. **« Yes »** (suggested, and always in SSF) changes nothing: NeverSink's craft bases stay as he shows them. **« No »** hides the bases of a high item level alone, which a player who doesn't craft doesn't need:

- **One block that hides in front of each block of NeverSink of the craft bases of a high item level that is turned on**: the blocks of `$type->endgame->normalcraft->any` and `->extra` that ask for an item level (`ItemLevel`), the ones placed before the ordinary gear ([The gear the build doesn't use, hidden](#the-gear-the-build-doesnt-use-hidden)). In 1.0.1a: the two tiers of item level 82 (`t1ideallevel`, turned on but in Uber Plus Strict, and `t2ideallevel`, turned on up to Semi-Strict) and the three wands of item level 81 (`->extra $tier->wands`, turned on up to Strict); his third tier and his optional sceptres for the minions are turned off in the 7 files. Uber Plus Strict therefore gets no block.
- **A block is a copy of the conditions of its block**, with `Hide` and the look of what his layers hide (`Hide # Filtersmith: bases worth crafting on (t1ideallevel)`, the detail being his tier): it takes only what that block would show as a craft base, and only where it is turned on. Measured: these blocks show normal and magic items of an item level of 81 or more, not corrupted nor mirrored.
- **The same three guards as the gear the build doesn't use**: `Sockets 0`, `Quality 0` and `AlwaysShow False`. An item with a socket or some quality, or one the game always shows, stays shown as NeverSink shows it, as a craft base (in the maps, he places what salvages after these blocks).
- **Never his « economy » bases** (`$type->endgame->normalcraft->economy`, 5 blocks, the bases that sell), the jewellery, which no question is about, nor the bases to chance: they are other categories. His economy blocks take the normal items alone, so a **magic** item of an economy base and of an item level of 82 reaches the tiers of item level 82, and « No » hides it (accepted by the owner on 2026-12-22: what sells is the normal base, which stays shown). **Since 1.0.3, he turns these 5 blocks off in the 7 files and names no base in them** (they were on in 1.0.1a): the base says no more which normal base sells, and « No » hides a normal one of item level 82 as the magic ones (accepted by the owner on 2026-12-25: a list of ours would soon be out of date). The day he turns them on again, they stay shown with no change to the rule; `craft.test.ts` says it.

- **An exceptional base is always shown** (asked by the owner on 2026-12-23: it is worth a lot): a base with a quality of 21 or more, or one socket more than its kind drops with, not corrupted, whatever the answers and the loot level. No rule is needed: NeverSink shows them in the 7 files (`$type->exotic->exceptional`), before every block of Filtersmith that hides gear, and these blocks take no item with a socket or some quality. A test holds it on every kind of gear.

### Scrolls and quality

Decided by the owner on 2026-12-31 (step 18), in place of the question « Scrolls of Wisdom » of 2026-12-20 (open question 8; show, discreet or hide, the scroll alone). The principle stays: the player chooses, whatever NeverSink’s file does. Six currencies: the **Scroll of Wisdom**, the **Arcanist’s Etcher** (quality of wands, staves and sceptres), the **Armourer’s Scrap** (armour), the **Blacksmith’s Whetstone** (martial weapons), the **Glassblower’s Bauble** (flasks) and the **Gemcutter’s Prism** (gems).

| Level | What the filter writes |
|---|---|
| Hidden | The look NeverSink gives what his layers hide ([The gear the build doesn’t use, hidden](#the-gear-the-build-doesnt-use-hidden)), everywhere, the campaign included. |
| Discreet | The text and the background of the row Common currency, the size 26, the smallest of the scale over the size of what is hidden, no border (`SetBorderColor 0 0 0 0`); no sound, no beam, no icon on the minimap. |
| Shown | The three colours of the row Common currency, the size 32; no sound, no beam, no icon. |
| Imposing | The row Useful currency, its background opaque (`255`, as he writes it; the game draws one with no alpha at 240), the size 40, with the sound, the beam that flashes and the icon of NeverSink’s tier `c` of the currency. |

- **The level suggested follows the loot level of each filter**, and never hides: the scroll is shown in Soft and Regular, then discreet; the five others are shown up to Strict, then discreet, Pinnacle Strict included. NeverSink shows the five the same way in his 7 files (`$type->currency $tier->c`, the size 42, a sound and a beam), Uber Plus Strict included.
- **A line the player touches holds in the six filters**, whatever their loot level; the others keep following it. The `Profile` keeps the lines touched only, so that a player who changes their loot level keeps the suggestions for the rest.
- **On the page**, each line shows the image of the currency, its name, what it serves, its label as the filter draws it in the theme chosen, and four rising bars that set the level (a native slider: the arrows of the keyboard move it, and a screen reader hears the level by its name). The label is the one of the stage chosen, and follows the loot level as the preview does. The six labels are drawn at one scale, so that their sizes compare.
- **A line changed says so**: a line on its left, « Your choice » in place of « Suggested », and an arrow that gives it back to its suggestion. Under the six lines, how many the player changed, and « Back to the suggestions », which clears them all.
- **On a computer, each name and what it serves hold on one line**: a longer text ends with an ellipsis, and the whole of it shows in a tip, under the pointer and when the keyboard is on the line; Escape closes it. On a phone, and wherever the longest label wouldn’t hold beside the bars, a line folds in two: the texts wrap, and nothing is cut.
- **An answer kept in the browser in its former form** (`scrolls`) is read: « show » becomes shown and « hide » hidden, as lines touched; « discreet », the former suggestion, becomes the suggestion.

What the filter writes (built at step 18c; at step 6c, for the scroll alone):

- **One block of Filtersmith’s for each currency, in front of the first block of NeverSink that names it**, turned on or off (`Show # Filtersmith: Scroll of Wisdom (discreet)`, then `Class == "Stackable Currency"` and `BaseType == "Scroll of Wisdom"`, as he writes them): the currency no longer reaches his blocks, in any area, and none of his lines changes ([Where the rules go](#where-the-rules-go)). The block takes its currency alone: the four shards, which one of his blocks names with the scroll, stay with it.
- **The scroll.** Measured on 1.0.1a with sample scrolls through the 7 files (ten areas, four sizes of stack): a scroll meets three of his blocks and no other, the two of the campaign (`$type->currency->leveling`: `wisdomstart` in the areas of level 17 or less, at the size 40 with a border; `wisdom` up to the level 64, at the size 35), both turned off from Very Strict, then the block of the supplies (`$type->currency $tier->supplieslow`), which also names the four shards, `Show` in Soft and Regular and `Hide` from Semi-Strict.
- **The suggested answers therefore add these blocks**: the file of a visitor who downloads at once is NeverSink’s with a theme and these six currencies at their level, and its header says so ([Generation pipeline](#generation-pipeline)).
- A base that no longer names one of the six gets no block for it, and the name is reported like any name left out (step 6 of the pipeline): his blocks then decide. Every line of a block has the keyword and the shape of a line the game reads in a block of his turned on, in each of the 7 files (held by a test).

## The pack of filters

Decided by the owner on 2026-12-19 and 2026-12-20 (open questions 5 and 20). The download gives **six filters, one for each stage of the progression**, each with the player’s profile and theme and with a loot level of its own, so that a beginner moves to the next file from the list of the game as they progress, without coming back to the site. The stages are the answers of question 1.

| # | Stage | Suggested loot level | File |
|---|---|---|---|
| 1 | Campaign, acts 1 to 3 | Soft | `filtersmith-1-acts-1-to-3.filter` |
| 2 | Campaign, acts 4 to 6 | Regular | `filtersmith-2-acts-4-to-6.filter` |
| 3 | Maps, waystones of tier 1 to 5 | Semi-Strict | `filtersmith-3-maps-tier-1-to-5.filter` |
| 4 | Maps, waystones of tier 6 to 10 | Strict | `filtersmith-4-maps-tier-6-to-10.filter` |
| 5 | Maps, waystones of tier 11 to 14 | Very Strict | `filtersmith-5-maps-tier-11-to-14.filter` |
| 6 | Maps, waystones of tier 15 and up | Uber Strict | `filtersmith-6-maps-tier-15-up.filter` |

- **Why these levels.** NeverSink recommends Semi-Strict to beginners and says that Very Strict or above should not be used while levelling (his README). Compared block by block in 1.0.1a, each notch of this table changes something where its stage plays, little in the campaign: from Soft to Regular, in the campaign, the life and mana flasks only, those outgrown (Lesser and Medium from an area of level 15, then in steps up to 62) and those no flask rule shows; all the gear stays shown in both files, and Regular hides the gear no rule singles out in the maps only; from Regular to Semi-Strict, in the campaign only four currency shards (Alchemy, Artificer’s, Regal and Transmutation Shard), and everything else in the maps (by the level of the area, or of the item); Strict then Very Strict turn off what NeverSink shows only in the first maps (areas of level 65 to 70, then 65 to 75). Uber Plus Strict and Pinnacle Strict are never suggested: the player reaches them by hand. The two files of the campaign therefore differ by the flasks alone: every flask in the first acts, the outgrown ones hidden from the fourth; kept by the owner on 2026-12-20, once the review of step 6a had measured it. Set aside: Regular then Semi-Strict in the campaign and Strict from the first maps, whose two campaign files would differ by four shards, and which sends a beginner to Strict on their first map; and one file for the whole campaign, since the owner wants a file every three acts.
- **The slider of question 8 moves the whole pack.** Its middle is the suggestion, with three notches on each side (decided by the owner on 2026-12-27; until then it stood on the loot level of the stage chosen, and jumped with it). Moving it shifts **every file by the same number of notches**, within Soft and [Pinnacle Strict](#pinnacle-strict): one notch towards « Less loot » gives Regular, Semi-Strict, Strict, Very Strict, Uber Strict, Uber Plus Strict. The `Profile` keeps the shift, not a level: a player who changes their stage keeps their taste for more or less loot. A change kept to the file of the current stage would leave it equal to its neighbour. At the ends, the files stopped by Soft or by Pinnacle Strict share a loot level (a shift of one notch towards « More loot »: Soft for both files of the campaign): the pack keeps its six files under the same names, so that the player always finds the file of their stage. **Three notches at most**: « Acts 1–3 » goes up to Strict, and « Tier 15+ » down to Semi-Strict; the levels beyond, which the former slider reached, are the ones NeverSink advises against for the campaign (Very Strict and above) and the softest for the last maps. A shift kept in the browser beyond three notches is read as three. **Pinnacle Strict is reached by the last two stages alone**, at three notches for « Tier 11–14 » and from two for « Tier 15+ »; a player who had already moved the slider to its end gets it too at their next download (told to the owner on 2026-12-31).
- **Always the whole pack**, in one archive, `filtersmith-filters.zip`: six downloads in a row make the browser ask for a permission. A second link, “Only the filter of this stage”, gives the one `.filter` of the stage of question 1, under the name it has in the pack, so that the player knows which file it replaces. The browser doesn’t replace it: next to the former one, it saves the new one as `… (1).filter`, and the game lists both (review of step 10c-1).
- **The names** are in small letters with hyphens (decided by the owner on 2026-12-20): no character a system or an archive may treat differently, and no two names that differ by their capitals alone, which Linux tells apart; the ranges are written with `to`, since `1-acts-1-3` reads as a row of numbers. The number in front keeps the stages in order in the list of the game, to check there with the pack ([docs/tests/filter-in-game.md](docs/tests/filter-in-game.md), test 9): how the list sorts and shows them.
- **The base files**: the pack needs NeverSink’s file of each of its loot levels, six of the seven at most (Pinnacle Strict is built on the one of Uber Plus Strict), loaded when the player downloads, never with the page ([Constraints](#constraints)).

## The loot levels

The card under the slider of question 8 names the level of the stage chosen and says what it hides; for whom it is follows on a second line once the slider is moved, since the stage says it otherwise (decided by the owner on 2026-12-27). The facts come from NeverSink’s README and from the comparison of his 7 files block by block (1.0.1a); the wording is refined in the mock-up, and lives with the texts of the site.

| Level | What it hides | For whom |
|---|---|---|
| Soft | Almost nothing: every flask still shows. | Your first acts, when any drop can be an upgrade. |
| Regular | The flasks you have outgrown; in maps, the gear no rule singles out. | The rest of the campaign. |
| Semi-Strict | The smallest currency shards; in maps, the lowest tiers of rare gear. | Your first maps: NeverSink’s pick for beginners. |
| Strict | More normal and magic gear, plain charms, more low-tier rares. | Maps from tier 6. |
| Very Strict | Small piles of gold and most gear under the top tiers; in maps, common runes and Orbs of Transmutation and of Augmentation. | Maps from tier 11. Not for the campaign. |
| Uber Strict | Most rare gear, the levelling gear, waystones under tier 14 and the least valuable uniques. | Maps from tier 15. |
| Uber Plus Strict | Nearly all gear, most gems, low currency, most piles of gold and more uniques. | Fast farming at the very top; never suggested. |
| Pinnacle Strict | The magic and rare gear under tier 5, and the jewellery under tier 3; exceptional bases stay shown. | Farming the last maps, when only the best can be an upgrade; never suggested. |

A card says what the level hides, and never names what an answer of the player decides: the scrolls and the currency of quality (question 7) are in no card, though the levels treat them differently. Where an answer keeps shown what the card names, the card gets a line of its own rather than another wording (decided by the owner on 2026-12-22): in SSF, from Semi-Strict, “In SSF, the currency shards stay shown, and so do your build’s rares in maps.”, the part about the rares only with a weapon or a family ticked, and never in Pinnacle Strict (“In SSF, the currency shards stay shown.” otherwise).

### Pinnacle Strict

Asked by the owner on 2026-12-31, for the very late game (step 18d): an eighth loot level, Filtersmith’s own, over NeverSink’s seven. Its name, chosen by the owner the same day, follows his (« … Strict ») and the pinnacle bosses of the game, the last ones; set aside: Tier 5 Only, which left the series, Apex Strict, Mythic Strict, Uber Max Strict and Ultra Strict. The game gives an unidentified magic or rare item a tier, up to 5 for the best (`UnidentifiedItemTier`); this level shows, in the maps, the weapons and the armour of tier 5 alone, and the jewellery from tier 3.

**What NeverSink does** (measured on 1.0.3a): no file of his does this. Uber Plus Strict, his strictest, shows in the maps the rare weapons and armour of tier 5 on his two best groups of bases alone (`gear5a`, `gear5b`), but still 15 blocks of `$type->ut` of a lower tier: 6 of rares, all jewellery, from tier 2 (`j4a`, `j3a`, `j2a`, `j4b`, `j4c`, `anyremaining4j`), and 9 of magic items, the jewellery from tier 2 and the weapons and armour from tier 3 (`gear4a`, `gear3a`, `gear4b`, `j4a`, `j3a`, `j2a`, `j4b`, `j3b`, `j4c`). It also shows some jewellery whatever its tier: the rares of `$type->rr->jewelleryeg` (`t1`, `t2`) and `$type->rr->jewellery` (`t1`), and the magic items of `$type->endgame->jewellery` (`jt1ideallevel`).

The level is his Uber Plus Strict, with these rules more:

- **In the maps, the magic and rare weapons and armour show at tier 5 alone, and the jewellery from tier 3** (the owner, on 2026-12-31, at the build; the jewellery was first to follow the same tier 5): a good ring or amulet serves any build. The jewellery of tier 3 and 4 shows where he shows it: he hides the rares of tier 3 on his second and third groups of bases, but shows those of the second from an item level of 82. The normal items of `jt1ideallevel`, bases to craft on, stay shown.
- **Written as four blocks that hide, in front of his first block of `$type->ut`** (`Hide # Filtersmith: Pinnacle Strict (rare jewellery under tier 3)`: the magic, then the rare weapons and armour, the same for the jewellery), and not as a copy in front of each of his: a lower tier he turns on in an update stays hidden. All he shows for another value that the level keeps stands before that place; the jewellery he shows for its base alone stands after it, and is hidden under tier 3. One block for each rarity, since `Rarity Magic Rare` is a line he never writes ([The lines the game reads](#the-lines-the-game-reads)). An item the game always shows (`AlwaysShow`) is left to his blocks.
- **A rare of tier 5 on an ordinary base stays hidden, as he hides it, unless it fits the build**: with a weapon or a family ticked, their magic and rare pieces of tier 5 are shown on every base, with the look the theme gives his own block of that tier (`Show # Filtersmith: tier 5 of the build (weapons)`), its sound and its beam. The magic ones of tier 5 show whatever the build on 112 more bases than the rares: he shows them there, and the level leaves them (the owner, on 2026-12-31).
- **In SSF, the rares of the build are shown at tier 5 alone** at this level, where the other levels show them at every tier ([Trade or SSF](#trade-or-ssf)): the level would otherwise not do what its card says. The currency shards stay shown.
- **What has a value without its tier stays shown**, as in Uber Plus Strict: the exceptional bases (sockets, quality), the exotic ones, the items corrupted twice, the identified items with a sought-after modifier, the bases to chance, the uniques, the currency, the waystones and the gems.
- **An identified ring, amulet or belt without a sought-after modifier follows what the game reads of its tier**, which only the game says: hidden if it reads one under 3, shown as in Uber Plus Strict if it reads none. Accepted as it is by the owner on 2026-12-31, since it is mostly what the player drops themselves; the test 14 of [filter-rules-in-game.md](docs/tests/filter-rules-in-game.md) tells. Keeping them for sure would take `Identified False`, which NeverSink writes in blocks turned off only.
- **The player’s items stay first** ([Your items](#your-items)), and the campaign is left as Uber Plus Strict has it: no stage of the campaign reaches this level.

### Verisium

Asked by the owner on 2027-01-01, after playing with Uber Plus Strict (step 19): **every stack of Verisium is shown at every loot level**, whatever the answers. NeverSink sorts it by the size of its stack, in four blocks side by side: from 1,000, from 150, from 30, then any. Measured on 1.0.3a: he shows the four in six of his files and hides the last one, the stacks under 30, in Uber Plus Strict alone, which Pinnacle Strict starts from.

- **One block, in front of his block that hides** (`Show # Filtersmith: Verisium (small stacks)`), with the conditions of that block and the look of the stacks from 30, the last he shows: the one the small ones have in Uber Strict, with its sound, its beam and its icon. Where he hides none, nothing is written.
- **Verisium alone** (the owner, the same day): what he hides beside it at these two levels stays hidden, the Greater Orbs of Transmutation and of Augmentation, the Regal Orb, the Greater runes and essences among them, until players ask for it ([backlog.md](backlog.md)).
- The header of the file says it. The cards of the levels don't change: none names Verisium.

## The NeverSink base

- Repository: <https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2>. **MIT license**: the files may be embedded and modified, publicly too, **provided the license notice is kept**: its `LICENSE` in the repository, the credit in the README, on the site, and in the header of every generated `.filter`.
- Version used: **1.0.3a** (2026-12-25), since step 17: 546 blocks, those of 1.0.3 less the one of the logbooks of Expedition, which he now names among the fragments; 10 names more and one gone (`Sacred Bloom`, a map fragment, now shown by his warning of the unknown fragments); three names he already had join or change tiers (`Condemned Talisman`, now one of his bases to chance and a unique of his second tier; `Bat Idol`, up one tier; `Head of the King`, from the warning to his tier `a` of the fragments); three blocks of keys placed after the uniques and the fragments, so that a key his tiers of fragments name is now theirs: the six new ones, `Origin Cradle` and `Origin Spark` in his tier `s`, in the same row, and `Call of the Shadows` in his tier `b`, from the row of the major currency (45, a lasting red beam) to the one of the fragments (40, a beam that flashes); no other line of a block changed. Four uniques he didn’t know leave his loud warning: `Condemned Talisman` for his second tier, `Studded Boots`, `Sturdy Crossbow` and `Construct Hammer` for his third, which Uber Plus Strict hides. In **1.0.3** (2026-12-23, step 11b): 31 names more, among them the 5 bases of the patch 1.0.1 of the game, and none gone; the tiers of the gear and of the currency sorted again (the Orb of Alchemy goes up one, and stays shown in Uber Plus Strict); his economy bases turned off ([Do you craft?](#do-you-craft)), and a few tiers turned on or off where he moved their items (the unsorted items, the essences, the fragments, the emotions, the catalysts); the same 547 blocks in the same order as in **1.0.1a** (2026-12-17), the version first examined, on which these specifications were measured: the tests hold these facts on the files of the day. The game came out in 1.0 on 2026-12-11.
- Patch **1.0.0c** renamed three currencies (Crimson Copper/Leather/Silver → Sanguar Resin/Thread/Oil) and broke filters; NeverSink fixed it in 1.0.1 at once. **The item names change with the patches: the base must be easy to update.** A script downloads the 7 files and the `LICENSE` into the project, versioned, with the NeverSink version written next to them; the site loads **only** the files of the loot levels of the pack, when the player downloads ([The pack of filters](#the-pack-of-filters)).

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
- **The theme relies on these markers** (the `!style`, and the `$type` of a block without one), never on a guess from the existing colours ([The themes](#the-themes)).
- A block ends with an empty line. Indentation by tab.
- The file also holds section headers as comments (`# [[0100]] …`, `# !! Waypoint …`).

## The filter language

Rules the generated file must respect. Official reference of the syntax: <https://www.pathofexile.com/item-filter/about> (the exact values allowed for `PlayEffect` and `MinimapIcon` are checked there before the theme uses them).

- **Order is priority**: the **first** block that matches an item applies, **unless** it holds `Continue` (then the evaluation goes on). → A rule of the profile goes **in front of the blocks of NeverSink it takes over from**, and after what he places before them ([The rules of the build](#the-rules-of-the-build)).
- Conditions seen in the base: `Class`, `BaseType`, `Rarity`, `ItemLevel`, `AreaLevel`, `WaystoneTier`, `UnidentifiedItemTier`, `Quality`, `Sockets`, `StackSize`, `GemLevel`, `Corrupted`, `Mirrored`, `Identified`, `BaseArmour`, `BaseEvasion`, `BaseEnergyShield`, `Width`, `Height`, `HasExplicitMod`, `AnyEnchantment`…
- Actions: `SetFontSize`, `SetTextColor`, `SetBorderColor`, `SetBackgroundColor` (R G B [A], 0–255), `PlayAlertSound`, `PlayEffect <Colour> [Temp]`, `MinimapIcon <size> <Colour> <Shape>`, `DisableDropSound`, `Continue`.
- Item classes present in the base, used exactly as written: Amulets, Belts, Body Armours, Boots, Bows, Bucklers, Charms, Crest Shields, Crossbows, Daggers, Foci, Gloves, Helmets, One Hand Maces, One Hand Swords, Quarterstaves, Quivers, Rings, Sceptres, Spears, Staves, Talismans, Targes, Tower Shields, Traps, Two Hand Maces, Two Hand Swords, Wands, Jewels, Life Flasks, Mana Flasks, Skill Gems, Support Gems, Stackable Currency, Augment, Omen, Waystones… (46 in 1.0.1a; `Map Fragments` and `Tablet` are written only without `==`, as texts the game looks for in the names: [docs/technical-choices.md](docs/technical-choices.md#parser))
- The item names stay **in English** in the filter, whatever the language of the interface.

What the game does **not** allow: changing the font, the shape of the frame, rounding the corners, adding images or gradients. The colours of the **beams** (`PlayEffect`) and of the minimap icons are imposed by the game and stay rather bright → keep them for the very large drops.

## The themes

Validated by the owner on 2026-12-19: **three themes**, which the player chooses at the end of the questionnaire (question 9): **dark fantasy** (the default), **ink and vellum** and **grimoire**. They were chosen among thirteen on the page of the themes, [docs/mockups/theme.html](docs/mockups/theme.html), which keeps the ten set aside, every style of the base and the choices below. Principle: rarity reads mostly through **size** and **contrast**, and the common drops blend into the scenery.

Each theme lives in **one file** of `src/lib/themes/` (`dark-fantasy.ts`, `ink-and-vellum.ts`, `grimoire.ts`), read **both** by the preview and by the generator. The three themes share everything but their colours: the rows, the mapping of the styles, the font sizes, the beams.

### The rows

Each cell: text, background, border.

| Row | Dark fantasy | Ink and vellum | Grimoire |
|---|---|---|---|
| S tier | `#8c1712` `#ffffff` `#c9a45c` | `#8a4a14` `#ffffff` `#a0703c` | `#7a0f2a` `#ffffff` `#d09a10` |
| Major currency | `#f0dfb4` `#4a1a16` `#c9a45c` | `#f3e6c8` `#6b4426` `#d0a878` | `#f7e6b8` `#6e1616` `#d9a520` |
| Useful currency | `#d9bd82` `#2b2114` `#8f7240` | `#e9dcc0` `#2a241c` `#a08a64` | `#2a1f10` `#e0cfa0` `#8a6a2a` |
| Common currency | `#ab9a78` `#1c1814` `#4a4030` | `#b5a88e` `#1c1915` `#4d4537` | `#c8b890` `#2a2418` `#5a4c30` |
| Unique | `#cf8a58` `#2a170e` `#8c4f2b` | `#e0a670` `#2b1c12` `#9a6a42` | `#5a1e00` `#f0c898` `#a0501a` |
| Rare of the build | `#d6c78f` `#24211a` `#857a4e` | `#ede1b8` `#26231a` `#9e9466` | `#1e2a10` `#e6e0a8` `#6a7a2a` |
| Other rare and gear | `#a39a74` `#1a1815` `#3d392c` | `#aaa190` `#1a1816` `#403b33` | `#b0a888` `#1e1c16` `#4a4636` |
| Base to craft | `#c9cdc6` `#20262a` `#6f7f86` | `#d8d4c8` `#22221f` `#7d7a70` | `#1a2430` `#d8dce0` `#4a5a6a` |
| Gem | `#8fb0a6` `#14211f` `#476b63` | `#9cc2b5` `#16211e` `#557a6e` | `#0a3028` `#c8e8dc` `#2a6a5a` |
| Waystone | `#c8bba6` `#2a2420` `#7d6b58` | `#d2c3a8` `#29231c` `#7f6d55` | `#2a2018` `#d8c8b0` `#6a5640` |
| Fragment and splinter | `#b7a3c2` `#1f1626` `#6e5480` | `#c3b0cc` `#211b25` `#75628a` | `#2a1438` `#e0d0ec` `#6a4a8a` |
| Gold | `#c2a468` `#1d1810` `#6b5a35` | `#d6b46a` `#221c10` `#806637` | `#3a2800` `#f0d888` `#a07a10` |
| Flask and charm | `#a8b39a` `#181d17` `#4c5a44` | `#b0bb9c` `#1a1d16` `#55604a` | `#1a2a10` `#d8e4c0` `#5a7a3a` |

- **S tier** (decided by the owner on 2026-12-31, written by step 18b with the new major currency of ink and vellum and of grimoire): white in every theme, so that a Divine Orb is never taken for the tier under it, which had the same colours, the same size and the same beam.
- **Dark fantasy**: old gold, bronze, blood red and verdigris, thin borders; only the major currency has a real blood-red background.
- **Ink and vellum**: sepia and bone; the S tier alone on a light ground, the major currency on a saddle brown, the rest in ink.
- **Grimoire**: an illuminated manuscript; what has value is drawn on parchment with gold leaf, the major currency on a deep red, the common currency and the gear stay in the dark.
- Nine rows come from the brief; the last 3 cover what it didn't (decided on 2026-12-19), and the S tier came with step 18.
- The text of **Other rare and gear** follows the rarity of the item, in muted tones of each theme ([What the theme writes](#what-the-theme-writes)): its background stays dark in every theme, so that these colours, and the game's when a block names several rarities, stay readable on it.

  | Gear text | Dark fantasy | Ink and vellum | Grimoire |
  |---|---|---|---|
  | Normal | `#b8b2a2` | `#c4bba8` | `#c0b8a0` |
  | Magic | `#8e9cc0` | `#9aa8c8` | `#98a6c4` |
  | Rare | `#d2bd6a` | `#dcc87a` | `#d8c070` |
- **Rare of the build** is written only by the rules of the profile (step 6b), never on a block of the base.

### From NeverSink's styles to the rows

The theme reads the `!style` of each block (NeverSink's style: one size and one look per style), and the `$type` of the few blocks that have none. Each style is listed: a style the list doesn't hold, written by NeverSink after a patch, fails the test of the themes before any deployment, rather than being given a row by a guess. The `Show` blocks of the 7 files of 1.0.1a hold these 92 styles, and 6 categories without a style (the decorators, blocks with `Continue`, included):

| Row | NeverSink's styles |
|---|---|
| S tier | `apex_stier` |
| Major currency | `currency_a`, `fragments_a`, `fragments_splinter1`, `fragments_splinter2`, `xeno_a` |
| Useful currency | `currency_b`, `currency_c`, `xeno_b`, `xeno_c`, `typebased_quest` |
| Common currency | `currency_d`, `currency_e`, `currency_supply2`, `currency_supply4`, `xeno_d`, `xeno_e`; without a style, `$type->currency->leveling` |
| Unique | `uniques_a`, `uniques_b`, `uniques_c`, `uniques_exceptional`, `uniques_x`, `uniques_xbossdrop` |
| Other rare and gear | `gear_highlight3`, `gear_highlight4`, `gear_highlightdrop2`, `gear_highlightdrop3`, `gear_highlightedsize`, `gear_jewellery1`, `gear_jewellery2`, `gear_unstyled`, `gear_vendor`, `gear_weakrare1`, `gear_weakrare2`, `gear_weakrareleveling1`, `itemproperty_level82`, `itemproperty_salvage1`, `itemproperty_salvage2`, `itemproperty_salvagelvl1`, `utility_basicraredecorator`, `utility_decoremovermagic`, `utility_decoremovernormal`, `utility_unremarkabledrop`; without a style, `$type->lowstrictnessshowlayer` |
| Base to craft | `exotics_artifact`, `exotics_artifacthigh`, `exotics_btier`, `exotics_corrupt`, `exotics_corrupthigh`, `exotics_ctier`, `exotics_dtier`, `exotics_identifiedmod`, `gear_decojewellery`, `gear_jewelmagic`, `gear_jewelmagiclow`, `gear_jewelrare`, `gear_tieredjewellery`, `itemproperty_achancing`, `itemproperty_aecocraft`, `itemproperty_bchancing`, `itemproperty_becocraft`, `itemproperty_toplevelbased1` |
| Gem | `typebased_gems1`, `typebased_gems2`, `typebased_gems3` |
| Waystone | `maps_deco1`, `maps_deco2`, `maps_deco3`, `maps_deco4`, `maps_decooverlevel`, `maps_decotierupgrade`, `maps_regularhigh`, `maps_regularhighest`, `maps_regularlow`, `maps_regularmid`, `maps_specialb`, `maps_specialc` |
| Fragment and splinter | `fragments_b`, `fragments_c`, `fragments_d`, `fragments_e`, `fragments_fragdmuted`, `fragments_splinter3`, `fragments_splinter4`, `fragments_splinter5` |
| Gold | `gold_pilehuge`, `gold_pilelarge`, `gold_pilemedium`, `gold_pilesmall` |
| Flask and charm | `typebased_flaskcharms`, `typebased_flaskcharms1high`; without a style, `$type->endgame->flasks`, `$type->leveling->flasks->life`, `$type->leveling->flasks->mana` |
| NeverSink's style kept | `utility_minimize` (it serves to hide), `utility_unknownitem` (an item NeverSink doesn't know yet, after a patch: a loud warning); without a style, `$type->hidelayer` (shown minimised in the softest file alone: 5 blocks of Soft, `Hide` in the 6 others) |

The `Hide` blocks are kept as they are, with NeverSink's colours: the strict files hide blocks that the softer ones show (1 block of a row in Semi-Strict, 40 in Uber Plus Strict). Whether the game draws a hidden item with these colours while the player holds the highlight key is checked at step 4e.

### What the theme writes

- **Every colour, on every block that shows an item** (decided on 2026-12-19, for an even look): each `Show` block of a row gets the text, the background and the border of its row, whether NeverSink writes them or not, so that every label of a category looks the same, and a light background never meets the game's text. The blocks turned off (`#Show`) are themed like the others (confirmed by the owner on 2026-12-19): the severities differ mostly by them, and one turned back on by hand has the look of the rest of the file.
- **A decorator gets nothing added** (found at step 4b and confirmed by the owner on 2026-12-19): a block with `Continue` only marks an item on its way to the block that shows it, and the game keeps on the item every action that the last block doesn't write again. The theme replaces the colours NeverSink writes on a decorator and adds none: a text added there would stay under a block of the gear that writes none (a white item of level 82, marked as a base to craft, then shown by a block that names two rarities), dark on dark in grimoire. No decorator outside the gear writes a text or a background in 1.0.1a, which the test of the themes checks.
- **The rarity of the gear is kept**: in the row **Other rare and gear**, the text takes the theme's colour of the rarity the block names (`Rarity Rare` → the rare colour of the table above); a block that names several rarities (NeverSink's normal and magic craft bases, `Rarity Normal Magic`) or none writes no text colour, so that the game draws each item in the colour of its rarity; the one NeverSink would write there is removed (no such block in 1.0.1a). The rarity is read from a plain list (`Rarity Rare`), the one shape the base writes: a condition with an operator (`Rarity <= Magic`) counts as none.
- **The font size** is replaced only where NeverSink writes it: the decorators (52 blocks with `Continue` in Regular) that give a size keep it under a block that writes none.
- **Accepted loss** (by the owner on 2026-12-19): the decorators that give only a border lose their mark, since the block that follows them now writes its own; among them the 16 that mark a waystone of a higher tier, and those of some rares (corrupted, exceptional). The orange text that marks a rare of level 82 (`itemproperty_level82`) goes too: it becomes the theme's colour of a rare, like the text of any block of the gear (noted by the review of step 4b). A way to give these marks back is in the backlog.
- **The alpha** NeverSink writes is kept; a colour the theme adds writes none (the game's default). A label he makes see-through stays so, on the light backgrounds too: among his blocks, outside the gear, whose background is dark in every theme, only the small piles of gold have one in 1.0.1a (`gold_pilesmall`, an alpha of 180), to look at in the game at step 4e; the test of the themes fails on another one, which an update of the base may bring. The copies of [the rares of the build](#the-rares-of-the-build-highlighted) keep the alpha of their block in a row grimoire draws light: on Regular with every weapon and every family, 70 of the 166 copies are see-through (28 with an alpha of 190, 42 of 240, his lower tiers of rares), where the text keeps a contrast of 6.1 to 1 on a black ground; to look at in the game at the second test (step 6c).
- **What the theme doesn't read, it leaves**: a line whose value isn't one of the official reference (a size over 45, a colour of two numbers), or a size outside the table below, stays as NeverSink writes it, and the test of the themes fails on such a size.
- **The font size** keeps NeverSink's order of the tiers and pulls the lower ones down, so that rarity reads through size, without growing anything (decided on 2026-12-19, « not too large, what it takes to be readable »; checked in the game at step 4e):

  | NeverSink | 45 | 42 | 40 | 38 | 35 | 32 | 30 | 26 | 18 |
  |---|---|---|---|---|---|---|---|---|---|
  | Theme | 45 | 40 | 36 | 34 | 32 | 30 | 28 | 26 | 18 |

- **The beams** (`PlayEffect`): the S tier has a lasting **white** beam, which nothing else has (`PlayEffect White`; decided by the owner on 2026-12-31, step 18b); in the blocks of the other rows, a lasting beam stays only where NeverSink's is red (43 blocks in Regular, turned on or off, those of the S tier included); every other lasting beam becomes `Temp` (it flashes when the item drops, then goes out); a `Temp` beam and `PlayEffect None` stay. The brown beam of some of his uniques and of his lineage gems thus becomes `PlayEffect Brown Temp`, a line he never writes ([The lines the game reads](#the-lines-the-game-reads)). The colours stay NeverSink's: the game imposes them. The warning on an unknown item, which keeps NeverSink's look, keeps its lasting pink beam (11 blocks).
- **The minimap icons** (`MinimapIcon`) stay as NeverSink writes them: they show where a drop is, and the game imposes their colours.
- The preview of the site is indicative: the exact font and frame come from the game.

## The rules of the build

Decided by the owner on 2026-12-20 (open question 9). The weapons of question 3 and the families of question 4 do two things: the rares of the build are **highlighted**, and the gear the build doesn't use is **hidden**. With no weapon ticked, there is no rule on the weapons; with no family ticked, none on the armour: the suggested answers add neither.

### Where the rules go

**Filtersmith only adds blocks, each right in front of the blocks of NeverSink it takes over from**; none of his lines changes but the look the theme gives them, and the file without Filtersmith's blocks is the themed file. The rules don't go at the top of the file, as the brief planned: NeverSink orders his file from what has value to the ordinary gear (the exotic bases, the items with many sockets or a high quality, the bases to chance, the craft bases of a high level (79 to 82 and more, by base), the high unidentified tiers, then the tiers of ordinary gear), so a block placed in front of the ordinary gear leaves everything he places before it out of its reach, with no list of exceptions to copy from him and to keep right after each patch. Three exceptions, in the maps, which a block that hides names itself ([The gear the build doesn't use, hidden](#the-gear-the-build-doesnt-use-hidden)): he places after the ordinary gear the items with a few sockets or some quality and the items the game always shows, and he shows before it only a part of the rares of an unidentified tier of 2 or more. Every block Filtersmith adds says so in its header (`Show # Filtersmith: rare of the build (weapons)`: the mark, the rule, then which of its blocks it is), and the header of the file names these blocks and what they do, read from the blocks themselves ([Generation pipeline](#generation-pipeline)).

NeverSink has blocks of his own to hide the weapons by class and the armour by family, turned off in his 7 files (`$type->endgame->conditionalhiders`, 14 blocks). Filtersmith doesn't use them: measured on 1.0.1a with the one of the weapons turned on, they hide in the maps a normal craft base of level 82, which he shows at every severity, and a rare of unidentified tier 4 on one of his best bases, which he shows up to Uber Strict; the brief keeps what has value.

### The lines the game reads

The game refuses a whole file for one line it can't read. So every line Filtersmith writes, by a rule or by a theme, is one the game reads in a block of NeverSink turned on, by its keyword and its shape, **but four, a closed list** held by a test on the generated files (`src/lib/generate.test.ts`, step 11b):

| Line | Who writes it |
|---|---|
| `Sockets 0`, `AlwaysShow False` | The blocks that hide ([The gear the build doesn't use, hidden](#the-gear-the-build-doesnt-use-hidden)); the second, those of [Pinnacle Strict](#pinnacle-strict) too |
| `MinimapIcon 0 Red Moon` | The items of the player ([Your items](#your-items)) |
| `PlayEffect Brown Temp` | Every theme, on the uniques and the lineage gems NeverSink gives a lasting brown beam ([What the theme writes](#what-the-theme-writes)) |

The game has read all four: on 2026-12-24, the settings it writes itself said that a file of the owner that holds them had loaded. A line added to the list is first loaded in the game.

### The gear in the words of the filter

| Weapon of question 3 | Item classes of the base |
|---|---|
| crossbow, bow, spear, quarterstaff | `Crossbows`, `Bows`, `Spears`, `Quarterstaves` |
| one-hand mace, two-hand mace, one-hand sword, two-hand sword | `One Hand Maces`, `Two Hand Maces`, `One Hand Swords`, `Two Hand Swords` |
| dagger, sceptre, wand, staff, talisman, trap | `Daggers`, `Sceptres`, `Wands`, `Staves`, `Talismans`, `Traps` |
| shield | `Tower Shields`, `Targes`, `Crest Shields`: the three kinds, whatever their family of defence |
| buckler, quiver, focus | `Bucklers`, `Quivers`, `Foci` |

These 20 item classes are the ones NeverSink has a block of the campaign for (`$type->leveling->rare->weapons`), and the pieces of armour are `Body Armours`, `Boots`, `Gloves` and `Helmets`, the four of his blocks by family: a test holds both, so a weapon class a patch adds fails it until the questionnaire has its weapon. A family is told by three conditions, written as NeverSink writes them in his own blocks:

| Family | `BaseEnergyShield` | `BaseEvasion` | `BaseArmour` |
|---|---|---|---|
| armour | `0` | `0` | `> 0` |
| evasion | `0` | `> 0` | `0` |
| energy shield | `> 0` | `0` | `0` |
| armour / evasion | `0` | `> 0` | `> 0` |
| armour / energy shield | `> 0` | `0` | `> 0` |
| evasion / energy shield | `> 0` | `> 0` | `0` |

### The rares of the build highlighted

In front of each block of NeverSink that **shows an ordinary rare piece of gear** and is turned on, Filtersmith adds copies of it narrowed to the build: one for the weapons (its item classes), then one for each family ticked (the four pieces of armour and the three conditions of the family), drawn in the row **Rare of the build** of the theme ([The rows](#the-rows)). These blocks are, in each of the 7 files of 1.0.1a, the 15 tiers of rares of the maps (`$type->rr`: 12 by base type, the last 3 by item class), the 5 blocks of the rares of a higher unidentified tier that NeverSink draws like them (`$type->ut->rare`, tiers 2 and 3 on the same base types, in the row Other rare and gear), and the 20 blocks by weapon class and the 6 by family of the campaign (`$type->leveling->rare->weapons`, `$type->leveling->rare->armours`), turned on or off with the severity: from 46 turned on in Soft and Regular to none in Uber Plus Strict. An ordinary rare is a block of these categories that the theme draws in the row Other rare and gear, and whose base types, when it names some, are all among those of the tiers of the maps: the tier of jewellery of the same category and style (`j2c`) is not one.

- **A copy holds every condition of its block**, plus its own, and nothing stands between the two: an item the copy takes is one the block would have shown. **The highlight therefore follows the loot level**: it never shows a rare the level hides (SSF does: [Trade or SSF](#trade-or-ssf)), and never hides one. A rare of the build NeverSink turns off in a strict file stays off.
- **A copy keeps the size, the sound, the beam and the minimap icon of its block**, so that the tiers of NeverSink still read through the size; only the three colours change, with the alpha he writes kept, as the theme keeps it.
- A block that names item classes (`Class == …`) keeps those of the build in its copy, and gets no copy when it names none of them; a block that names none gets the condition. A block of the campaign that already names a family is copied for that family alone.
- **What keeps NeverSink's look**: what he draws as a base to craft, a row that already stands out more than a rare of the build (an exotic base, an item with many sockets or a high quality, a rare of a high unidentified tier on a good base: 9 of the 14 blocks of weapons and armour of `$type->ut->rare`, the 5 others being copied), and the jewellery, which no question is about.
- **Two kinds of rares of the build are shown without the highlight**, where a strict file turned their tier off, since the block that still shows them has another reason than the build (measured on 1.0.1a): a rare with some quality or a socket, which NeverSink shows for what it salvages into where the same rare without them is hidden (`$type->rare->salvagable`, 9 blocks placed after the tiers of the maps: out of reach in Soft and Regular, where the 15 tiers are on, then 8, 4 and 2 of them on from Semi-Strict to Very Strict), and every rare of act 1 in Uber Strict, where the 26 blocks by weapon class and by family are off and his catch-all of the campaign shows them (`$type->leveling->rare->remaining`, in the areas of level 16 or less). The test of the rules holds the list of the categories that can show a rare weapon or piece of armour in the row Other rare and gear: the four copied and these two, the jewellery and a block of Soft out of reach; a category an update adds fails it.
- A block the rules can't narrow safely (a condition on the class that isn't one list of exact names, conditions on the defences of a base that aren't the three of a family) gets no copy; none exists in 1.0.1a, and the test of the rules fails on one before any deployment.
- Measured on Regular: 43 blocks added for the gear a Ranger fills in (a file of 379 KB instead of 309 KB), 166 with every weapon and every family ticked (569 KB); 2 and 7 on Uber Strict.

### The gear the build doesn't use, hidden

Built at the second pull request of step 6b; decided by the owner on 2026-12-20.

| Where | Hidden | Always shown |
|---|---|---|
| Campaign, from act 2 (areas of level 17 to 64) | The normal and magic weapons of the item classes left unticked; the normal and magic pieces of armour of the families left unticked. | The rares, those of the build highlighted and the others as NeverSink draws them; the uniques; the items with a socket or some quality; what he places before the ordinary gear: the jewellery, the magic boots up to the areas of level 32. |
| Maps (areas of level 65 or more) | The same normal and magic gear, and the rares of the item classes and of the families left unticked that his tiers of the maps show (`$type->rr`). | The uniques; the exotic bases; the items with a socket or some quality; the rares of an unidentified tier of 2 or more, of any weapon and family; the craft bases of a high level (79 to 82 and more, by base); the magic items of a high unidentified tier he shows before the ordinary gear (2 or more on his three best tiers of bases, 4 or more on any base). |

- **« Always shown » is what the rule never hides**: the loot level still decides of it, as it does without a build (measured on 1.0.1a: NeverSink himself hides a rare of unidentified tier 2 on a base of his fourth tier from Semi-Strict at an item level of 75 or more, from Strict at 70 or more, and from Very Strict at any level).
- **Nothing is hidden in act 1** (areas of level 16 or less, the limit NeverSink uses for his own rules of the first act): a beginner wears what drops, and a piece of another family may be an upgrade.
- **In the campaign, a rare is never hidden**: one of another weapon is worth its shards, and the build may change. Measured on 1.0.1a: from Soft to Strict, NeverSink shows every normal, magic and rare weapon and piece of armour through the whole campaign, whatever its class; in the maps, he already hides the normal and magic gear of his lower tiers of bases from Regular, and the rares little by little from Semi-Strict (a rare of level 78 on a base of his fourth tier).
- **Three places, each in front of the first block of the ordinary gear NeverSink has there**, turned on or off (a strict file turns these blocks off and keeps them where they are): the tiers of normal and magic gear of the maps (`$type->endgame->normalcraft->any`, those that ask for no item level: those that do are the craft bases of a high level, placed before); the tiers of rares of the maps (`$type->rr`); the normal and magic gear of the campaign by family and by weapon class (`$type->leveling->normalmagic->armours`, `->weapons`). In each place, one block for the weapons left unticked (`Class ==` their item classes), then one for each family left unticked (its three conditions and the four pieces of armour), marked `Hide # Filtersmith: gear the build doesn't use (weapons)`. What NeverSink places before these places is out of their reach.
- **What a block that hides takes is ordinary gear**: measured on 1.0.1a with sample items through the 7 files, an item it takes is one that, without it, one of these categories of NeverSink decides of: the tiers named above, the rest of the magic gear of the campaign (`$type->leveling->magic->remaining`), the layer of Soft that shows what is left (`$type->lowstrictnessshowlayer`) and his own layers that hide (`$type->hidelayer`). The test of the rules holds this list closed, tier by tier (53 tiers in 7 categories): a category an update of the base places after the ordinary gear fails it, and so does a tier he adds to one of these categories.
- **A block that hides takes no item with a socket or some quality**: it holds the conditions `Sockets 0` and `Quality 0` itself, as NeverSink's own blocks that hide by weapon and by family do. The placement isn't enough there: measured on 1.0.1a, he places these items before the ordinary gear in the campaign (`$type->leveling->salvagable`), but after it in the maps (`$type->endgame->salvagable`, `$type->rare->salvagable`), where only the items that aren't corrupted and have many sockets (2 or more; 3 for the body armours and the two-handed weapons) or a quality of 21 or more come before (`$type->exotic->exceptional`).
- **Nor an item the game always shows** (`AlwaysShow False`): NeverSink's one block about them (`$type->special->alwaysshow`, `AlwaysShow True`) comes after the ordinary normal and magic gear of the maps. The official reference says nothing more of the condition than “Filter by always shown items”, with the values `True` and `False`; NeverSink writes `True` alone.
- **Nor a rare of an unidentified tier of 2 or more** (decided by the owner on 2026-12-20: one of another weapon stays shown, where NeverSink's own blocks would hide up to the tier 4): a block that hides rares holds `UnidentifiedItemTier <= 1`. The placement isn't enough there either, as these specifications first said: measured on 1.0.1a, NeverSink shows before his tiers of rares only the unidentified tiers of 2 or more on his three best tiers of bases, and of 4 or more on any base (`$type->ut->rare`); a rare of tier 2 or 3 on a base of his fourth tier, or on one he doesn't tier, reaches the tiers of rares. The magic items have the same blocks (`$type->ut->magic`), and no condition of their own here: one of tier 2 or 3 on a lower base is ordinary gear, which he hides himself from Regular.
- **Two lines of a block that hides are ones the game never reads in his files** ([The lines the game reads](#the-lines-the-game-reads)): `AlwaysShow False`, which he never writes, and `Sockets 0`, which he writes only in his blocks that hide by weapon and by family, turned off in the 7 files (turned on, he compares the sockets with `> 0`, `>= 2` and `>= 3`). Both are of a shape the game reads elsewhere (a number without an operator, as `Quality 0` in his files; the two values the official reference gives for `AlwaysShow`); the second test in the game (step 6c) checks that an item of an unticked class stays shown with a socket and is hidden without one. Every other line of a block that hides is one the game reads in his files (`Quality 0`, `UnidentifiedItemTier <=`, the levels of the areas, the conditions of a family, the look).
- **Every block holds `Sockets 0`, `Quality 0` and `AlwaysShow False`, also where the placement already does the work**: in the campaign, he places the items with a socket or some quality before the ordinary gear, and his block of the always-shown items stands before the rares of the maps and the campaign. The lines are a second guard there, which holds if an update moves one of his blocks.
- **A hidden item keeps the look NeverSink gives what his layers hide** (the size 18, no border, no drop sound), seen while the player holds the key that shows every item; the theme doesn't change it ([What the theme writes](#what-the-theme-writes)).
- NeverSink's rules stop the campaign at the areas of level 64 and start the maps at 65: a rare of an item level of 65 or more dropped in the last areas of the campaign is in the campaign, and stays shown.
- Measured on Regular: 18 blocks for a build with one family ticked (the weapons and 5 families, in the three places), 6.5 KB.

## Your items

Decided by the owner on 2026-12-22 (open question 21); the field and its states drawn on the wireframe (version 5, approved on 2026-12-22). The player copies an item in the game (Ctrl+C over it) and pastes its text in the field « Make an item stand out », in the optional group « Add your items » after the questions: **every item of the same base and the same rarity stands out, in every file of the pack, whatever the loot level**. Built in two pull requests: the table of the names of the bases (step 6d-2), then the reading of the text and the rule (step 6d-3); the field itself at step 10e.

### What the field reads

- **The text of an item copied in an English or a French client** (decided by the owner on 2026-12-22; the other languages are in the backlog): its first line is `Item Class: ` or `Classe d'objet: ` (left out of some gems), its second `Rarity: ` or `Rareté: `, then come the name and the base, in the next section when the game writes under the rarity that the character can't use the item. These lines are read as Exiled Exchange 2 writes them for each client, which also tells a copy of another language from a text that isn't one (built at step 6d-3a). Measured on real copies of 1.0 (the owner's, in the test items of [rust-exile-market](https://github.com/sylent-dev/rust-exile-market/tree/main/src/item/test-items)):
  - a **rare or unique** item writes its name, then its base on the next line (`The Sentry`, then `Gothic Quarterstaff`), or its base alone while it is unidentified, with a word of quality when it has some (`Jambières de tisserand supérieures`), taken off as for a normal item;
  - a **normal** item writes its base alone, after a word of quality when it has some (`Superior Divine Crown`, `Exceptional Skullcrusher Quarterstaff`, `Exceptionnelle Targe de mammouth`), or before it in French (`Couronne divine supérieure`): the word is taken off, and the rest must be a whole base, never a shorter base found inside it (`Superior Patched Ring`, of a base a patch brought, isn't a `Ring`);
  - a **magic** item writes its base inside its name, between its prefix and its suffix, which a French client may write in English (`Piège en plomb Poli of Calamity`), or its base alone while it is unidentified: the base is the longest name of the table of the bases where the game writes it: in English the one that ends the name or comes before ` of ` (`Sanguine Iron Ring of the Fox` is an Iron Ring, not the currency Sanguine Iron), in French the one that opens it; written with its capitals first (a French prefix comes after the base, with a capital: `Cotte de mailles Funeste` is a Chain Mail, `Cotte de mailles funeste` a Death Mail). Only when there is none there, the longest anywhere in the name (a word of quality before the base, two suffixes of the jewels, Prospero’s Coin). Each update of the table writes every name a magic item can have with one affix of the game, and those with two where the reading could differ, and reads them back: a name read as another base stops it. A magic item of a base the table doesn't have yet, after a patch and before its update, may be read as a shorter base its name ends with: the reading can't tell it from a prefix;
  - a **stackable** item (currency, omens, runes, soul cores, fragments…), a gem (`Rarity: Gem`) and a quest item (`Rarity: Quest`) write their base alone.
- **The name the filter needs is the English one** ([The filter language](#the-filter-language)): a French name is turned into it through the table of the bases. The list shows the English name, the one the filter reads; on the French page, the French one, which the player has just pasted, whatever the client it was copied in (decided by the owner on 2026-12-27; built at step 14c-2). **A French name of two bases** is written once for an item of both, « Habits en mailles », and with the English name beside it for an item of one of them alone, copied in an English client, « Habits en mailles (Mail Vestments) ». **An English base of two French names** has both, since the filter can’t tell them apart (decided by the owner on 2026-12-27): « Casque cassis runeforgé ou Casque de gladiateur runeforgé », two helmets of the game both named `Runeforged Gladiatorial Helm`. A player who comes back with items sees their English names until the table of the bases is loaded, but for a base the preview draws as an example, whose French name the page already has; an item whose base is gone from the table keeps its English name.
- **Accepted**: the weapons, the armour, the jewellery, the jewels, the flasks, the charms, what stacks, the other items a filter names by their base (relics, quest items, keys, Wombgifts, Prospero’s Coin), and the skill gems NeverSink names, which drop (decided by the owner on 2026-12-22, measured at step 6d-2: 121 gems in his 7 files, his lineage supports and his « special » gems; a gem copied writes `Rarity: Gem`). **Refused, with the reason**: the other skill gems, which don't drop as they are; the uncut gems, the waystones, the tablets, the logbooks of the Expeditions and the Inscribed Ultimatums, whose level or tier matters (in the backlog).
- **The item is added as soon as it is pasted**; no button « Add »: pasting is already done with the keyboard. **The field never shows the copied text** (decided by the owner on 2026-12-23: thirty lines and a scroll bar): the name of the item for a moment, “**Gothic Quarterstaff** pasted”, then its hint again. A text not recognised is refused under the field with one reason, the first that holds, **on one line, on a phone too** (the words approved by the owner on 2026-12-23):
  - “This isn’t an item copied in the game”
  - “Only English and French clients for now”
  - “This gem never drops in the game” (the skill gems NeverSink doesn’t name)
  - “Can’t be added yet: its level matters” (the uncut gems, the waystones, the tablets, the logbooks and the ultimatums)
  - “This base isn’t known yet: try again later” (a base a patch brought, before the update of the table)
  - “Already in your items”
  - “Item names didn’t load: reload the page” (the table of the bases didn’t load; the words approved by the owner on 2026-12-24)
- **The list**: one line per item, its rarity and its base (« Rare · Gothic Quarterstaff », « Normal or magic · Gemini Bow », « Unique · Gothic Quarterstaff » with “every unique of this base” under it, « Currency · Omen of Chance », « Gem · Amanamu’s Tithe »; the two bases of a French name of two, « Rare · Chain Vestments or Mail Vestments »), each with « Remove », without a count. **20 items at most**: at 20, the field is turned off and says “20 items at most: remove one first”
- The `Profile` keeps, for each item, its English base (or the two of a French name of two) and its rarity (normal or magic, rare, unique, or the currency, gem or quest item, which stand out whatever their rarity), never the pasted text; the list is kept on the device with the other answers ([Main action](#main-action)).
- **After a patch, a kept item is checked again when the files are generated** (decided by the owner on 2026-12-22, step 6d-3): the table of the bases is loaded then, when the player has items, and an item whose base the table no longer has is left out of the files, the page saying so next to the download, as a name left out of a rule ([Generation pipeline](#generation-pipeline), step 6); an item of two bases keeps the one the table still has. Its line in the list says so before any download: “left out of your filters: Filtersmith no longer knows its base” (the words approved by the owner on 2026-12-24). Built at step 6d-3b: the generator is given the table when the profile holds items, and refuses to run without it; the header says the items left out under the answers. Whether the game refuses a file that names a base it doesn't know, which makes it necessary, is measured by test 12 of [the guide of the second test](docs/tests/filter-rules-in-game.md), with two small files of its own, an unknown base with a known one and an unknown base alone (it doesn't block).

### What stands out

| Item pasted | What stands out |
|---|---|
| Normal or magic | Every normal and magic item of its base (`Rarity Normal Magic`): a base to craft on is one or the other. |
| Rare | Every rare of its base. |
| Unique | Every unique of its base: the official reference has no condition on the name of an item (checked on 2026-12-22), so the line of the item says “every unique of this base”. |
| Stackable | Every item of its base, whatever the stack. |
| Runeforged or runemastered | The same, of its base and of the base it is made from (`BaseType == "Divine Crown" "Runeforged Divine Crown"`, decided by the owner on 2026-12-22): the owner never saw one drop, and NeverSink names none; the page says “every rare Divine Crown stands out, runeforged or not”. 763 of the 769 such names have their base in the table (step 14c-1); the others keep their own name alone. |
| A French name of two bases | The same, of both bases (decided by the owner on 2026-12-22): 9 French names are each the name of two English bases (`Habits en mailles`: `Chain Vestments` and `Mail Vestments`), which the copied text can't tell apart. |

A block names the base with `BaseType ==` (the exact name, or the two above) and the rarity, nothing else: no item level, no area, no class.

### Where the rule goes

- **At the top of each file, before every block of NeverSink and of the other rules** (decided by the owner on 2026-12-22: the player’s own choice comes first): after NeverSink’s header and his table of contents, before the title of his first section (`[[0100]] Gold`) and its rulers, with no title of Filtersmith’s (decided by the owner on 2026-12-23), so that the file without Filtersmith’s blocks stays NeverSink’s with a theme. The item is shown at every loot level and at every stage, also where NeverSink hides it (Uber Plus Strict hides the normal bases) and where the rules of the build would hide it. The field says so: “every item of its base and rarity stands out in every filter, whatever the loot level.”
- **One block per item**, in the order of the list, `Show # Filtersmith: your item (rare Gothic Quarterstaff)`, without `Continue`: the item stops there, and the look NeverSink gives it gives way (a pasted Divine Orb loses his look of a top drop). The names it writes are those of the table, never those the profile holds, which come from the storage of the browser: a stored name is looked up whatever its capitals, and written as the table writes it. A name with accents (three lineage gems, `Legacy of Mjölner`) is written as it is after `BaseType ==`, as NeverSink does, and without its accents in the comments, which are plain ASCII.

  ```
  Show # Filtersmith: your item (rare Gothic Quarterstaff)
  	Rarity Rare
  	BaseType == "Gothic Quarterstaff"
  	SetFontSize 45
  	SetTextColor 240 223 180
  	SetBorderColor 201 164 92
  	SetBackgroundColor 74 26 22
  	PlayAlertSound 1 300
  	PlayEffect Red
  	MinimapIcon 0 Red Moon
  ```

  A normal or magic item writes `Rarity Normal Magic`, a unique `Rarity Unique`; a stackable, a gem and a quest item no rarity.

### The look

- **The size 45, the three colours of the row « Major currency » of the theme** ([The rows](#the-rows)).
- **A lasting red beam** (`PlayEffect Red`), chosen by the owner on 2026-12-24 after comparing orange, green and red in the game; **a minimap icon of its own**; and **the sound NeverSink gives most of his drops of a red beam** (`PlayAlertSound 1 300`). Red is also the lasting beam of NeverSink’s best drops under the S tier, so a pasted item stands out as one of them, which is why Claude Code had recommended orange. The icon tells the item apart: **`MinimapIcon 0 Red Moon`**, the largest size, as NeverSink’s drops of a red beam, red as the beam, and a crescent (the shape decided by the owner on 2026-12-23), which he doesn’t use in 1.0.1a, the least like his diamonds (601 icons of his 7 files) and kites, where a raindrop could be taken for one on a small minimap.

### The table of the bases

- **The names of the bases, from the items of [Exiled Exchange 2](https://github.com/Kvan7/Exiled-Exchange-2)** (MIT licence; [docs/external-services.md](docs/external-services.md#exiled-exchange-2-names-of-the-bases)), generated by a command of the project at its commit of the current version of the game, as NeverSink’s base is ([The NeverSink base](#the-neversink-base)); the generated file is committed, with the credit.
- **Their French names from the files of the game**, as the [RePoE fork](https://github.com/repoe-fork/poe2) exports them on the day of a patch (MIT licence; [docs/external-services.md](docs/external-services.md#repoe-fork-french-names-prefixes-and-suffixes-of-the-game); accepted by the owner on 2026-12-27, step 14c-1). Exiled Exchange 2 still has those of before the patch 1.0.1, which translated 70 bases (`Dark Blade`, « Lame sombre », seen by the owner in their client) and renamed 10: online, a French client’s copy of about 100 bases was refused, and 12 were read as another base when magic, 2 of them whatever their rarity (a Jaw Trap made the Clamping Traps stand out). A base the export doesn’t have keeps the French name of Exiled Exchange 2, unless the game gives it to another base.
- **What it holds** (built at step 6d-2 by `npm run update:bases`, at the commit `66029a3` of Exiled Exchange 2 and NeverSink’s 1.0.3a): 2,713 bases by their English name, each with its French name and whether it is refused, in 2,715 lines (an English base of two French names has two); 8 bases of the game are written the same in both languages (`Claymore`, `Sabre`), and three lines more that no player can paste (`Runemastered Torment Jacket`, two marked `[DNT]`). The items of Exiled Exchange 2 but its skill gems, which are kept only when NeverSink names them; the uniques are read by their base, which is an item of the table (the 14 uniques without a name in both languages aren’t released). **NeverSink’s names that Exiled Exchange 2 doesn’t have are added** (decided by the owner on 2026-12-22: 26 at 1.0.3a, among them the five of the patch 1.0.1 of the game, `Bat Idol` or `Enriched Crimson Amulet`, `Gold`, `Alchemy Shard`, `Thaumaturgic Flux (Level 1)` to `(Level 7)`): the game loads his files, so they exist; their French name is the game’s, and one its export wouldn’t have either would be in English alone. **So are the runeforged and runemastered bases of the game that Exiled Exchange 2 doesn’t have, and two essences** (decided by the owner on 2026-12-27: 39 at the game 1.0.1.2.2, from the RePoE fork, 26 of them brought by the patch 1.0.1), with their two names: a player can only paste what the game writes. The rest of its export isn’t taken: it holds hundreds of items of the first Path of Exile. A name written by NeverSink with other capitals is written as he writes it (`Fist of Kalguur`, `Fist Of Kalguur` in Exiled Exchange 2).
- **Loaded only for a player who adds items or has some**: when the player enters the field, so that a paste waits for nothing, and after the page for a player who comes back with some, so that the preview, once the table is there, no longer draws an item the filters leave out (decided by the owner on 2026-12-24); not for the other visitors ([Constraints](#constraints)): 156 KB, 31.5 KB compressed, with the MIT licences of Exiled Exchange 2 and of the RePoE fork in the file itself, so that the file the browser fetches carries them; a test keeps it under 35 KB compressed.
- **A base the table doesn’t know is refused** (“This base isn’t known yet…”), so that the filter never names a base that doesn’t exist; whether the game refuses a file that names one, and how, is measured by test 12 of [the guide of the second test](docs/tests/filter-rules-in-game.md). NeverSink’s base names only some base types (`Ruby Ring`, not `Cultist Bow`): the names of the player’s items are checked against the table, not against the base file ([Generation pipeline](#generation-pipeline), step 6), and the tests check that every base type NeverSink names in his 7 files is in the table, as he writes it, and that the table was generated with the version of the base of `src/lib/base/`.

### In the header and the preview

- The section « YOUR ANSWERS » of the header ([Generation pipeline](#generation-pipeline), step 5) lists the items the file writes after the scrolls and the quality, one a line, as their blocks name them (the names of the table), with no line when there is none (the group is optional); what they change, read from the blocks, comes last; and the items left out, since the table no longer holds their base, have a part of their own, the reason not being that of a name NeverSink no longer has (approved by the owner on 2026-12-23):

  ```
  # Scrolls, quality:  as suggested
  # Your items:        rare Gothic Quarterstaff
  #                    unique Gothic Quarterstaff
  #                    normal or magic Gemini Bow
  #                    rare Chain Vestments or Mail Vestments
  #                    Omen of Chance
  #
  # What they change:
  # - the Scroll of Wisdom is shown small;
  # - the currency of quality is shown small;
  # - your 5 items stand out, every item of their base and rarity, at every loot level,
  #   whatever your other answers.
  #
  # Left out of your items, since Filtersmith no longer knows their base:
  # - rare Patched Ring
  ```

  One item says “- your item stands out, every item of its base and rarity, at every loot level, whatever your other answers.”: an item stands out also where an answer hides its kind (the scrolls hidden, the gear the build doesn't use; the words decided by the owner on 2026-12-23, after the review of step 6d-3b). An item left out is written as the profile holds it: a name that isn't printable ASCII with `?`, and one past the width of an answer cut with `...`. Two items that are the same once read in the table (the same name in other capitals, which only a profile changed by hand holds) write one block.
- **The live preview shows the player’s items first**, with their look (decided by the owner on 2026-12-22; built at step 10b): the two last pasted, the count of the others beside them (“+ 2 other items”, under a name too long for both), so that the preview and its button stay whole on the screen (owner, 2026-12-23). **They take the place of the Exalted Orb, then of the Divine Orb** (owner, 2026-12-24), on every screen, so that the preview keeps its height: no answer changes these two. An item that is an example already has its place.

## The preview

Built at step 10b, decided by the owner on 2026-12-23. The preview shows what the filter of the stage chosen in question 1 does of a few example drops, with the colours and the sizes that filter writes. It comes from a small table in the page, not from the filter itself, whose base file is loaded for the download only; **a test compares each drop with the real filter**, at the six stages, the eight loot levels, in trade and in SSF, for each weapon, each family and a few builds: an update of the base that makes the preview wrong fails it.

| Drop, in the order of the preview | When | Hidden |
|---|---|---|
| The player’s items ([In the header and the preview](#in-the-header-and-the-preview)) | When there are some; an example that is the same item gives way | Never |
| Divine Orb | Until the player has two items, which take its place | Never |
| An exceptional helmet, of the first family ticked | Always | Never |
| Exalted Orb | Until the player has an item, which takes its place | Never |
| A rare weapon, of the first weapon ticked; a rare body armour, of the first family ticked | When one is ticked | From Uber Strict; in SSF, in the campaign, and in the maps in Pinnacle Strict |
| The waystone of the stage (tier 4, 8, 12 or 15) | In the maps | From Uber Strict; tier 15, never |
| The uncut skill gem of the stage (level 6, 12, 15, 16, 17 or 18), its level said | Always | From Uber Plus Strict |
| Ruby Ring, magic | Always | From Uber Strict |
| A base to craft on, of item level 82 | At tier 15 and up, since the level of an item follows its area | When the player doesn’t craft, and from Uber Plus Strict |
| Regal Shard | Always | From Semi-Strict; in SSF, never |
| A normal piece of gear, of a weapon or a family the build doesn’t use | Always | With a build, always; without one, from Very Strict in the campaign, from Regular in the maps |
| Scroll of Wisdom, at its level; the five currencies of quality show their label in question 7 | Always | When the player asked for it |

- **The gear of the build is drawn on NeverSink’s best tier of bases**, which a strict level hides last. At tier 15 and up, in trade, the suggested Uber Strict hides even these in the areas of level 79 to 81, and shows them in those of level 82: the preview says « hidden » (accepted by the owner on 2026-12-23).
- **Each stage is read in a typical area**, since NeverSink’s file follows its level: 30, 55, 68, 72, 76 and 79. In the other areas of a stage, the filter may show a drop the preview says hidden, never the reverse (measured on every area from 1 to 82 with NeverSink’s 1.0.1a, review of step 10b, then with 1.0.3, step 11b, and 1.0.3a, step 17: the same): in act 1, the gear the build doesn’t use up to Strict and its rares in Uber Strict; in areas 1 to 3, the ordinary piece and the ring in the strictest files; in areas of level 82, the rares of the build and the ring in Uber Strict. The gems of level 19 and 20 stay shown in Uber Plus Strict, which is why the preview says the level of its own.
- **An example gives way to an item of the player when the block of the item takes it**: the same base and rarity, or the base a runeforged item is made from (a rare Runeforged Slipstrike Vest makes the plain one stand out too). An item the filters leave out, since a patch took its base away, isn’t drawn, and its line in the list says so (step 10e).
- **The colours are those of the filter**, also where it writes none: a label then keeps the colour the game gives a normal or a magic item. The size of a label without one isn’t documented: the preview draws it at 30.

## Generation pipeline

1. For each file of [the pack](#the-pack-of-filters), choose the base file of its loot level; the steps that follow are run for each one.
2. **Parse** it into blocks, keeping the comments and the lines not understood as they are.
3. **Apply the theme** chosen: change only the style actions (the colours, `SetFontSize`, `PlayEffect`) from the `!style` marker, as [What the theme writes](#what-the-theme-writes) says. **Never touch** the conditions, `Continue`, `Show`/`Hide`, nor the order.
4. **Add the player’s items** at the top of the file, before every other block ([Your items](#your-items)). **Add the rules of the profile**, each in front of the blocks of NeverSink it takes over from ([The rules of the build](#the-rules-of-the-build)): highlight the weapons and the defence type of the build, hide the useless weapons and armours (without hiding what has value: uniques, high-level craft bases, etc.), the scrolls and the currency of quality, the bases to craft if the player crafts or plays SSF, etc.
5. **Add a header** at the top, above NeverSink's own, which stays as he writes it (his credit, his links, his version and severity): Filtersmith and its version, the address of the site, the date, the theme, NeverSink's version and repository, the disclaimer, what Filtersmith changed (the look of a theme; without a block of its own, “What the filter shows and hides is NeverSink's work”; with some, the same “but for the blocks marked "# Filtersmith:", which follow your answers below”), where to report a problem (to Filtersmith, not to NeverSink, whose file this no longer is), **the answers of the player** (below), then **the whole text of NeverSink's `LICENSE`**: the MIT license asks that its copyright and permission notices go with every copy of a substantial part of the work, and a generated file is one, downloaded alone. The header is in English whatever the language of the site, like NeverSink's, and in plain ASCII (straight apostrophes), whatever the player opens the file with. The whole license, the line that sends the problems to Filtersmith and the header in English and in ASCII were confirmed by the owner on 2026-12-19.

   The section of the answers (approved by the owner on 2026-12-21, in place of a sentence that named each rule) lists the answers a rule reads, in the order of the questionnaire, then what Filtersmith's blocks do in this file, one rule a line, and the names a rule was written without:

   ```
   #------------------------------------
   # YOUR ANSWERS
   #------------------------------------
   #
   # Weapons:           bow, quiver
   # Defence:           evasion
   # Trade or SSF:      SSF
   # Crafting:          yes (always in SSF)
   # Scrolls, quality:  as suggested, but Scroll of Wisdom (hidden)
   #
   # What they change:
   # - the rares of your build are highlighted;
   # - the gear your build doesn't use is hidden from act 2 (rares in maps only);
   # - SSF: the four currency shards stay shown;
   # - SSF: the rares of your build stay shown in maps, small where NeverSink hides them;
   # - the Scroll of Wisdom is hidden, everywhere;
   # - the currency of quality is shown small.
   #
   # Left out of these rules, since NeverSink's base no longer names them:
   # - Class "Bows"
   ```

   With no weapon or no family, the line says “none picked”. The line of the scrolls and the quality names those the player touched, the others being “as suggested”; what they change says the scroll, then the currency of quality as one when the five are at one level, or those of each level by their names. **What they change is read from the blocks of the file, not from the profile**: a rule a base couldn't take isn't named, and a file with no block of Filtersmith's says “They change nothing in this file.” The class (which changes nothing in the file), the theme (on its own line) and the loot level (in NeverSink's header, right below) aren't listed; Pinnacle Strict, which his header can't name (it says `6-UBER-PLUS-STRICT`, the file it starts from), is named by the line of its rule under “What they change”. Trade or SSF and the craft are listed whatever they hold, their suggestions included (`trade`, `yes`): a rule reads them. In trade, « No » to the craft says “- the bases worth crafting on, of a high item level, are hidden;”, in the order of the questionnaire; the lines of SSF come only from the blocks the file holds (the shards from Semi-Strict, the rares where a tier is off and a weapon or a family is ticked). The last part is written only when a name was left out (step 6).
6. **Validate**: every `Class` / `BaseType` used in Filtersmith's rules exists in the base file the filter is generated from, as an exact name. The tests check every name of the rules against the 7 files, so a name a patch renamed stops the deployment. The bases of the player’s items are the exception: NeverSink names only some base types, so they are checked against the table of the bases when the item is pasted, and again when the file is generated; an item none of whose bases the table holds any more is left out, and the page says so next to the download ([Your items](#your-items)). When a filter is generated all the same from a base that doesn't hold a name, **the name is left out of its rule and the page says so next to the download** (decided by the owner on 2026-12-20, open question 18: refusing the download was too strict): the warning names the first one and counts the others (“Rule left out: Bows and 2 others, gone from NeverSink’s base”; for the pack, those of its six filters together), and the header of each file names all of its own, under the answers (step 5). A rule left with no name isn't written. Leaving a name out never hides more: a rule that hides loses an item class to hide, a rule that highlights loses one to draw.
7. **Read the file back**: the text is parsed again and must give the very tree it was written from (the header, the themed blocks, the rules of the profile); otherwise no file is given, and the page says the generation failed (a check apart from the names of step 6: a rule left incomplete is a warning, a file that doesn't read back is never given). A text that holds a character the game may read as the end of a line where the parser reads none (a carriage return alone, a line separator of Unicode) is refused the same way. A file the game would read otherwise than Filtersmith built it (a block more, a value glued to its keyword) is then never downloaded, as far as the parser reads like the game: the check doesn't prove what the game does of a line the parser doesn't understand, which nothing builds, nor that the value of a rule is one the game accepts, which is the work of what builds the rule ([docs/technical-choices.md](docs/technical-choices.md#generator)).
8. **Download** the six files in one archive, `filtersmith-filters.zip`, or the one `.filter` of the stage where the player plays ([The pack of filters](#the-pack-of-filters)). If one file of the pack is refused at step 7, no archive is given.

All the logic lives in `src/lib/`, in plain TypeScript with no Svelte dependency: the island only asks questions, shows the preview and starts the download.

## Tests

With Vitest, on `src/lib/`:

- **Round trip of the parser**: parse then write back the base without a theme → identical file, for each of the 7 severities.
- **The theme only changes the style**: conditions, `Continue`, `Show`/`Hide` and order identical before and after, for each theme on each of the 7 severities; the themed file reads back from its text as the same tree.
- **Every style has a row**: each `!style` of the `Show` blocks of the 7 files (and each `$type` of a block without one) is listed in the mapping of the themes.
- **The generated file**: for each theme on each of the 7 severities, the file of the suggested answers is NeverSink's line for line but the lines a theme may write (the size, the three colours, the beam) and its blocks of Filtersmith's, the scrolls and the currency of quality (six blocks) and, in Uber Plus Strict, [Verisium](#verisium) (one), compared on the text without the parser; at Pinnacle Strict, the same with the four blocks that hide more, for the suggested answers and for a build in trade and in SSF; its header says what the pipeline lists and holds the whole `LICENSE`; a tree that doesn't read back from its text, or that holds a character the game may read as a line end, is refused.
- **The lines the game reads**: at each of the 8 loot levels, with each theme, for answers that write every rule, each line of a block turned on has the keyword and the shape of one NeverSink turns on, but [the four of the closed list](#the-lines-the-game-reads).
- **Valid names**: every `Class` / `BaseType` of Filtersmith's rules exists in the base, in each of the 7 files; a name the file doesn't hold is left out and reported.
- **The rules only add blocks**: for each theme on each of the 7 severities and a few builds (Pinnacle Strict: the test above), the file without Filtersmith's blocks is the themed file, entry for entry, and on the text the generated file without them is the file of the suggested answers without its own; each copy stands right before its block, with the conditions of that block, those of the build and the row of the theme, what a copy must hold being worked out from the text of its block.
- **What an item sees**: an evaluator reads a filter the way the official reference describes it (the blocks from the top, every condition of a block, `Continue`) and refuses a condition it doesn't know. About 134,000 sample items (every weapon class and the pieces of armour of every family, on a base of each tier of NeverSink, of each rarity, through the campaign and the maps, plain or with a socket, some quality, a higher unidentified tier, corrupted, always shown…) go through each of the 7 files with and without the rules of three builds: an item of the gear the build doesn't use is hidden where one of the tiers of ordinary gear of NeverSink decides, a closed list read on the 7 files, and only there; nothing is hidden in act 1, no rare in the campaign; every other item stops at the block of NeverSink it had, or at a copy of it that changes its three colours alone (shown or hidden, size, sound, beam, icon). **Whatever the order of his file**: the categories he writes before each of the two places of the maps are a closed list, which also opens what comes before the place of the campaign; those he shows for their value have no block after a place, but his decorators, which stop no item; and no other block of his turned on would show a sample item the rule can hide, but his last one, which shows the rest. So a block he shows for its value that an update moves after a place fails the test, as one of sought modifiers it adds there does; a new block there on a base no sample item has would go unseen (review of step 6e).
- **What a scroll sees**: sample Scrolls of Wisdom (ten areas, four sizes of stack) go through each of the 7 files: without the rule, the three blocks of NeverSink the specifications name decide, shown and hidden as they say; at each of the four levels, every scroll stops at Filtersmith's block, with its look alone, and the other currency (the four shards among them) stops at the block of NeverSink it had. The blocks of his that name the scroll are a closed list, so that one an update adds in front fails the test.
- **What the currency of quality sees** (step 18c): the same for the five others, which NeverSink shows in one block, his tier `c`, in the 7 files; and « imposing » has the look of that tier with the theme. The suggestion of each loot level is held on the generated files.
- **What Pinnacle Strict shows** (step 18d): in the maps, no sample magic or rare weapon or piece of armour under tier 5, nor piece of jewellery under tier 3, is shown, but those the list of [the level](#pinnacle-strict) keeps; every other item stops at the block it stops at in Uber Plus Strict; with a build, each of its pieces of tier 5 shows on every base, and nothing more of the others; three closed lists, which an update of the base makes fail until it is read: what he shows for its value before the place, after it, and the blocks the level takes from.
- **What a stack of Verisium sees** (step 19): in each theme, at each of the 8 loot levels, for three sets of answers, on both sides of each of NeverSink's sizes of stack, it is shown as in Uber Strict; no other name of his strictest file sees a change; the four blocks he sorts it by, side by side, and the one he hides are a closed list.
- **The S tier apart** (step 18b): in each theme, every block of `apex_stier` has the white ground and the lasting white beam, and no other block has either.
- **What a craft base sees**: sample normal and magic items (the bases of his two tiers of item level 82 that no economy block names, an economy base where he turns some on, the wands, through the maps, at the item levels 79 to 84, plain or with a socket, some quality, a higher unidentified tier, corrupted, mirrored, always shown) go through each of the 7 files with « No »: an item is hidden only where one of his blocks of the craft bases of a high item level decided of it, a closed list read on the 7 files, and never with a socket, some quality or always shown; every other item stops at the block of NeverSink it had. **Whatever the order of his file**: each block of his turned on is read alone, and a hidden item may be taken only by a closed list of categories (the craft bases, the ordinary gear, his layers that show what is left), so that a block he shows for its value (a high unidentified tier, an exotic modifier) that an update moves after the craft bases fails the test (review of step 6c-2, checked on a copy of Regular with his magic items of a high unidentified tier moved there).
- **What SSF shows**: through each of the 7 files, every sample shard stops at Filtersmith's block where his block hides it, with the look it has in Regular, and at his block in Soft and Regular; every sample rare of the build in the maps that Soft shows is shown, at the size of its tier where the tier is turned on and at the smallest size where it is off, and every other item stops at the block of NeverSink it had, but a rare of the build with some quality or a socket that his block of salvage showed; SSF adds no block of the craft rule; every name a copy writes is named by a block turned on of one of his 7 files (a copy of a tier turned off holds names the game reads only where a block turned on holds them).
- **The facts of the cards**: what each card of the loot levels states ([The loot levels](#the-loot-levels)) is held on the 7 files, so that an update of NeverSink that makes a card wrong fails the test, to read again with the base (accepted by the owner on 2026-12-20). Sample items go through each file with the evaluator, for what it reads (the flasks, the gear no tier names, the shards, the gold, the runes, the Orbs of Transmutation and of Augmentation, the charms, the uniques, the low currency); his blocks are read turned on or off for what it doesn't (the waystones, the gems) and for the tiers a card counts (his 15 tiers of the rares of the maps, turned on 15, 15, 13, 10, 5, 1 and 0 from Soft to Uber Plus Strict; his normal and magic bases of the maps; his gear of the campaign). Measured on 1.0.1a: the card of Very Strict said “common runes” for the whole game, while the campaign shows them up to Very Strict; it now says them in maps; the card of Uber Plus Strict said nothing of the piles of gold under 2,000 it hides in the maps (under about 500 to 1,000 in the campaign, by the area), and now says “most piles of gold” (both decided by the owner on 2026-12-22).
- **Your items** (step 6d): the text of real copies, English and French (the owner’s, of 1.0 included), read into an English base and a rarity, and every refusal with its reason; every name NeverSink’s 7 files give a `BaseType` found in the table of the bases; sample items (the bases of the items and two others, of each rarity, in the campaign and the maps, plain, with some quality, a socket, corrupted) through each of the 7 files with a build and seven items (a rare, a normal or magic, a unique, a currency, a runeforged base, a French name of two bases, a gem): every item of their base and rarity stops at Filtersmith’s block at the top, with its look, and every other item at the block of NeverSink or of a rule it had without the items; the file without the blocks of the items is the file without items, block for block; every accepted base of the table written in a block reads back as its name.
- **Snapshots of typical profiles**: for four profiles (the suggested answers at the 8 loot levels; a monk in SSF in Pinnacle Strict; a ranger in trade who doesn't craft and hides the scrolls, on Regular; a warrior in SSF who shows them, on Semi-Strict; each theme in one of them), the header of the generated file and its blocks of Filtersmith's, each followed by the line of NeverSink's block it stands in front of, are compared with `src/lib/snapshots/`: a change of the code that changes what a player downloads shows in the pull request. The rest of the file is NeverSink's with a theme, held by the tests above; the snapshots are written again at each release, whose version the header holds.

## Validation in the game

The filter can't be tested in the game automatically. **Generating a first `.filter` early and loading it in the game** is the only real validation: if the game shows a loading error, it usually names the faulty line. The roadmap plans this test as soon as the parser and the theme can write a file, then again before the release, for each severity.

## Player install text

To show on the site, in English (content of `src/content/`): one guide per system, in four steps, each a short order and one line (rewritten on the mock-up, approved by the owner on 2026-12-23). The system of the visitor is shown first; the two others stay one click away. A phone shows Windows, the system of the most players.

| Step | Windows | Linux | Mac |
|---|---|---|---|
| 1. **Unzip** | Right-click `filtersmith-filters.zip`, then Extract All | Right-click `filtersmith-filters.zip`, then Extract | Double-click `filtersmith-filters.zip`. Safari may have unzipped it already |
| 2. **Open the folder** | In the game: **Options > Game > Item Filter**, then the folder button | In your Steam library, on Steam Deck too: `steamapps/compatdata/2694490/pfx/drive_c/users/steamuser/Documents/My Games/Path of Exile 2` | In the game: **Options > Game > Item Filter**, then the folder button |
| 3. **Drop the six files** | Into the folder that opens. It didn’t? Paste this path in the file explorer: `%userprofile%\Documents\My Games\Path of Exile 2` | Into that folder, next to the settings of the game | Into the folder that opens |
| 4. **Pick your filter** | Press reload, then choose the file of the stage to start | In the game: **Options > Game > Item Filter**, press reload, then choose the file of the stage to start | Press reload, then choose the file of the stage to start |

- **The file of the stage** is the one of the stage chosen in question 1 (`filtersmith-3-maps-tier-1-to-5` for « Tier 1–5 »), and follows the answer.
- **After the download of one filter alone, the guide has three steps** (decided by the owner on 2026-12-23): « Unzip » goes, since there is no archive, « Drop the six files » becomes « Drop the file », and the numbers follow; a download of the pack brings the four steps back. Before any download, the guide is the one of the pack.
- **A line for the player who downloads again** ends the step that drops the files, and the one that unzips them, on the three systems (decided by the owner on 2026-12-24). For the pack: “Updating? Replace the old files when asked.”, since the archive takes the “(1)” of a second download, not its files; and under the step « Unzip », “Updating? Unzip the newest one.”, or the player would unzip the former archive and install their former filters (review of step 10d). For one filter alone: “Updating? Delete the old file first.”, since the browser names it `… (1).filter`, and the list of the game would show both files. Neither line says the “(1)” any more (the owner, on 2026-12-24): the player understands without it.
- **On a Mac, Safari unzips an archive by itself** once downloaded, unless the player turned that off, and puts it in the trash ([Apple](https://support.apple.com/guide/safari/sfri40598), read on 2026-12-24): the step « Unzip » says so, or the player would look for a file that is gone.
- A path is copied with one click. No path is given for the Mac: Grinding Gear Games writes it nowhere ([docs/external-services.md](docs/external-services.md#path-of-exile-2-grinding-gear-games)).
- **Left out by the owner on 2026-12-23**, to lighten the guide: the next filter as the player progresses, the other names of the menus in another language, and the reminder to download the files again after a patch.

**The language of the game client** (decided by the owner on 2026-12-18, open question 12): the text names the menus in English and gives the path of the folder, which doesn't depend on the language. The French page of cycle 2 names the menus of the French client, « Options > Jeu > Filtre d’objets », read in a French guide on 2026-12-23 and confirmed by the owner in their French client on 2026-12-27. To check in the game at step 4e: that the filter reads the English names of the items whatever the language of the client.

### The button that installs

« Install in my game folder » (chosen by the owner on 2026-12-24, step 10f-1): the browser asks the player for the folder, then the site writes the six filters there, without an archive.

- **On Windows alone, in the browsers built on Chromium that let a site write in a folder** (Chrome, Edge, Opera…): Firefox and Safari can’t, and Chromium refuses the folders where Steam is on Linux and where a Mac keeps the settings of its programs ([docs/external-services.md](docs/external-services.md#writing-in-the-folder-of-the-game-file-system-access-api)). Every other player sees the guide in four steps, and nothing of the button.
- **The guide then has two steps**: “Straight into the game folder”, with the button, and “Pick your filter”; the four steps are folded under « Or by hand », and unfold once the player downloads a file, since they are about it.
- **The player stays in charge**: the window of the browser opens on `Documents`, where they pick `My Games > Path of Exile 2`, then the browser asks whether the site may change that folder. Closing the window or refusing writes nothing, and nothing is said.
- **Only the six filters are written**, each over the one of the same name, once it is whole. The site checks that the folder is named `Path of Exile 2` and holds `poe2_production_Config.ini`, the settings of the game, which it never opens: the folder where the game is installed has the same name, and the game doesn’t read its filters there (decided by the owner on 2026-12-24). The text beside the button says that nothing else is changed, since the permission of the browser covers the whole folder.
- **At the next visit**, the browser remembers the folder, on this device alone: the button says « Update in my game folder », and the browser only asks whether the player still agrees. The legal notice says it, and how to make the browser forget it. « Reset to defaults » leaves the folder, which isn’t an answer.
- **What is said under the button**: “✓ Six filters installed”, until an answer changes; that another folder was picked; that the filters couldn’t be written, some of which may then be, said too when the window of the browser doesn’t open (the button asks for the folder again); and the two failures of the download, in the same words ([Home page](#home-page-)). A name left out isn’t said there: the list of the items and the header of each file say it.
- Counted as a download by the visit counter.
- **To try on a real Windows** by the owner, once the site is online: what the browsers accept was read in their code, and the name of the settings of the game was seen on the owner’s computer alone (Steam, on Linux).

### The prompt for an AI agent

A text to copy, for the player who has an agent that reaches the files of their computer (Claude Code, Codex…): it unzips the pack and puts the six filters in the folder of the game, and the player only picks one in the options (chosen by the owner on 2026-12-24, step 10f-2).

- **On a computer alone** (from 1000 px), whatever the system, on a card under the systems, « Have an AI agent on your computer? Let it do it »: its first lines, one click anywhere on them to copy it whole, and « Read it all » to unfold the rest in place, since the player should be able to read what they give to an agent. Its look: [docs/branding.md](docs/branding.md). A browser that refuses its clipboard gets the prompt selected, to copy by hand, and the button says so for a few seconds: “Selected: press Ctrl+C”, ⌘C on a Mac (decided by the owner on 2026-12-24); the path of a folder does the same. Nothing of it is shown while the script doesn’t run: it couldn’t be copied, nor the filters downloaded.
- **Its words** (`src/content/en/home.json`, approved by the owner on the mock-up) let the agent write the six files of Filtersmith alone, over those of the same names, and change or delete nothing else. The folder is told by `poe2_production_Config.ini`, as for the button. An agent that doesn’t find the archive or the folder, or that finds several folders (two Steam libraries, OneDrive), asks the player, and always asks on a Mac, where Grinding Gear Games writes the folder nowhere. On a Mac, Safari may have unzipped the archive already: the agent then asks too, accepted by the owner on 2026-12-24.
- **It is about the pack**: the card says to download first, and goes after the download of one filter alone, until the pack is downloaded, or the agent could install an old archive left in the downloads (decided by the owner on 2026-12-24).
- Nothing runs on the site: no agent, no request. The copy isn’t counted by the visit counter.

## URLs and redirects

No former site: no former URL to keep.

| URL | Page or redirect |
|---|---|
| `/` | Home page: questionnaire, preview, download, install instructions |
| `/legal-notice/` | Legal notice |
| `/fr/` | Home page in French |
| `/fr/mentions-legales/` | Legal notice in French |
| `/legal` | Redirect to `/legal-notice/` (from the template) |

**Languages** (decided by the owner on 2026-12-18): English at the root, French under `/fr/` in cycle 2, with translated paths (`/fr/` for the home page, `/fr/mentions-legales/`); each page links to its translation, and tells the search engines about it (`hreflang`). No redirect by the language of the browser: the visitor chooses. The reasons are in [docs/technical-choices.md](docs/technical-choices.md#languages).

The site lives at **`https://filtersmith.sylent.tools`** (decided by the owner on 2026-12-18): a custom subdomain of GitHub Pages, set at the launch (a DNS `CNAME` record to `sylent-dev.github.io`, set by the owner; the domain in **Settings › Pages**, HTTPS enforced). Until then, the preview is `https://sylent-dev.github.io/filtersmith/`.

## Content

- The interface is **in English first**, in **British spelling** (colour, armour, personalised), the spelling of the game and of its item names, to reach the most players, then **translated into French in cycle 2** (decided by the owner on 2026-12-18), where the player is addressed with « tu »; the item names stay in English in the filter, in both languages. **On the French page, the items have their French name** (decided by the owner on 2026-12-27; built at step 14c-2), in the preview, in the list of the items and in what is said of them, since the player reads them so on the ground; 8 bases are written the same in English and in French (`Claymore`). The texts live in `src/content/<language>/` and `src/i18n/<language>.json`.
- The texts of the questions, of the preview and of the install instructions were written on the wireframes (step 5), and are refined in the mock-up; the tone is **short and direct**, to get to the point as fast as possible and keep the experience easy, in the vocabulary of the players (loot filter, drop, waystone, SSF…).

## Brand assets

- Name: **Filtersmith** (one word).
- Colours: the rows of [The themes](#the-themes) give the palettes of the filter; the site has the look of the owner’s other site, exile-market.sylent.tools, with a cream accent ([docs/branding.md](docs/branding.md)).
- Logo: « The ring », an F in two rings of a triangle, the mark of Pathweaver with its P turned into an F; font: Manrope (SIL Open Font License), the labels of the preview in Alegreya SC (the same licence). The icon « The small ring » and the preview card « The loot »: `docs/mockups/brand.html` (decided by the owner on 2026-12-23, the logo and the icon on 2026-12-30).

## Contact details and legal information

Decided by the owner on 2026-12-18 (open question 14): « as on exile-market.sylent.tools », the owner's other site ([docs/external-services.md](docs/external-services.md#legal-notice)), with the same donation link.

- **Publisher** (decided by the owner on 2026-12-24): the notice of exile-market.sylent.tools, word for word: « Sylent, a natural person », who publishes on a non-professional basis (LCEN, article 1-1, II), without an address, a SIRET or a director of publication, the host holding the identity. It replaces the professional notice of 2026-12-23; its condition is in [docs/external-services.md](docs/external-services.md#legal-notice). Never the owner's civil name, email address, phone number or home address. The footer leads to [sylent.art](https://sylent.art), the owner's main site. **Contact**: the issues of the repository on GitHub, where the players also report a filter broken by a patch.
- **Donations** (decided by the owner on 2026-12-18): a link to the same Ko-fi page as exile-market, [ko-fi.com/sylentdev](https://ko-fi.com/sylentdev), a plain link without a Ko-fi script, image or widget, so that the site loads nothing from Ko-fi before the click. The donations are free gifts: nothing is paid, nothing is unlocked, no image or logo of Grinding Gear Games stands near the link, and no text says or implies that Grinding Gear Games or NeverSink approves or supports them. Its place is the thin line above the header (mock-up, 2026-12-23). **NeverSink is supported too** (decided by the owner on 2026-12-18, open question 19): a link of the footer, « Support NeverSink », invites the players to support NeverSink as well, whose filter Filtersmith rests on; it goes to [NeverSink's Patreon](https://www.patreon.com/Neversink), the support link of the filter's README; shown with the Ko-fi link, never alone before it. The link was tied to the professional notice (owner, 2026-12-18); it stays with the non-professional one, as on exile-market (owner, 2026-12-24).
- **Host**: GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, United States, +1 877 448 4820.
- **Credits**: NeverSink's filter for PoE2, its copyright and MIT license, linked; the RePoE fork, for the French names of the items; the fonts of the site and their licenses (chosen in the mock-up).
- **Disclaimer**, in the footer of every page and in the header of every generated `.filter`: « Filtersmith isn’t affiliated with or endorsed by Grinding Gear Games or NeverSink in any way. Path of Exile is a trademark of Grinding Gear Games. » In the file, the apostrophe is a straight one: its header is plain ASCII ([Generation pipeline](#generation-pipeline)).
- No account and no form. The answers of the questionnaire stay in the browser (`localStorage`), never sent, as does the folder of the game for a player who lets the site write in it.
- **Visit counter** (decided by the owner on 2026-12-18, open question 15): **GoatCounter**, a counter without cookies, which keeps only anonymous statistics (the pages seen, the referrer, the browser, the system, the country, the language, the width of the screen; no IP address and no identifier) and one event, `filter-downloaded`, counted at each download, of the pack or of one filter alone, and each time the filters are installed by the button. It measures the success criteria. Audience measurement of this kind is exempt from a consent banner in France under the conditions of the CNIL (anonymous statistics for the publisher only, no tracking across sites): no banner, but the legal notice says what is measured, by whom, and links to GoatCounter's privacy page. Its terms, limits and risks are in [docs/external-services.md](docs/external-services.md#goatcounter-visit-counter). If the counter is blocked or down, the site works the same.
- **The logs of the host**: GitHub Pages logs the IP address of each visitor for security purposes; the legal notice says it, with a link to GitHub's privacy statement.
- NeverSink's license and credit, and the trademark notice of Grinding Gear Games, are shown on the site.

## Constraints

- The site is static, hosted on GitHub Pages: no server, no server-side redirects. **Everything runs in the browser**, with no AI on the site.
- Every page has a title, a meta description, its language (`lang="en-GB"`, `lang="fr"` for the French pages), and is usable at phone width.
- Accessibility: semantic HTML, contrast WCAG AA, keyboard access, reduced motion respected. The colours of the theme are those of the game, shown on the preview as they will look in the game: the WCAG AA contrast applies to the interface of the site, not to the example drops.
- The repository is **public** (decided by the owner on 2026-12-18).
- **Budget of the page** (decided by the owner on 2026-12-18, open question 10): under 300 KB transferred on the first load (HTML, styles, scripts, fonts, images; the visit counter included); the base files of the pack (six of the seven at most, about 290 KB each and 30 KB compressed) loaded only when the player downloads, never with the page; Lighthouse 90 or more on a phone in its four categories (performance, accessibility, best practices, SEO), checked at the launch. A heavy effect of the mock-up (a 3D scene) is loaded apart, after the page, or set aside. **An image is loaded when the page comes within 300 px of it**, never all at once: `loading="lazy"` alone took the whole page on the first load (491 KB of images). Measured on the built site on 2026-12-28, without the visit counter, the code compressed, in English (2 KB more in French): 176 KB on a phone, of 360 × 740 or 412 × 915, 254 KB on a laptop of 1366 × 768 and at 1440 × 900, 298 KB at 1920 × 1080, 390 KB at 2560 × 1440, which shows almost every tile at once. The owner accepts that a large screen goes over (2026-12-24), rather than harm the images, already WebP at the size they are shown. **On a phone, the limit is 200 KB** (decided by the owner on 2027-01-01): under 300, the page could have grown by more than 100 KB there without a word. `npm run check` holds both limits, on every page, the visit counter included; a KB is 1,024 bytes.
- **Browsers supported** (decided by the owner on 2026-12-18, open question 11): the last two versions of Chrome, Edge, Firefox and Safari on a computer, where the filter is generated and installed; Safari on iOS and Chrome on Android on a phone ([Main action](#main-action), the phone visitor).

## Open questions

What the brief left open, to settle with the owner in the step that needs it (roadmap.md):

1. **Success criteria**: settled on 2026-12-18 ([Success criteria](#success-criteria)).
2. **The font size scale**: settled on 2026-12-19 ([What the theme writes](#what-the-theme-writes)).
3. **`PlayEffect` and `MinimapIcon`**: settled on 2026-12-19 ([What the theme writes](#what-the-theme-writes)).
4. **The categories outside the theme table**: settled on 2026-12-19 ([From NeverSink's styles to the rows](#from-neversinks-styles-to-the-rows)).
5. **The suggested severity**: settled on 2026-12-20 ([The pack of filters](#the-pack-of-filters)).
6. **The level and the class**: settled on 2026-12-20 ([The questionnaire](#the-questionnaire)).
7. **Trade or SSF**: settled on 2026-12-20 ([Trade or SSF](#trade-or-ssf)).
8. **Scrolls of Wisdom « discreet »**: settled on 2026-12-20, then extended to the currency of quality on 2026-12-31 ([Scrolls and quality](#scrolls-and-quality)).
9. **What the profile rules hide**, and from which progression: settled on 2026-12-20 ([The rules of the build](#the-rules-of-the-build)).
10. **The budget of the page**: settled on 2026-12-18 ([Constraints](#constraints)).
11. **The browsers supported**: settled on 2026-12-18 ([Constraints](#constraints)).
12. **The language of the game client**: settled on 2026-12-18 ([Player install text](#player-install-text)).
13. **The phone visitor**: settled on 2026-12-18 ([Main action](#main-action)).
14. **The legal notice**: settled on 2026-12-18 ([Contact details and legal information](#contact-details-and-legal-information)).
15. **Analytics**: settled on 2026-12-18 ([Contact details and legal information](#contact-details-and-legal-information)).
16. **The answers between visits**: settled on 2026-12-18 ([Main action](#main-action)).
17. **The console**: out of the V1; when and how to support it (the filter sent to the player's pathofexile.com account through the OAuth of Grinding Gear Games), in the backlog.
18. **When the validation of the names fails**: settled on 2026-12-20: the name is left out and the page says so ([Generation pipeline](#generation-pipeline), step 6).
19. **Supporting NeverSink too**: settled on 2026-12-18 ([Contact details and legal information](#contact-details-and-legal-information)).
20. **The pack of filters**: settled on 2026-12-20 ([The pack of filters](#the-pack-of-filters)).
21. **An item pasted by the player**: settled on 2026-12-22 ([Your items](#your-items)).
