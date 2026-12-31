// The names the French page gives its preview: one for every example the answers can draw.
import { describe, expect, it } from "vitest";
import { basesNamed, readBaseTable } from "../items/bases";
import data from "../items/exiled-exchange-2/bases.json";
import { namesAmong, namesIn } from "../items/names";
import type { BaseTableData } from "../items/table";
import {
  DEFAULT_PROFILE,
  DEFENCES,
  WEAPONS,
  type Profile,
} from "../profile/profile";
import { CURRENCIES } from "../profile/currencies";
import { STAGES } from "../profile/stages";
import { ORDINARY_WEAPONS } from "./bases";
import { currencyDropOf, previewOf } from "./drops";
import { exampleNames } from "./names";

const TABLE = readBaseTable(data as unknown as BaseTableData);
const NAMES = exampleNames(TABLE, "fr");

/**
 * Answers that draw every example at each stage: each weapon and each family alone, then the first
 * ones together, since the ordinary piece is the first the build leaves.
 */
const PROFILES: Profile[] = STAGES.flatMap(({ id: stage }) =>
  [
    {},
    ...WEAPONS.map((weapon) => ({ weapons: [weapon] })),
    ...DEFENCES.map((defence) => ({ defences: [defence] })),
    ...ORDINARY_WEAPONS.map((_, count) => ({
      weapons: ORDINARY_WEAPONS.slice(0, count).map(([weapon]) => weapon),
    })),
    ...DEFENCES.map((_, count) => ({ defences: DEFENCES.slice(0, count) })),
  ].map((build) => ({ ...DEFAULT_PROFILE, ...build, stage })),
);

describe("the names of the examples", () => {
  it("are given for every base the preview and question 7 draw, and for no other", () => {
    const drawn = new Set(
      PROFILES.flatMap((profile) => [
        ...previewOf(profile).examples.map(({ name }) => name),
        // The six lines of question 7.
        ...CURRENCIES.map((one) => currencyDropOf(one, profile).name),
      ]),
    );
    const namesOf = namesIn(TABLE, "fr");
    // A base written the same in both languages needs no name.
    const translated = [...drawn].filter((base) => namesOf([base])[0] !== base);
    expect(Object.keys(NAMES).toSorted()).toEqual(translated.toSorted());
  });

  it("are each the name of one base, which has no other", () => {
    // The preview would draw the English name beside it, or leave out the second one.
    for (const [base, name] of Object.entries(NAMES)) {
      expect(namesIn(TABLE, "fr")([base])).toEqual([name]);
      expect(basesNamed(TABLE, "fr", name)).toHaveLength(1);
    }
  });

  it("are those of the table, which takes over once it is loaded", () => {
    const { examples } = previewOf(DEFAULT_PROFILE, namesAmong(NAMES));
    expect(examples.map(({ name }) => name)).toContain("Orbe divin");
    for (const profile of PROFILES)
      expect(previewOf(profile, namesAmong(NAMES))).toEqual(
        previewOf(profile, namesIn(TABLE, "fr")),
      );
  });

  it("are none on the English page", () => {
    expect(exampleNames(TABLE, "en")).toEqual({});
  });

  it("don't change what an item of the player takes off", () => {
    const items = [
      { bases: ["Ruby Ring"], rarity: "normal-magic" },
      { bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" },
    ] as const;
    const profile = { ...DEFAULT_PROFILE, items };
    const french = previewOf(profile, namesIn(TABLE, "fr"));
    const ids = (preview: typeof french) =>
      preview.examples.map(({ id }) => id);
    expect(ids(french)).toEqual(ids(previewOf(profile)));
    expect(ids(french)).not.toContain("ring");
    expect(french.items.map(({ name }) => name)).toEqual([
      "Habits en mailles",
      "Bague de rubis",
    ]);
  });
});
