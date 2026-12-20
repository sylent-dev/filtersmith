// What each class fills in: the table of specs.md (The questionnaire), written a second time.
import { describe, expect, it } from "vitest";
import { CLASS_GEAR, gearOf } from "./classes";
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
