# Test items

Items copied in Path of Exile 2, read by the tests of the pasted items (`../pasted.test.ts`). Copied from the test items of the owner's [rust-exile-market](https://github.com/sylent-dev/rust-exile-market/tree/main/src/item/test-items), at its commit `e429717e` (2026-12-13), as they are, but the one of the owner’s of 2026-12-23.

| Files                                                            | Source                                                                                                                                                                                                               |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fr-*.txt`, except `fr-trade-*`, `fr-1-0-*` and the next one     | Copied in the French game client by the owner (Ctrl+C, advanced descriptions), October 2026.                                                                                                                         |
| `fr-rare-boots-unidentified-quality.txt`                         | Copied in the French game client by the owner on 2026-12-23, for step 6e: an unidentified rare with some quality.                                                                                                    |
| `fr-1-0-*.txt`, `en-owner-1-0-*.txt`                             | Copied the same way by the owner in the league of Path of Exile 2 1.0 (Conquerors of Wraeclast), in French then in English, on 2026-12-13.                                                                           |
| `en-owner-*.txt`, except `en-owner-trade-*` and `en-owner-1-0-*` | Copied in the English game client by the owner (Ctrl+Alt+C), October 2026.                                                                                                                                           |
| `fr-trade-*.txt`, `en-owner-trade-*.txt`                         | Copied by the owner from the trade of the game (another player's listing), in French and in English, October 2026.                                                                                                   |
| `en-*.txt`, except `en-owner-*` and `en-plain-*`                 | The test items of [Exiled Exchange 2](https://github.com/Kvan7/Exiled-Exchange-2) (`renderer/specs/Parser/items.ts`, MIT license, the licence in `../exiled-exchange-2/LICENSE`), copied in the English game client. |
| `en-plain-*.txt`                                                 | Written by hand: the format without the advanced descriptions, and cases not met yet (an unidentified jewel, a large stack).                                                                                         |

No copy holds yet a rune, an omen, a soul core, a fragment, a relic, a key or a quest item, nor gold or an unidentified jewel copied in the game, nor an unidentified unique with some quality or an unidentified rare with some in English, nor an item the character can’t use: the tests write these cases by hand, from the copies here, until the owner copies them in the game.

The texts of the items belong to Grinding Gear Games.
