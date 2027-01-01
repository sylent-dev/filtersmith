# The generated filter, in Path of Exile 2 on PC: the tests (step 4d)

The generator writes NeverSink's filter with the look of a Filtersmith theme: 3 themes at 8 loot levels, 24 files. The unit tests prove that each file is NeverSink's but for the style lines and six blocks of Filtersmith's, the Scroll of Wisdom and the five currencies of quality at the level suggested for each loot level (the suggested answer), four more that hide in the three files of Pinnacle Strict, and one that shows the small stacks of Verisium in the six files of Uber Plus Strict and Pinnacle Strict; only the game says whether it loads, and only the eye says whether a theme reads well on the ground. Test 9 checks the pack the site gives, its archive and its six names. Run the tests in a row. A ✅ is enough when it works; detail only what goes wrong.

About 40 minutes, one map included. It needs a character that runs maps (an area of level 65 or more).

## Before

1. In the folder of the project, on the branch of the step: `npm ci` if the dependencies changed, then `npm run generate:filters`. It ends with `24 filters written to <the project>/outputs/filters/`.
2. Copy the 24 files to the folder of the game, next to its `poe2_production_Config.ini`:
   - on Windows: `%userprofile%\Documents\My Games\Path of Exile 2`;
   - on Linux with Steam (Proton): `<Steam library>/steamapps/compatdata/2694490/pfx/drive_c/users/steamuser/Documents/My Games/Path of Exile 2`, where `2694490` is the number of the game in Steam: `cp outputs/filters/filtersmith-*.filter "<that folder>/"`.
3. Open the page of the themes, the reference of the look of each row: `python3 docs/mockups/serve.py 8747`, then `http://127.0.0.1:8747/docs/mockups/theme.html`.
4. In the game, put this kit in the inventory of the character, from the stash. Cheap items are enough, one of each is enough, and what you don't have is skipped (say which):
   - currency: a Regal Orb, a Scroll of Wisdom, a Chaos Orb or an Exalted Orb, and a Divine Orb if you accept to drop one (it lies in your own instance, but an instance that closes loses what is on the ground);
   - an Orb of Chance or a Greater Chaos Orb, of NeverSink's A tier: the row « Major currency », to compare with the Divine Orb, of his S tier;
   - a unique, a rare weapon or armour, a rare ring or amulet;
   - an uncut gem, a waystone, a splinter or a fragment, a jewel, a charm.
5. The screenshots are taken with the key of the game (F8 unless you changed it) and land in the `Screenshots` folder of the folder of the game. One is asked where a 📷 is: they are how the colours are compared with the themes afterwards.
6. When the tests are done, remove the files of the test alone: `rm "<the folder of the game>"/filtersmith-{dark-fantasy,ink-and-vellum,grimoire}-[0-7]-*.filter`, never every `filtersmith-*`, which would take your own filters too, and pick your own filter again in the game.

## The tests

1. **The install text**: follow the text the site will show. In **Options > Game > Item Filter**, press the **folder** button, then the **reload** button, then open the list of the filters.
   ✅ The folder button opens the folder of step 2 of Before; after the reload, the list holds the 24 files named `filtersmith-<theme>-<rank>-<level>`, sorted by theme, then from `0-soft` to `7-pinnacle-strict`. In a client that isn't in English, note the name of each of the three menus and of the two buttons.

2. **The 24 files load**: pick each of the 24 files in the list, one after the other, down to the last (`filtersmith-ink-and-vellum-7-pinnacle-strict`).
   ✅ None shows an error, in the chat or in a window, and each stays picked in the list. For an error: the name of the file and the whole message (it names the line).

3. **The rows, one theme after the other**: pick `filtersmith-dark-fantasy-1-regular`, open a map, and drop the kit on the ground next to the entrance. 📷 Then, without moving, pick `filtersmith-ink-and-vellum-1-regular` 📷, then `filtersmith-grimoire-1-regular` 📷.
   ✅ In each theme, every label is readable at a glance, text on its background, and looks like its row on the page of the themes. The sizes follow the value: the Divine Orb the largest, the Chaos Orb or the Exalted Orb below it, the Regal Orb below again, the Scroll of Wisdom the smallest of the four. The scroll is at Filtersmith's level « shown », suggested in Regular: the common currency of the theme (size 32), with its border. No label is too large for the screen nor too small to read. The Divine Orb is on white in each theme; the Orb of Chance, at the same size, is on a strong ground with a light text (blood red in dark fantasy, saddle brown in ink and vellum, deep red in grimoire): say whether one can be taken for the other at a glance.

4. **The beams**: with `filtersmith-dark-fantasy-1-regular`, pick up the Divine Orb, the Orb of Chance and the Chaos Orb (or the Exalted Orb), drop them again, and watch for ten seconds.
   ✅ The label of the Divine Orb is white, and its beam is white and stays: say whether that beam still shows on a light ground (snow, sand). The beam of the Orb of Chance is red and stays. The beam of the last one (yellow for a Chaos Orb, white for an Exalted Orb) flashes when the item lands, then goes out. If a unique or a lineage gem with a brown beam drops, its beam goes out too: `PlayEffect Brown Temp` is a line NeverSink never writes, which every file holds.

5. **A map with grimoire**: pick up the kit, keep `filtersmith-grimoire-1-regular`, and play the map to its end. When a pack leaves many drops on the ground 📷; there, pick the two other themes in turn 📷 📷, then grimoire again.
   ✅ The small piles of gold, whose label is see-through, stay readable on the ground of the map. The common drops (low currency, gear) stay quiet, and what has value catches the eye before them. Nothing is dark on dark nor light on light. Say whether the white label of the S tier is told at a glance from the light labels of grimoire (a gem, a flask or a charm, a rare of the build, a base to craft, gold).

6. **A white or blue item of level 82**: only if the map drops items of level 82, or if the stash holds a normal or magic item of item level 82 or more that Regular shows (not corrupted). With `filtersmith-grimoire-1-regular`, look at it on the ground of a map.
   ✅ Its name is in the game's white (normal) or blue (magic) on a dark background with a thin dark border, as readable as the other gear. Never a dark text on that dark background, nor a white text on a light one.

7. **The hidden items and the highlight key**: in the map, pick `filtersmith-dark-fantasy-6-uber-plus-strict` and drop the Regal Orb and the Scroll of Wisdom. Then hold the highlight key (Alt unless you changed it). 📷 with the key held. Hold it again where a pack died, with `filtersmith-dark-fantasy-1-regular`. 📷
   ✅ Without the key, the orb has no label, and the scroll has a small one (size 26), with no border: NeverSink hides the scrolls at this level, and Filtersmith suggests them « discreet » there. Say whether it still reads. With the key, say what the game draws of the orb: nothing; NeverSink's own colours (black on orange); or something else. With Regular, the white and blue gear that the filter hides shows with the key as tiny names with no background: say whether they can be told from the drops the filter shows.

8. **The language of the client**: no action.
   ✅ Say the language of your client. If it isn't English, tests 3 to 5 passed there: the items got the rows above, though the game shows them under other names.

9. **The pack**: if your folder of the game already holds a pack of Filtersmith, first copy its six files elsewhere, to put them back at the end: this test replaces them. On the site, choose « Tier 6–10 », leave the other answers as they are, and press « Download the filters ». Follow the install guide of the page to its end, then open the list of the filters in the game.
   ✅ The archive opens with the tool of your system, without a message, and holds six files. Before a release, open it on Windows too, with a right-click then Extract All: most players do. The list of the game shows the six names whole, or say where they are cut, in the order of their numbers, from `filtersmith-1-acts-1-to-3` to `filtersmith-6-maps-tier-15-up`; each loads without an error when it is picked. Then press « Download again » and follow the guide once more: the system asks to replace the files, and the list still shows six files of the pack.

10. **Your own scenarios**: whatever else you want to try (a softer or a stricter file while you play, another kind of map, a boss, a theme kept for a whole session).

## Results

| Test | Result | Remark |
|---|---|---|
| 1. The install text | | |
| 2. The 24 files load | | |
| 3. The rows, one theme after the other | | |
| 4. The beams | | |
| 5. A map with grimoire | | |
| 6. A white or blue item of level 82 | | |
| 7. The hidden items and the highlight key | | |
| 8. The language of the client | | |
| 9. The pack | | |
| 10. Your own scenarios | | |
