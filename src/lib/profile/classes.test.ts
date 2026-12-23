// What each class fills in: the table of specs.md (The questionnaire), written a second time.
import { describe, expect, it } from "vitest";
import { CLASS_GEAR, gearOf, withClass, type Build } from "./classes";
import { CLASSES, DEFENCES, WEAPONS } from "./profile";

describe("what a class fills in", () => {
  it("is the table of the specifications", () => {
    expect(CLASS_GEAR).toEqual({
      warrior: {
        weapons: ["one-hand-mace", "two-hand-mace", "shield"],
        defences: ["armour"],
      },
      ranger: { weapons: ["bow", "quiver"], defences: ["evasion"] },
      witch: {
        weapons: ["sceptre", "wand", "staff", "focus"],
        defences: ["energy-shield"],
      },
      sorceress: {
        weapons: ["wand", "staff", "focus"],
        defences: ["energy-shield"],
      },
      mercenary: { weapons: ["crossbow"], defences: ["armour-evasion"] },
      monk: { weapons: ["quarterstaff"], defences: ["evasion-energy-shield"] },
      huntress: { weapons: ["spear", "buckler"], defences: ["evasion"] },
      druid: {
        weapons: ["staff", "talisman"],
        defences: ["armour-energy-shield"],
      },
      shadow: {
        weapons: ["dagger", "trap"],
        defences: ["evasion-energy-shield"],
      },
      duelist: {
        weapons: ["one-hand-sword", "two-hand-sword"],
        defences: ["armour-evasion"],
      },
    });
  });

  it("holds answers of the questionnaire, each once and in its order", () => {
    for (const name of CLASSES) {
      const { weapons, defences } = CLASS_GEAR[name];
      expect(weapons.length, name).toBeGreaterThan(0);
      expect(defences.length, name).toBeGreaterThan(0);
      expect(weapons, name).toEqual(
        WEAPONS.filter((weapon) => weapons.includes(weapon)),
      );
      expect(defences, name).toEqual(
        DEFENCES.filter((defence) => defences.includes(defence)),
      );
    }
  });
});

describe("gearOf", () => {
  it("fills in nothing for no class", () => {
    expect(gearOf([])).toEqual({ weapons: [], defences: [] });
  });

  it("gives the gear of one class", () => {
    expect(gearOf(["ranger"])).toEqual(CLASS_GEAR.ranger);
    for (const name of CLASSES)
      expect(gearOf([name])).toEqual(CLASS_GEAR[name]);
  });

  it("gives all the gear of several classes, each answer once, in the order of the questionnaire", () => {
    expect(gearOf(["sorceress", "witch", "warrior"])).toEqual({
      weapons: [
        "one-hand-mace",
        "two-hand-mace",
        "sceptre",
        "wand",
        "staff",
        "shield",
        "focus",
      ],
      defences: ["armour", "energy-shield"],
    });
    expect(gearOf(["ranger", "ranger"])).toEqual(CLASS_GEAR.ranger);
  });

  it("ignores a class forced past the types", () => {
    const forced = ["ranger", "necromancer"] as unknown as readonly "ranger"[];
    expect(gearOf(forced)).toEqual(CLASS_GEAR.ranger);
  });

  it("returns lists of its own, which the caller may change", () => {
    const gear = gearOf(["ranger"]);
    expect(gear.weapons).not.toBe(CLASS_GEAR.ranger.weapons);
    expect(gear.defences).not.toBe(CLASS_GEAR.ranger.defences);
  });
});

describe("withClass", () => {
  const NOTHING: Build = { classes: [], weapons: [], defences: [] };

  it("fills in the gear of a class ticked first, and takes it all back", () => {
    for (const name of CLASSES) {
      const ticked = withClass(NOTHING, name, true);
      expect(ticked).toEqual({ classes: [name], ...CLASS_GEAR[name] });
      expect(withClass(ticked, name, false)).toEqual(NOTHING);
    }
  });

  it("gives all the gear of the classes ticked, whatever the order of the clicks", () => {
    for (const first of CLASSES)
      for (const second of CLASSES.filter((name) => name !== first)) {
        const both = withClass(withClass(NOTHING, first, true), second, true);
        expect(both).toEqual({
          classes: CLASSES.filter((name) => name === first || name === second),
          ...gearOf([first, second]),
        });
        expect(withClass(both, second, false)).toEqual({
          classes: [first],
          ...CLASS_GEAR[first],
        });
      }
  });

  it("leaves what the player changed by hand when another class is ticked", () => {
    // The ranger without its quiver, with a wand and some armour of their own.
    const build: Build = {
      classes: ["ranger"],
      weapons: ["bow", "wand"],
      defences: ["armour"],
    };
    const more = withClass(build, "huntress", true);
    expect(more).toEqual({
      classes: ["ranger", "huntress"],
      weapons: ["bow", "spear", "wand", "buckler"],
      defences: ["armour", "evasion"],
    });
    // The evasion stays: the ranger fills it in too. The quiver doesn't come back.
    expect(withClass(more, "huntress", false)).toEqual({
      classes: ["ranger"],
      weapons: ["bow", "wand"],
      defences: ["armour", "evasion"],
    });
  });

  it("doesn't tick again what the player took off when another class goes", () => {
    const build: Build = {
      classes: ["witch", "sorceress"],
      weapons: ["sceptre"],
      defences: [],
    };
    expect(withClass(build, "sorceress", false)).toEqual({
      classes: ["witch"],
      weapons: ["sceptre"],
      defences: [],
    });
  });

  it("changes nothing of the build it is given", () => {
    const build = Object.freeze({
      classes: Object.freeze(["ranger"] as const),
      weapons: Object.freeze(["bow"] as const),
      defences: Object.freeze([]),
    });
    withClass(build, "warrior", true);
    withClass(build, "ranger", false);
    expect(build).toEqual({
      classes: ["ranger"],
      weapons: ["bow"],
      defences: [],
    });
  });
});
