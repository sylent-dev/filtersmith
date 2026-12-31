// The profile: its suggested answers, and a profile read back from what a browser stored.
import { describe, expect, it } from "vitest";
import type { ThemeId } from "../themes/theme";
import { THEMES } from "../themes/themes";
import {
  CLASSES,
  DEFAULT_PROFILE,
  DEFENCES,
  ECONOMIES,
  keptInSsf,
  MAIN_HAND_WEAPONS,
  OFF_HAND_WEAPONS,
  parseProfile,
  readProfile,
  showsCraftBases,
  themeOf,
  WEAPONS,
  withAnswer,
  type Economy,
  type Profile,
} from "./profile";
import { STAGES } from "./stages";

/** A profile where every answer differs from its suggestion. */
const FILLED: Profile = {
  stage: "maps-tier-6-to-10",
  classes: ["warrior", "druid"],
  weapons: ["two-hand-mace", "talisman", "shield"],
  defences: ["armour", "armour-energy-shield"],
  economy: "ssf",
  craft: false,
  currencies: { "scroll-of-wisdom": "hidden", "gemcutters-prism": "imposing" },
  lootShift: -2,
  theme: "grimoire",
  items: [
    { bases: ["Gothic Quarterstaff"], rarity: "rare" },
    { bases: ["Chain Vestments", "Mail Vestments"], rarity: "unique" },
  ],
};

/** What JSON gives back of a value: the way a stored profile comes back. */
const throughJson = (value: unknown): unknown =>
  JSON.parse(JSON.stringify(value));

describe("the answers of the questionnaire", () => {
  // The lists of specs.md (The questionnaire), written a second time.
  it("are the 10 classes", () => {
    expect(CLASSES).toEqual([
      "warrior",
      "ranger",
      "witch",
      "sorceress",
      "mercenary",
      "monk",
      "huntress",
      "druid",
      "shadow",
      "duelist",
    ]);
  });

  it("are the 14 weapons of the main hand, then the 4 of the off hand", () => {
    expect(MAIN_HAND_WEAPONS).toEqual([
      "crossbow",
      "bow",
      "spear",
      "quarterstaff",
      "one-hand-mace",
      "two-hand-mace",
      "one-hand-sword",
      "two-hand-sword",
      "dagger",
      "sceptre",
      "wand",
      "staff",
      "talisman",
      "trap",
    ]);
    expect(OFF_HAND_WEAPONS).toEqual(["shield", "buckler", "quiver", "focus"]);
    expect(WEAPONS).toEqual([...MAIN_HAND_WEAPONS, ...OFF_HAND_WEAPONS]);
    expect(new Set(WEAPONS).size).toBe(18);
  });

  it("are the six families of armour bases", () => {
    expect(DEFENCES).toEqual([
      "armour",
      "evasion",
      "energy-shield",
      "armour-evasion",
      "armour-energy-shield",
      "evasion-energy-shield",
    ]);
  });

  it("are trade and SSF", () => {
    expect(ECONOMIES).toEqual(["trade", "ssf"]);
  });
});

describe("the suggested answers", () => {
  it("are those of a beginner who starts the campaign, with no build", () => {
    expect(DEFAULT_PROFILE).toEqual({
      stage: "acts-1-to-3",
      classes: [],
      weapons: [],
      defences: [],
      economy: "trade",
      craft: true,
      currencies: {},
      lootShift: 0,
      theme: "dark-fantasy",
      items: [],
    });
  });

  it("hide nothing: the craft bases stay shown, and no currency is touched", () => {
    expect(showsCraftBases(DEFAULT_PROFILE)).toBe(true);
    // Their suggestions never hide (currencies.test.ts).
    expect(DEFAULT_PROFILE.currencies).toEqual({});
  });

  it("come back from JSON as they are", () => {
    expect(throughJson(DEFAULT_PROFILE)).toEqual(DEFAULT_PROFILE);
    expect(readProfile(throughJson(DEFAULT_PROFILE))).toEqual(DEFAULT_PROFILE);
  });
});

describe("readProfile", () => {
  it("gives back a profile that went through JSON", () => {
    expect(readProfile(throughJson(FILLED))).toEqual(FILLED);
    expect(parseProfile(JSON.stringify(FILLED))).toEqual(FILLED);
  });

  it("gives the suggested answers for a value that isn't a profile", () => {
    for (const value of [
      undefined,
      null,
      3,
      "profile",
      true,
      [],
      [FILLED],
      {},
    ]) {
      expect(readProfile(value)).toEqual(DEFAULT_PROFILE);
    }
  });

  it("gives a new profile with new lists, never the suggested answers themselves", () => {
    const read = readProfile(undefined);
    expect(read).not.toBe(DEFAULT_PROFILE);
    expect(read.classes).not.toBe(DEFAULT_PROFILE.classes);
    expect(read.weapons).not.toBe(DEFAULT_PROFILE.weapons);
    expect(read.defences).not.toBe(DEFAULT_PROFILE.defences);
    expect(read.items).not.toBe(DEFAULT_PROFILE.items);
    expect(read.currencies).not.toBe(DEFAULT_PROFILE.currencies);
    // What holds the profile may change it.
    (read.classes as string[]).push("warrior");
    expect(readProfile(undefined).classes).toEqual([]);
  });

  it("can't change the suggested answers", () => {
    expect(Object.isFrozen(DEFAULT_PROFILE)).toBe(true);
    expect(Object.isFrozen(DEFAULT_PROFILE.classes)).toBe(true);
    expect(Object.isFrozen(DEFAULT_PROFILE.weapons)).toBe(true);
    expect(Object.isFrozen(DEFAULT_PROFILE.defences)).toBe(true);
    expect(Object.isFrozen(DEFAULT_PROFILE.items)).toBe(true);
    expect(Object.isFrozen(DEFAULT_PROFILE.currencies)).toBe(true);
  });

  it("keeps the answers it knows next to one it doesn't", () => {
    const wrong: Record<keyof Profile, unknown[]> = {
      stage: ["act-1", "ACTS-1-TO-3", 1, null, ["acts-4-to-6"]],
      classes: ["warrior", { warrior: true }, null, 2],
      weapons: ["bow", null, 0],
      defences: ["armour", null, {}],
      economy: ["SSF", "hardcore", true, null],
      craft: ["yes", 1, 0, null, "true"],
      currencies: [
        "hidden",
        null,
        3,
        ["scroll-of-wisdom"],
        { "scroll-of-wisdom": "burn" },
        { "chaos-orb": "hidden" },
      ],
      lootShift: [0.5, "1", null, [1], true],
      theme: ["Grimoire", "aura", 3, null],
      items: [
        "Gothic Quarterstaff",
        null,
        {},
        [null],
        [{ bases: ["Gothic Quarterstaff"], rarity: "magic" }],
        [{ bases: [], rarity: "rare" }],
      ],
    };
    for (const [field, values] of Object.entries(wrong)) {
      for (const value of values) {
        expect(
          readProfile({ ...FILLED, [field]: value }),
          `${field}: ${JSON.stringify(value)}`,
        ).toEqual({
          ...FILLED,
          [field]: DEFAULT_PROFILE[field as keyof Profile],
        });
      }
    }
  });

  it("takes the suggestion of an answer that is missing", () => {
    for (const field of Object.keys(FILLED) as (keyof Profile)[]) {
      const rest = Object.fromEntries(
        Object.entries(FILLED).filter(([key]) => key !== field),
      );
      expect(Object.keys(rest)).toHaveLength(9);
      expect(readProfile(rest), field).toEqual({
        ...FILLED,
        [field]: DEFAULT_PROFILE[field],
      });
    }
  });

  it("keeps the known answers of a list, each one once, in the order of the questionnaire", () => {
    const read = readProfile({
      ...FILLED,
      classes: ["druid", "necromancer", "warrior", "druid", 4, null],
      weapons: ["focus", "bow", "focus", "whip", "crossbow"],
      defences: ["evasion-energy-shield", "armour", "ward", "armour"],
    });
    expect(read.classes).toEqual(["warrior", "druid"]);
    expect(read.weapons).toEqual(["crossbow", "bow", "focus"]);
    expect(read.defences).toEqual(["armour", "evasion-energy-shield"]);
  });

  it("keeps an empty list: no class, no weapon and no defence is an answer", () => {
    const read = readProfile({
      ...FILLED,
      classes: [],
      weapons: [],
      defences: [],
    });
    expect(read).toEqual({ ...FILLED, classes: [], weapons: [], defences: [] });
  });

  it("keeps every notch of the slider, and brings one beyond back to its end", () => {
    const read = (lootShift: number) =>
      readProfile({ ...FILLED, lootShift }).lootShift;
    for (const shift of [-3, -2, -1, 0, 1, 2, 3])
      expect(read(shift)).toBe(shift);
    // The slider went to six notches until version 1.0.0.
    for (const shift of [4, 6, 1e21]) expect(read(shift)).toBe(3);
    for (const shift of [-4, -6]) expect(read(shift)).toBe(-3);
    expect(
      Object.is(readProfile(JSON.parse('{"lootShift":-0}')).lootShift, 0),
    ).toBe(true);
  });

  it("reads the answer about the scrolls version 1.0.0 kept, and drops its field", () => {
    const others = { ...FILLED, currencies: undefined };
    for (const [scrolls, currencies] of [
      ["show", { "scroll-of-wisdom": "shown" }],
      ["discreet", {}],
      ["hide", { "scroll-of-wisdom": "hidden" }],
    ] as const)
      expect(readProfile({ ...others, scrolls }), scrolls).toEqual({
        ...FILLED,
        currencies,
      });
    // The new field alone counts, once there.
    expect(
      readProfile({ ...others, scrolls: "hide", currencies: {} }).currencies,
    ).toEqual({});
  });

  it("drops what the questionnaire doesn't ask", () => {
    const read = readProfile({
      ...FILLED,
      level: 42,
      ascendancy: "titan",
    });
    expect(read).toEqual(FILLED);
    expect(Object.keys(read)).toEqual(Object.keys(DEFAULT_PROFILE));
  });
});

describe("showsCraftBases", () => {
  it("follows the answer of the player in trade", () => {
    expect(showsCraftBases({ ...FILLED, economy: "trade", craft: true })).toBe(
      true,
    );
    expect(showsCraftBases({ ...FILLED, economy: "trade", craft: false })).toBe(
      false,
    );
  });

  it("is always true in SSF, and leaves the answer of the player as it is", () => {
    const ssf: Profile = { ...FILLED, economy: "ssf", craft: false };
    expect(showsCraftBases(ssf)).toBe(true);
    expect(showsCraftBases({ ...ssf, craft: true })).toBe(true);
    expect(readProfile(JSON.parse(JSON.stringify(ssf))).craft).toBe(false);
  });

  it("is true for an answer the questionnaire doesn't have: nothing is hidden in doubt", () => {
    const solo = "solo" as Economy;
    expect(showsCraftBases({ ...FILLED, economy: solo, craft: false })).toBe(
      true,
    );
    const unsaid = undefined as unknown as boolean;
    expect(
      showsCraftBases({ ...FILLED, economy: "trade", craft: unsaid }),
    ).toBe(true);
  });
});

describe("the theme of a profile", () => {
  it.each(THEMES)("is the one it names: $id", (theme) => {
    expect(themeOf({ theme: theme.id })).toBe(theme);
  });

  it("is the suggested one for a name no theme has", () => {
    expect(themeOf({ theme: "none" as ThemeId }).id).toBe(
      DEFAULT_PROFILE.theme,
    );
  });
});

describe("parseProfile", () => {
  it("gives the suggested answers when nothing is stored", () => {
    expect(parseProfile(null)).toEqual(DEFAULT_PROFILE);
  });

  it("gives the suggested answers for a text that isn't JSON", () => {
    for (const text of ["", "{", "undefined", "{stage: 1}", "\u0000"]) {
      expect(parseProfile(text), JSON.stringify(text)).toEqual(DEFAULT_PROFILE);
    }
  });

  it("reads a text of JSON that isn't a profile as the suggested answers", () => {
    for (const text of ["null", "42", '"acts-1-to-3"', "[]"]) {
      expect(parseProfile(text)).toEqual(DEFAULT_PROFILE);
    }
  });
});

describe("withAnswer", () => {
  it("ticks and unticks an answer, in the order of the questionnaire", () => {
    const one = withAnswer(WEAPONS, [], "quiver", true);
    expect(one).toEqual(["quiver"]);
    const two = withAnswer(WEAPONS, one, "bow", true);
    expect(two).toEqual(["bow", "quiver"]);
    expect(withAnswer(WEAPONS, two, "quiver", false)).toEqual(["bow"]);
  });

  it("holds an answer once, and takes off none that isn't there", () => {
    expect(withAnswer(WEAPONS, ["bow"], "bow", true)).toEqual(["bow"]);
    expect(withAnswer(WEAPONS, ["bow"], "wand", false)).toEqual(["bow"]);
  });
});

describe("keptInSsf", () => {
  /** What the card adds at the suggested level of each stage, Soft to Uber Strict. */
  const alongStages = (answers: Partial<Profile>) =>
    STAGES.map(({ id }) =>
      keptInSsf({ ...DEFAULT_PROFILE, ...answers, stage: id }),
    );
  const from = (kept: string) => [null, null, kept, kept, kept, kept];

  it("adds nothing in trade", () => {
    expect(alongStages({ weapons: ["bow"] })).toEqual(Array(6).fill(null));
  });

  it("speaks of the shards from Semi-Strict", () => {
    expect(alongStages({ economy: "ssf" })).toEqual(from("shards"));
  });

  it("speaks of the rares of the build once a weapon or a family is ticked", () => {
    for (const build of [
      { weapons: ["bow"] },
      { defences: ["armour"] },
    ] satisfies Partial<Profile>[])
      expect(alongStages({ economy: "ssf", ...build })).toEqual(
        from("shards-and-rares"),
      );
  });

  it("no longer speaks of the rares of the build in Pinnacle Strict", () => {
    const build: Profile = {
      ...DEFAULT_PROFILE,
      stage: "maps-tier-15-up",
      economy: "ssf",
      weapons: ["bow"],
    };
    expect(keptInSsf({ ...build, lootShift: 1 })).toBe("shards-and-rares");
    expect(keptInSsf({ ...build, lootShift: 2 })).toBe("shards");
  });

  it("follows the slider, not the stage alone", () => {
    const ssf: Profile = { ...DEFAULT_PROFILE, economy: "ssf" };
    expect(keptInSsf({ ...ssf, lootShift: 1 })).toBeNull();
    expect(keptInSsf({ ...ssf, lootShift: 2 })).toBe("shards");
    expect(
      keptInSsf({ ...ssf, stage: "maps-tier-1-to-5", lootShift: -1 }),
    ).toBeNull();
  });
});
