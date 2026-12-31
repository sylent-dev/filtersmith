// « Scrolls and quality »: the levels suggested, those the player chose, and what is read back from
// what a browser stored.
import { describe, expect, it } from "vitest";
import { LOOT_LEVELS } from "../severity";
import {
  CURRENCIES,
  CURRENCY_BASES,
  CURRENCY_LEVELS,
  levelOf,
  levelsFromScrolls,
  readLevels,
  suggestedLevelOf,
  withLevel,
  type Currency,
  type CurrencyLevel,
  type CurrencyLevels,
} from "./currencies";

describe("the currencies and their levels", () => {
  // The lists of specs.md (Scrolls and quality), written a second time.
  it("are the scroll and the five of quality, on four levels", () => {
    expect(CURRENCIES.map((one) => CURRENCY_BASES[one])).toEqual([
      "Scroll of Wisdom",
      "Arcanist's Etcher",
      "Armourer's Scrap",
      "Blacksmith's Whetstone",
      "Glassblower's Bauble",
      "Gemcutter's Prism",
    ]);
    expect(CURRENCY_LEVELS).toEqual([
      "hidden",
      "discreet",
      "shown",
      "imposing",
    ]);
  });
});

describe("the level suggested", () => {
  it("follows the loot level: the scroll shown up to Regular, the others up to Strict", () => {
    const shownIn = (currency: Currency) =>
      LOOT_LEVELS.filter((one) => suggestedLevelOf(currency, one) === "shown");
    const [scroll, ...quality] = CURRENCIES;
    expect(shownIn(scroll)).toEqual(["soft", "regular"]);
    for (const one of quality)
      expect(shownIn(one), one).toEqual([
        "soft",
        "regular",
        "semi-strict",
        "strict",
      ]);
  });

  it("is discreet elsewhere, never hidden nor imposing", () => {
    const levels = CURRENCIES.flatMap((one) =>
      LOOT_LEVELS.map((severity) => suggestedLevelOf(one, severity)),
    );
    expect(new Set(levels)).toEqual(new Set(["shown", "discreet"]));
  });
});

describe("levelOf", () => {
  it("gives the level chosen at every loot level, and the suggestion of the others", () => {
    const chosen: CurrencyLevels = { "armourers-scrap": "imposing" };
    for (const severity of LOOT_LEVELS)
      for (const one of CURRENCIES)
        expect(levelOf(chosen, one, severity), `${one}, ${severity}`).toBe(
          one === "armourers-scrap"
            ? "imposing"
            : suggestedLevelOf(one, severity),
        );
  });

  it("takes a level the questionnaire doesn't have for no choice", () => {
    const burn = { "scroll-of-wisdom": "burn" as CurrencyLevel };
    expect(levelOf(burn, "scroll-of-wisdom", "soft")).toBe("shown");
  });
});

describe("withLevel", () => {
  it("sets a line, in the order of the page, and gives it back to its suggestion", () => {
    const prism = withLevel({}, "gemcutters-prism", "hidden");
    const both = withLevel(prism, "scroll-of-wisdom", "shown");
    expect(Object.entries(both)).toEqual([
      ["scroll-of-wisdom", "shown"],
      ["gemcutters-prism", "hidden"],
    ]);
    // The one it was given stays as it was.
    expect(prism).toEqual({ "gemcutters-prism": "hidden" });
    const back = withLevel(both, "gemcutters-prism", undefined);
    expect(Object.keys(back)).toEqual(["scroll-of-wisdom"]);
  });
});

describe("readLevels", () => {
  it("keeps the levels it knows, in the order of the page, and leaves the rest out", () => {
    const read = readLevels({
      "gemcutters-prism": "imposing",
      "arcanists-etcher": "Hidden",
      "armourers-scrap": null,
      "blacksmiths-whetstone": ["shown"],
      "chaos-orb": "hidden",
      "scroll-of-wisdom": "discreet",
    });
    expect(Object.entries(read)).toEqual([
      ["scroll-of-wisdom", "discreet"],
      ["gemcutters-prism", "imposing"],
    ]);
    expect(readLevels([])).toEqual({});
    expect(
      readLevels(Object.create({ "scroll-of-wisdom": "hidden" }) as object),
    ).toEqual({});
  });
});

describe("levelsFromScrolls", () => {
  it("reads the answer of version 1.0.0: « discreet » was the suggestion", () => {
    expect(levelsFromScrolls("show")).toEqual({ "scroll-of-wisdom": "shown" });
    expect(levelsFromScrolls("hide")).toEqual({ "scroll-of-wisdom": "hidden" });
    for (const answer of ["discreet", "Show", undefined, null, ["hide"]])
      expect(levelsFromScrolls(answer)).toEqual({});
  });
});
