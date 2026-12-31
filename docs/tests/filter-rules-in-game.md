# The rules of a profile, in Path of Exile 2 on PC: the tests (step 6c-3, first run at 6c-4; test 12 since step 6d-3b, test 13 since step 10b, test 14 since step 18d)

Since the first test in the game, the filter holds the rules of the player's answers: the gear the build doesn't use hidden, the bases worth crafting on hidden for a player who doesn't craft, more shown in SSF, the scrolls and the currency of quality as the player chose. The unit tests prove what each item meets in the file; only the game says whether it reads the lines Filtersmith writes that NeverSink's files never hold (`AlwaysShow False`, `Sockets 0`; one file that holds them has loaded, on 2026-12-24), whether it loads the largest file, and how the labels look. Two profiles, one after the other: their files have the same names in the folder of the game. Run the tests in a row. A ✅ is enough when it works; detail only what goes wrong.

About an hour. Tests 1 and 6 start by loading the files; test 4 needs an area of the campaign from act 2; every other test needs a map (an area of level 65 or more). Skip what your character can't reach yet, and say which.

## Before

1. Read [the guide of the first test](filter-in-game.md), sections Before and test 1: the folder of the game, how the 24 files are copied there and picked in the list, the highlight key (Alt unless you changed it) and the screenshot key (F8 unless you changed it). 📷 marks a screenshot.
2. In the folder of the project, on the branch of the step: `npm ci` if the dependencies changed.
3. The names of the items below are those of an English client. In a client in another language, use the same item under its own name.
4. In the stash, for **profile A** (one of each is enough; what you don't have is skipped, say which):
   - an Orb of Alchemy, a Scroll of Wisdom, a Blacksmith's Whetstone and an Armourer's Scrap;
   - a normal one-hand mace with no socket and no quality, and a second one with a socket or some quality (an Artificer's Orb adds a socket, a Blacksmith's Whetstone some quality);
   - a normal bow of item level 81 or less (from 82, some bows are bases worth crafting on, which profile A hides);
   - a normal or magic bow or quiver of item level 82 or more, not corrupted, of one of these bases: Guardian Bow, Penetrating Quiver, Primed Quiver, Visceral Quiver, Volant Quiver (the item level shows on the item when you hold Alt over it); and, if you can, a second one of these with some quality.
5. For **profile B**: a currency shard (Transmutation Shard, Regal Shard, Alchemy Shard or Artificer's Shard), a Scroll of Wisdom, and a rare of item level 75 or more of one of these bases, which NeverSink ranks low: Blunt Quiver, Cavalry Bow, Closed Helm, Corsair Cap, Covered Sabatons, Buckled Wraps.
6. When the tests are done, remove the files of the test alone: `rm "<the folder of the game>"/filtersmith-{dark-fantasy,ink-and-vellum,grimoire}-[0-7]-*.filter`, never every `filtersmith-*`, which would take your own filters too, and pick your own filter again in the game.

## Profile A: a bow build in trade, which doesn't craft

Generate its 24 files, then copy them to the folder of the game (as in the first guide):

```
npm run generate:filters -- '{"weapons":["bow","quiver"],"defences":["evasion"],"craft":false,"currencies":{"armourers-scrap":"imposing"}}'
```

It ends with `crafting: no`, `scrolls and quality: armourers-scrap imposing` and `no name left out of a rule`.

1. **The 24 files load**: reload the list of the filters in the game, then pick each of the 24 files, one after the other, down to the last (`filtersmith-ink-and-vellum-7-pinnacle-strict`).
   ✅ None shows an error, in the chat or in a window, and each stays picked. For an error: the name of the file and the whole message (it names the line). An error that names `AlwaysShow` or `Sockets` is the one this test looks for: the game doesn't read a line Filtersmith writes.

2. **The gear the build doesn't use**: pick `filtersmith-dark-fantasy-0-soft`. In a map, drop the two maces and the normal bow next to each other. 📷 Then hold the highlight key. 📷
   ✅ The bow has its label. The mace with no socket and no quality has none: NeverSink's Soft shows every piece of gear, so it is Filtersmith that hides it. The mace with a socket or some quality has its label. With the key held, the hidden mace shows its name: say how it looks.

3. **The bases worth crafting on**: still with `filtersmith-dark-fantasy-0-soft`, in the map, drop the bow or quiver of item level 82 or more, and the one with some quality.
   ✅ The first one has no label: « No » to the craft hides it. The one with some quality has its label. With the key held, the hidden one shows its name.

4. **In the campaign**, if your character can go back to an area of act 2 or later, outside a town (an area of level 17 or more): with `filtersmith-dark-fantasy-1-regular`, drop the two maces and the bow there.
   ✅ The same as test 2: the mace with no socket and no quality has no label, the two others have theirs.

5. **Discreet, shown, imposing**: with `filtersmith-grimoire-4-very-strict`, in the map, drop the Orb of Alchemy, the Scroll of Wisdom, the Blacksmith's Whetstone and the Armourer's Scrap next to each other. 📷 Then pick `filtersmith-grimoire-1-regular`. 📷
   ✅ In the first file, the scroll and the whetstone have a small label (size 26) with no border: say whether it reads at a glance, and whether it is too small, right, or too large. In the second, theirs is larger (size 32), with a border. In both, the scrap has the label of the orb (size 40), and drops with a sound, a white beam that goes out and a yellow circle on the minimap.

## Profile B: every weapon and every family, in SSF, the scrolls hidden

Generate its 24 files, then copy them to the folder of the game: they replace those of profile A.

```
npm run generate:filters -- '{"weapons":["crossbow","bow","spear","quarterstaff","one-hand-mace","two-hand-mace","one-hand-sword","two-hand-sword","dagger","sceptre","wand","staff","talisman","trap","shield","buckler","quiver","focus"],"defences":["armour","evasion","energy-shield","armour-evasion","armour-energy-shield","evasion-energy-shield"],"economy":"ssf","currencies":{"scroll-of-wisdom":"hidden"}}'
```

It ends with `trade or SSF: ssf`, `crafting: yes (always in SSF)`, `scrolls and quality: scroll-of-wisdom hidden` and `no name left out of a rule`.

6. **The largest files load**: reload the list, then pick each of the 24 files, down to the last. Then pick `filtersmith-ink-and-vellum-3-strict`, the largest file of a profile (about 570 KB), and play a map with it.
   ✅ None shows an error, and the game doesn't stall when a map opens or when a pack dies, more than with NeverSink's filter.

7. **The shards in SSF**: pick `filtersmith-dark-fantasy-2-semi-strict`. In a map, drop the currency shard.
   ✅ It has its label: NeverSink's Semi-Strict hides the shards, SSF shows them, as Regular draws them.

8. **A rare of the build, small**: still with `filtersmith-dark-fantasy-2-semi-strict`, in the map, drop the rare of one of the bases of Before. 📷 Then play the map to its end; where a pack died, hold the highlight key.
   ✅ The rare has its label: NeverSink's Semi-Strict hides the lowest tiers of rares, and SSF shows them again at the size of the common drops (30), with no sound and no beam; a rare of a tier he still shows keeps his larger label. A rare weapon or armour that shows only with the key held is one to report, with its item level and its base (the rings, amulets, belts and jewels aren't the build's).

9. **The rare of the build on a light ground**: pick `filtersmith-grimoire-1-regular`. Drop the same rare on a light ground (sand, snow, a lit floor) 📷, then on a dark one 📷.
   ✅ Its label, light in grimoire, is a little see-through (NeverSink makes his lower tiers of rares so, and Filtersmith keeps it): the ground shows a little through it, and its dark text stays readable on both grounds. An opaque label is no error: the rare is of a higher unidentified tier, which the game doesn't show; try another one.

10. **A hidden scroll**: pick `filtersmith-dark-fantasy-1-regular`, drop the Scroll of Wisdom in the map, then hold the highlight key. 📷
    ✅ Without the key, the scroll has no label: profile B hides the scrolls everywhere. With the key, say how it looks.

11. **Your own scenarios**: whatever else you want to try (a strict file while you play, a boss, a theme kept for a whole map, the files of profile A or B with another theme).

## A base the game doesn't know

Since step 6d-3b, the filter names the bases of the items the player pasted, which the table of the bases checks; what the game does of a file that names a base it doesn't know (a base a patch took away, before the next update of Filtersmith) is what this test measures ([specs.md, Your items](../../specs.md#your-items)). It doesn't need a profile, and takes five minutes.

12. **A base the game doesn't know**, in two files, one after the other (a file the game refuses would hide what the other measures):
    - copy [`unknown-base.filter`](unknown-base.filter) of this folder to the folder of the game as `filtersmith-unknown-base.filter`, reload the list of the filters and pick it. Its first block names a base that doesn't exist, `Filtersmith Unknown Base`, with the Scroll of Wisdom; its second draws everything else in magenta. If the file loads, drop the Scroll of Wisdom in any area. 📷
    - then copy [`unknown-base-alone.filter`](unknown-base-alone.filter) as `filtersmith-unknown-base-alone.filter`, reload the list and pick it: its first block names the unknown base alone, the case Filtersmith would write for an item of one base. If it loads, drop the scroll again. 📷

    ✅ For each file, say which the game does: it refuses the file (the whole message, which names the line); it loads it and the scroll has a large orange label with an orange beam and an orange crescent on the minimap (the game leaves the unknown name out and keeps the block: the first file only); it loads it and the scroll is magenta (the game leaves the whole block out); or something else: note it as it is (a warning in the chat, a message when the list is reloaded). Then remove the two files and pick your own filter again.

## The size of a label without one

NeverSink writes no size on his ordinary gear, and the reference of the game doesn't say which one it then takes: the preview of the site draws it at 30, as a guess. Five minutes, with a normal bow, a normal mace and a Scroll of Wisdom.

13. **The default size**: copy [`label-size.filter`](label-size.filter) to the folder of the game as `filtersmith-label-size.filter`, reload the list of the filters and pick it. In any area, drop the bow, the mace and the scroll next to each other. 📷
    ✅ Compare the height of the letters, never the width: the mace is at 30, the scroll at 32, and the bow has no size. Say which of the two the bow is like, or whether it is smaller or larger than both. Then remove the file and pick your own filter again.

## An identified ring in Pinnacle Strict

Pinnacle Strict hides the jewellery under tier 3, and the reference of the game doesn't say which tier an identified item has, if any ([specs.md, Pinnacle Strict](../../specs.md#pinnacle-strict)). Five minutes in a map, with the files of either profile and, from the stash, a rare ring, identified, not corrupted, of item level 65 or more, of one of these bases: Amethyst Ring, Breach Ring, Prismatic Ring.

14. **The identified ring**: in a map, pick `filtersmith-dark-fantasy-6-uber-plus-strict` and drop the ring. 📷 Then pick `filtersmith-dark-fantasy-7-pinnacle-strict`. 📷
    ✅ With the first file, the ring has its label, and a diamond on the minimap: say its colour. White, and the label stays with the second file: the game reads no tier on an identified item. White, and with the second file the ring shows only with the highlight key held: the game reads a tier of 0 or 1 on it, and the level hides the ring. Yellow or blue: the game reads a tier on an identified ring as on an unidentified one, 2 (yellow) or 3 and more (blue); the second file then only confirms it, the ring hidden after yellow and shown after blue.

## Results

| Test | Result | Remark |
|---|---|---|
| 1. The 24 files load (A) | | |
| 2. The gear the build doesn't use | | |
| 3. The bases worth crafting on | | |
| 4. In the campaign | | |
| 5. Discreet, shown, imposing | | |
| 6. The largest files load (B) | | |
| 7. The shards in SSF | | |
| 8. A rare of the build, small | | |
| 9. The rare of the build on a light ground | | |
| 10. A hidden scroll | | |
| 11. Your own scenarios | | |
| 12. A base the game doesn't know | | |
| 13. The size of a label without one | | |
| 14. The identified ring | | |
