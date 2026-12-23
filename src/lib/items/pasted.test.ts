// The items the player pastes: the text of real copies read into English bases and a rarity, every
// refusal with its reason, and the list as the profile keeps it.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import data from "./exiled-exchange-2/bases.json";
import { readBaseTable } from "./bases";
import {
  addItem,
  ITEM_RARITIES,
  MAX_ITEMS,
  readItem,
  readItems,
  removeItem,
  sameItem,
  type ItemReading,
  type PastedItem,
} from "./pasted";
import type { BaseTableData } from "./table";

const table = readBaseTable(data as unknown as BaseTableData);

const COPIES = new URL("./test-items/", import.meta.url);
const copy = (file: string) => readFileSync(new URL(file, COPIES), "utf8");

/** A reading as one line: the rarity and the bases, or the refusal. */
const said = (reading: ItemReading) =>
  "item" in reading
    ? `${reading.item.rarity}: ${reading.item.bases.join(" / ")}`
    : `refused: ${reading.refusal}`;

const read = (text: string) => said(readItem(table, text));

/**
 * What each copy of the folder reads as (test-items/README.md): 77 copied in the game, and the 5
 * `en-plain-*` written by hand; every file of the folder is here, so that a copy added is read too.
 */
const EXPECTED: Readonly<Record<string, string>> = {
  "en-currency-uncut-gem.txt": "refused: levelled",
  "en-magic-mace.txt": "normal-magic: Temple Maul",
  "en-normal-helmet.txt": "normal-magic: Divine Crown",
  "en-owner-1-0-magic-charm.txt": "normal-magic: Stone Charm",
  "en-owner-1-0-rare-bow-fractured.txt": "rare: Cultist Bow",
  "en-owner-1-0-unique-quarterstaff.txt": "unique: Gothic Quarterstaff",
  "en-owner-currency-uncut-gem.txt": "refused: levelled",
  "en-owner-magic-tablet.txt": "refused: levelled",
  "en-owner-normal-quarterstaff-exceptional.txt":
    "normal-magic: Skullcrusher Quarterstaff",
  "en-owner-normal-quarterstaff-rune.txt":
    "normal-magic: Skullcrusher Quarterstaff",
  "en-owner-normal-ring-implicit.txt": "normal-magic: Unset Ring",
  "en-owner-rare-amulet-catalyst.txt": "rare: Gloam Amulet",
  "en-owner-rare-focus-kurgal.txt": "rare: Sacred Focus",
  "en-owner-rare-focus-unrevealed.txt": "rare: Plumed Focus",
  "en-owner-rare-helmet-amanamu.txt": "rare: Divine Crown",
  "en-owner-rare-helmet-runeforged.txt": "rare: Runeforged Divine Crown",
  "en-owner-rare-helmet-ulaman.txt": "rare: Trapper Hood",
  "en-owner-rare-jewel-time-lost.txt": "rare: Time-Lost Sapphire",
  "en-owner-rare-ring-breach.txt": "rare: Breach Ring",
  "en-owner-rare-ring-catalyst.txt": "rare: Prismatic Ring",
  "en-owner-rare-sceptre-sanctified.txt": "rare: Rattling Sceptre",
  "en-owner-rare-two-hand-mace-fractured.txt": "rare: Leaden Greathammer",
  "en-owner-rare-waystone.txt": "refused: levelled",
  "en-owner-skill-gem.txt": "refused: gem",
  "en-owner-trade-rare-bow-mirrored.txt": "rare: Warmonger Bow",
  "en-owner-trade-rare-helmet-fractured.txt": "rare: Ancestral Tiara",
  "en-owner-trade-unique-belt-mutated.txt": "unique: Long Belt",
  "en-owner-unique-charm.txt": "unique: Thawing Charm",
  "en-owner-unique-mace-fixed-values.txt": "unique: Cultist Greathammer",
  "en-plain-currency-large-stack.txt": "currency: Gold",
  "en-plain-magic-jewel-unidentified.txt": "normal-magic: Emerald",
  "en-plain-rare-ring-unidentified.txt": "rare: Ruby Ring",
  "en-plain-rare-ring.txt": "rare: Prismatic Ring",
  "en-plain-unique-jewel.txt": "unique: Emerald",
  "en-rare-bow-fractured.txt": "rare: Obliterator Bow",
  "en-rare-crossbow-all-modifiers.txt": "rare: Gemini Crossbow",
  "en-rare-wand-unidentified.txt": "rare: Volatile Wand",
  "en-unique-focus.txt": "unique: Crystal Focus",
  "fr-1-0-magic-trap.txt": "normal-magic: Lead Trap",
  "fr-1-0-magic-two-hand-sword.txt": "normal-magic: Claymore",
  "fr-1-0-rare-boots.txt": "rare: Studded Sandals",
  "fr-1-0-rare-crossbow.txt": "rare: Cumbrous Crossbow",
  "fr-1-0-rare-one-hand-mace.txt": "rare: Execratus Hammer",
  "fr-1-0-rare-quarterstaff.txt": "rare: Smooth Quarterstaff",
  "fr-1-0-rare-staff.txt": "rare: Rending Staff",
  "fr-1-0-unique-charm.txt": "unique: Staunching Charm",
  "fr-currency-stack.txt": "currency: Orb of Transmutation",
  "fr-currency-uncut-gem.txt": "refused: levelled",
  "fr-magic-mana-flask.txt": "normal-magic: Ultimate Mana Flask",
  "fr-magic-tablet.txt": "refused: levelled",
  "fr-normal-exceptional-shield.txt": "normal-magic: Mammoth Targe",
  "fr-normal-quarterstaff-exceptional.txt":
    "normal-magic: Skullcrusher Quarterstaff",
  "fr-normal-quarterstaff-rune.txt": "normal-magic: Skullcrusher Quarterstaff",
  "fr-rare-amulet-catalyst.txt": "rare: Gloam Amulet",
  "fr-rare-boots-unidentified-quality.txt": "rare: Weaver Leggings",
  "fr-rare-body-armour-two-hybrids.txt": "rare: Dastard Armour",
  "fr-rare-body-armour.txt": "rare: Flowing Raiment",
  "fr-rare-focus-kurgal.txt": "rare: Sacred Focus",
  "fr-rare-focus-unrevealed.txt": "rare: Plumed Focus",
  "fr-rare-gloves-alloy.txt": "rare: Adorned Wraps",
  "fr-rare-helmet-amanamu.txt": "rare: Divine Crown",
  "fr-rare-helmet-runeforged.txt": "rare: Runeforged Divine Crown",
  "fr-rare-helmet-ulaman.txt": "rare: Trapper Hood",
  "fr-rare-jewel-time-lost-large.txt": "rare: Time-Lost Sapphire",
  "fr-rare-jewel-time-lost.txt": "rare: Time-Lost Sapphire",
  "fr-rare-ring-breach.txt": "rare: Breach Ring",
  "fr-rare-ring-catalyst.txt": "rare: Prismatic Ring",
  "fr-rare-ring-implicit.txt": "rare: Unset Ring",
  "fr-rare-sceptre-sanctified.txt": "rare: Rattling Sceptre",
  "fr-rare-staff.txt": "rare: Roaring Staff",
  "fr-rare-two-hand-mace-fractured.txt": "rare: Leaden Greathammer",
  "fr-rare-waystone.txt": "refused: levelled",
  "fr-skill-gem.txt": "refused: gem",
  "fr-trade-rare-body-armour.txt": "rare: Dastard Armour",
  "fr-trade-rare-bow-mirrored.txt": "rare: Warmonger Bow",
  "fr-trade-rare-helmet-fractured.txt": "rare: Ancestral Tiara",
  "fr-trade-unique-belt-mutated.txt": "unique: Long Belt",
  "fr-unique-belt-vaal.txt": "unique: Mail Belt",
  "fr-unique-charm.txt": "unique: Thawing Charm",
  "fr-unique-crossbow.txt": "unique: Makeshift Crossbow",
  "fr-unique-mace-fixed-values.txt": "unique: Cultist Greathammer",
  "fr-unique-ring-mirrored.txt": "unique: Ring",
};

describe("the copies of the folder", () => {
  it("are each read as their base and rarity, or refused with their reason", () => {
    const files = readdirSync(COPIES).filter((file) => file.endsWith(".txt"));
    expect(files.sort()).toEqual(Object.keys(EXPECTED).sort());
    for (const file of files)
      expect(read(copy(file)), file).toBe(EXPECTED[file]);
  });

  it("hold every rarity of a client but quest items, in English and in French", () => {
    const lines = new Set(
      Object.keys(EXPECTED).map((file) => copy(file).split("\n")[1].trim()),
    );
    expect([...lines].sort()).toEqual([
      "Rareté: Gemme",
      "Rareté: Magique",
      "Rareté: Normal",
      "Rareté: Objet monétaire",
      "Rareté: Rare",
      "Rareté: Unique",
      "Rarity: Currency",
      "Rarity: Gem",
      "Rarity: Magic",
      "Rarity: Normal",
      "Rarity: Rare",
      "Rarity: Unique",
    ]);
  });
});

// The cases below are written by hand, from the real copies: what a copy may become on its way
// to the field, and what no copy holds yet (test-items/README.md).

const RARE = copy("en-owner-1-0-unique-quarterstaff.txt").replace(
  "Rarity: Unique",
  "Rarity: Rare",
);
const FRENCH_RARE = copy("fr-1-0-rare-crossbow.txt");

/** A name plate, then a section, as the game writes them. */
const plate = (...lines: string[]) =>
  `${lines.join("\n")}\n--------\nItem Level: 80\n`;

describe("the text of a copy", () => {
  it("reads whatever ends its lines and whatever a copy adds around them", () => {
    for (const text of [
      RARE.replace(/\n/g, "\r\n"),
      RARE.replace(/\n/g, "\r"),
      RARE.replace(/\n/g, "\u2028"),
      RARE.replace(/\n/g, "\u2029"),
      `\n\n  ${RARE}\n\n`,
      RARE.replace("Gothic Quarterstaff", "Gothic\u00a0 Quarterstaff  "),
      RARE.replace(
        "Gothic Quarterstaff",
        "<<set:MS>><<set:M>>Gothic Quarterstaff",
      ),
      RARE.replace("Gothic Quarterstaff", "Gothic\u200b Quarterstaff"),
      RARE.replace(
        "Gothic Quarterstaff",
        "<if:MS>{Gothic Quarterstaff}<else>{Bow}",
      ),
      RARE.replace(
        "Gothic Quarterstaff",
        "<if:MS>{Gothic Quarterstaff}<elif:FS>{Bow}<else>{Wand}",
      ),
      RARE.replace("Gothic Quarterstaff", "gothic quarterstaff"),
    ])
      expect(read(text), JSON.stringify(text)).toBe(
        "rare: Gothic Quarterstaff",
      );
    expect(read(FRENCH_RARE.replace("Classe d'objet", "Classe d’objet"))).toBe(
      "rare: Cumbrous Crossbow",
    );
  });

  it("reads the name of an item the character can't use in the next section", () => {
    expect(
      read(
        "Item Class: Quarterstaves\nRarity: Rare\nYou cannot use this item. Its stats will be ignored\n--------\nThe Sentry\nGothic Quarterstaff\n--------\nItem Level: 80\n",
      ),
    ).toBe("rare: Gothic Quarterstaff");
    expect(
      read(
        "Classe d'objet: Arbalètes\nRareté: Rare\nVous ne pouvez pas utiliser cet objet ; ses stats sont ignorées.\n--------\nCœur venteux\nArbalète encombrante\n--------\nNiveau d'objet: 80\n",
      ),
    ).toBe("rare: Cumbrous Crossbow");
  });

  it("reads a gem the game copies without its item class", () => {
    expect(read(plate("Rarity: Gem", "Amanamu's Tithe"))).toBe(
      "gem: Amanamu's Tithe",
    );
    expect(read(plate("Rareté: Gemme", "Dîme d'Amanamu"))).toBe(
      "gem: Amanamu's Tithe",
    );
  });

  it("reads the stackables, the gems NeverSink names and the quest items by their whole name", () => {
    expect(
      read(plate("Item Class: Omen", "Rarity: Currency", "Omen of Chance")),
    ).toBe("currency: Omen of Chance");
    expect(
      read(
        plate(
          "Classe d'objet: Augment",
          "Rareté: Objet monétaire",
          "Rune de l'Adepte",
        ),
      ),
    ).toBe("currency: Adept Rune");
    expect(
      read(plate("Item Class: Skill Gems", "Rarity: Gem", "Amanamu's Tithe")),
    ).toBe("gem: Amanamu's Tithe");
    expect(
      read(plate("Item Class: Quest Items", "Rarity: Quest", "Cryptic Key")),
    ).toBe("quest: Cryptic Key");
    expect(
      read(
        plate(
          "Classe d'objet: Objets de quête",
          "Rareté: Quête",
          "Clé cryptique",
        ),
      ),
    ).toBe("quest: Cryptic Key");
    // A stackable writes its base alone: a name around it isn't one.
    expect(
      read(
        plate(
          "Item Class: Stackable Currency",
          "Rarity: Currency",
          "Sanguine Orb of Chance",
        ),
      ),
    ).toBe("refused: unknown");
  });

  it("gives both bases of a French name of two", () => {
    expect(
      read(
        plate(
          "Classe d'objet: Armures",
          "Rareté: Rare",
          "Tenue démoniaque",
          "Habits en mailles",
        ),
      ),
    ).toBe("rare: Chain Vestments / Mail Vestments");
    expect(
      read(
        plate(
          "Classe d'objet: Armures",
          "Rareté: Normal",
          "Habits en mailles supérieurs",
        ),
      ),
    ).toBe("normal-magic: Chain Vestments / Mail Vestments");
    expect(
      read(
        plate(
          "Classe d'objet: Casques",
          "Rareté: Normal",
          "Couronne divine supérieure",
        ),
      ),
    ).toBe("normal-magic: Divine Crown");
  });

  it("takes off every form of the French words of quality", () => {
    for (const [name, base] of [
      [
        "Bâton de combat d'écraseur de crânes supérieur",
        "Skullcrusher Quarterstaff",
      ],
      ["Couronne divine supérieure", "Divine Crown"],
      ["Habits en mailles supérieurs", "Chain Vestments / Mail Vestments"],
      ["Sandales cloutées supérieures", "Studded Sandals"],
      [
        "Exceptionnel Bâton de combat d'écraseur de crânes",
        "Skullcrusher Quarterstaff",
      ],
      ["Exceptionnelle Targe de mammouth", "Mammoth Targe"],
      ["Exceptionnels Habits en mailles", "Chain Vestments / Mail Vestments"],
      ["Exceptionnelles Sandales cloutées", "Studded Sandals"],
    ])
      expect(
        read(plate("Classe d'objet: Armures", "Rareté: Normal", name)),
        name,
      ).toBe(`normal-magic: ${base}`);
  });

  it("takes the word of quality off a rare or unique item while it is unidentified", () => {
    for (const [itemClass, rarity, name, expected] of [
      ["Rings", "Rare", "Superior Iron Ring", "rare: Iron Ring"],
      ["Rings", "Unique", "Superior Iron Ring", "unique: Iron Ring"],
      ["Shields", "Rare", "Exceptional Mammoth Targe", "rare: Mammoth Targe"],
    ])
      expect(
        read(plate(`Item Class: ${itemClass}`, `Rarity: ${rarity}`, name)),
        name,
      ).toBe(expected);
    expect(
      read(
        plate(
          "Classe d'objet: Casques",
          "Rareté: Unique",
          "Couronne divine supérieure",
        ),
      ),
    ).toBe("unique: Divine Crown");
  });

  it("reads a French magic item with its capitals first, as the check of the update does", () => {
    // A French prefix comes after the base with a capital; the adjective of a base has none. In
    // lower case, each of these names is another base whole (review of step 6d-3a).
    for (const [name, base] of [
      ["Cotte de mailles Funeste", "Chain Mail"],
      ["Cotte de mailles Ancestrale", "Chain Mail"],
      ["Bague Mnémonique", "Ring"],
      ["Épée courte Runique", "Shortsword"],
      ["Cotte de mailles funeste", "Death Mail"],
      ["Bague mnémonique", "Mnemonic Ring"],
    ])
      expect(
        read(plate("Classe d'objet: Bagues", "Rareté: Magique", name)),
        name,
      ).toBe(`normal-magic: ${base}`);
  });

  it("reads a magic item by the base inside its name, and a normal one by its word of quality", () => {
    expect(
      read(
        plate(
          "Item Class: Rings",
          "Rarity: Magic",
          "Sanguine Iron Ring of the Fox",
        ),
      ),
    ).toBe("normal-magic: Iron Ring");
    expect(
      read(plate("Item Class: Rings", "Rarity: Normal", "Superior Iron Ring")),
    ).toBe("normal-magic: Iron Ring");
    expect(read(plate("Item Class: Rings", "Rarity: Magic", "Iron Ring"))).toBe(
      "normal-magic: Iron Ring",
    );
  });
});

describe("a text refused", () => {
  it("isn't the text of an item when it has no name plate of the game", () => {
    for (const text of [
      "",
      "   \n\n",
      "Gothic Quarterstaff",
      "Item Class: Quarterstaves",
      "Item Class: Quarterstaves\n--------\nRarity: Rare\nThe Sentry\nGothic Quarterstaff",
      "Rarity: Rare",
      "Rarity: Rare\n--------\nThe Sentry",
      'Show\n  BaseType == "Gothic Quarterstaff"\n  Rarity Rare',
      RARE.replace("Rarity: Rare", "Rareté: Rare"),
      RARE.replace("Item Class: ", "Item Class:"),
      RARE.replace("Rarity: ", "rarity: "),
      RARE.replace("The Sentry\n", "The Sentry\nA third line\n"),
      plate("Item Class: Rings", "Rarity: Magic", "Ruby Ring", "Ruby Ring"),
      plate(
        "Item Class: Stackable Currency",
        "Rarity: Currency",
        "Orb of Chance",
        "Orb of Chance",
      ),
      "Item Class: Rings\nRarity: Rare\nYou cannot use this item. Its stats will be ignored\n",
    ])
      expect(read(text), JSON.stringify(text)).toBe("refused: not-an-item");
  });

  it("is told to come from a client of another language, by its item class or its rarity", () => {
    // The two lines of each client in client_strings.js of Exiled Exchange 2 at commit 66029a3.
    const clients = [
      ["de", "Gegenstandsklasse: ", "Seltenheit: "],
      ["es", "Clase de objeto: ", "Rareza: "],
      ["pt", "Classe do Item: ", "Raridade: "],
      ["ru", "Класс предмета: ", "Редкость: "],
      ["ja", "アイテムクラス: ", "レアリティ: "],
      ["ko", "아이템 종류: ", "아이템 희귀도: "],
      ["cmn-Hant", "物品種類: ", "稀有度: "],
      ["th", "ชนิดไอเทม: ", "ความหายาก: "],
    ];
    for (const [language, itemClass, rarity] of clients)
      for (const text of [
        plate(`${itemClass}X`, `${rarity}X`, "X"),
        plate(`${itemClass}X`, "X", "X"),
        plate("X", `${rarity}X`, "X"),
        plate(`${rarity}X`, "X"),
      ])
        expect(read(text), `${language}: ${text}`).toBe("refused: language");
    for (const text of [
      plate(
        "Gegenstandsklasse: Ringe",
        "Seltenheit: Selten",
        "Wrath Circle",
        "Prismatic Ring",
      ),
      plate("Класс предмета: Кольца", "Редкость: Редкий", "Кольцо"),
      plate("Seltenheit: Gemme", "Flammenwand"),
      plate("物品種類: 戒指", "稀有度: 稀有", "戒指"),
      plate("ชนิดไอเทม: แหวน", "ความหายาก: แรร์", "แหวน"),
    ])
      expect(read(text), text).toBe("refused: language");
  });

  it("says a gem the table doesn't hold doesn't drop as it is, before a base unknown", () => {
    expect(read(copy("en-owner-skill-gem.txt"))).toBe("refused: gem");
    expect(read(plate("Rarity: Gem", "A Gem Of A Patch"))).toBe("refused: gem");
  });

  it("refuses an item whose level or tier matters, of every kind the table marks", () => {
    for (const text of [
      plate("Item Class: Waystones", "Rarity: Normal", "Waystone (Tier 11)"),
      plate(
        "Item Class: Expedition Logbooks",
        "Rarity: Magic",
        "Expedition Logbook of the Seeker",
      ),
      plate(
        "Item Class: Inscribed Ultimatum",
        "Rarity: Normal",
        "Inscribed Ultimatum",
      ),
      plate(
        "Item Class: Tablet",
        "Rarity: Rare",
        "Tablet Name",
        "Breach Tablet",
      ),
    ])
      expect(read(text), text).toBe("refused: levelled");
  });

  it("says a base or a rarity the table doesn't know isn't known yet", () => {
    for (const text of [
      RARE.replace("Gothic Quarterstaff", "Patched Quarterstaff"),
      // A base a patch brought, whose name ends with a base the table has, isn't that base.
      plate(
        "Item Class: Rings",
        "Rarity: Rare",
        "Doom Loop",
        "Patched Iron Ring",
      ),
      plate(
        "Item Class: Rings",
        "Rarity: Unique",
        "Some Unique",
        "Patched Iron Ring",
      ),
      plate("Item Class: Rings", "Rarity: Rare", "Patched Iron Ring"),
      plate("Item Class: Rings", "Rarity: Normal", "Patched Iron Ring"),
      plate("Item Class: Rings", "Rarity: Normal", "Patched Ring"),
      plate("Item Class: Rings", "Rarity: Rare", "Iron Ring", "Patched Ring"),
      plate(
        "Classe d'objet: Bagues",
        "Rareté: Rare",
        "Cercle",
        "Bague en fer rapiécée",
      ),
      plate(
        "Item Class: Stackable Currency",
        "Rarity: Currency",
        "Greater Orb of Chance",
      ),
      plate("Item Class: Rings", "Rarity: Magic", "Sanguine of the Fox"),
      plate("Item Class: Rings", "Rarity: Normal", "Superior Patched Ring"),
      plate("Item Class: Rings", "Rarity: Rare", "Superior Patched Ring"),
      // Identified, the word of quality isn't written: the base stands alone under the name.
      plate("Item Class: Rings", "Rarity: Rare", "Doom", "Superior Iron Ring"),
      // What stacks has no quality.
      plate(
        "Item Class: Stackable Currency",
        "Rarity: Currency",
        "Superior Chaos Orb",
      ),
      plate(
        "Item Class: Quarterstaves",
        "Rarity: Normal",
        "Exceptional Patched Quarterstaff",
      ),
      plate(
        "Classe d'objet: Boucliers",
        "Rareté: Normal",
        "Exceptionnelle Targe rapiécée",
      ),
      plate(
        "Classe d'objet: Casques",
        "Rareté: Normal",
        "Couronne rapiécée supérieure",
      ),
      plate(
        "Item Class: Divination Cards",
        "Rarity: Divination Card",
        "The Doctor",
      ),
      plate("Item Class: Rings", "Rarity: Mythic", "Iron Ring"),
      plate("Item Class: Rings", "Rarity: constructor", "Iron Ring"),
      plate("Item Class: Rings", "Rarity: toString", "Iron Ring"),
      // NeverSink's names that Exiled Exchange 2 doesn't have are in English alone.
      plate(
        "Classe d'objet: Objets monétaires empilables",
        "Rareté: Objet monétaire",
        "Or",
      ),
      // A name of the other language isn't read.
      plate(
        "Classe d'objet: Bâtons",
        "Rareté: Rare",
        "Fléau",
        "Gothic Quarterstaff",
      ),
    ])
      expect(read(text), text).toBe("refused: unknown");
  });
});

const ITEM: PastedItem = { bases: ["Gothic Quarterstaff"], rarity: "rare" };
const items = (count: number): PastedItem[] =>
  Array.from({ length: count }, (_, at) => ({
    bases: [`Base ${at}`],
    rarity: "rare" as const,
  }));

describe("the list of the items", () => {
  it("adds an item at its end, as a new list", () => {
    const list = [{ bases: ["Iron Ring"], rarity: "normal-magic" as const }];
    const added = addItem(list, ITEM);
    expect(added).toEqual({ items: [...list, ITEM] });
    expect("items" in added && added.items).not.toBe(list);
    expect(list).toHaveLength(1);
  });

  it("tells an item already there: the same bases, in any order, of the same rarity", () => {
    expect(addItem([ITEM], { ...ITEM })).toEqual({ refusal: "duplicate" });
    const both: PastedItem = {
      bases: ["Chain Vestments", "Mail Vestments"],
      rarity: "rare",
    };
    expect(
      addItem([both], {
        ...both,
        bases: ["Mail Vestments", "Chain Vestments"],
      }),
    ).toEqual({
      refusal: "duplicate",
    });
    expect(sameItem(ITEM, { ...ITEM, rarity: "unique" })).toBe(false);
    expect(sameItem(both, { ...both, bases: ["Chain Vestments"] })).toBe(false);
    expect(sameItem({ ...both, bases: ["Chain Vestments"] }, both)).toBe(false);
    expect(addItem([ITEM], { ...ITEM, rarity: "unique" })).toHaveProperty(
      "items",
    );
  });

  it(`holds ${MAX_ITEMS} items at most, and says an item already there first`, () => {
    expect(MAX_ITEMS).toBe(20);
    expect(addItem(items(19), ITEM)).toHaveProperty("items");
    expect(addItem(items(20), ITEM)).toEqual({ refusal: "full" });
    expect(addItem(items(20), items(1)[0])).toEqual({ refusal: "duplicate" });
  });

  it("removes the item of an index, and nothing for an index without one", () => {
    const list = items(3);
    expect(removeItem(list, 1)).toEqual([list[0], list[2]]);
    for (const index of [-1, 3, 1.5, Number.NaN])
      expect(removeItem(list, index), String(index)).toEqual(list);
  });
});

describe("readItems", () => {
  it("gives back the items that went through JSON", () => {
    const list: PastedItem[] = ITEM_RARITIES.map((rarity) => ({
      bases: ["Gothic Quarterstaff"],
      rarity,
    }));
    list.push({ bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" });
    expect(readItems(JSON.parse(JSON.stringify(list)))).toEqual(list);
  });

  it("keeps each item it knows, once, in its order, and drops the others", () => {
    expect(
      readItems([
        null,
        "Gothic Quarterstaff",
        { bases: ["Iron Ring"], rarity: "magic" },
        { bases: ["Iron Ring"], rarity: "normal-magic", text: "Rarity: Magic" },
        { bases: [], rarity: "rare" },
        { bases: ["A", "B", "C"], rarity: "rare" },
        { bases: ["A", "A"], rarity: "rare" },
        { bases: [""], rarity: "rare" },
        { bases: [3], rarity: "rare" },
        { bases: "Iron Ring", rarity: "rare" },
        { rarity: "rare" },
        { bases: ["Iron Ring"] },
        { bases: ["Iron Ring"], rarity: "toString" },
        ITEM,
        { bases: ["Iron Ring"], rarity: "normal-magic" },
      ]),
    ).toEqual([{ bases: ["Iron Ring"], rarity: "normal-magic" }, ITEM]);
  });

  it("tells two items apart by all their bases, not the first alone", () => {
    const two: PastedItem = {
      bases: ["Chain Vestments", "Mail Vestments"],
      rarity: "rare",
    };
    const first: PastedItem = { bases: ["Chain Vestments"], rarity: "rare" };
    expect(readItems([two, first])).toEqual([two, first]);
    expect(readItems([first, two])).toEqual([first, two]);
    expect(
      readItems([
        two,
        { bases: ["Mail Vestments", "Chain Vestments"], rarity: "rare" },
      ]),
    ).toEqual([two]);
  });

  it(`keeps the first ${MAX_ITEMS} items`, () => {
    expect(readItems(items(25))).toEqual(items(20));
    expect(readItems([ITEM, ITEM, ...items(20)])).toEqual([ITEM, ...items(19)]);
  });

  it("gives no item for a value that isn't a list", () => {
    for (const value of [undefined, null, {}, "[]", 3, { 0: ITEM, length: 1 }])
      expect(readItems(value)).toEqual([]);
  });
});
