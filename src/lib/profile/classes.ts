// What a class fills in (specs.md, The questionnaire, question 2): the weapons and the families
// of armour bases a character of that class starts with. The questionnaire ticks them when the
// player picks a class, and the player then changes them: a class changes nothing else in the
// filter, whose rules read the weapons and the defences of the profile, never its classes.
//
// The table was confirmed by the owner, who plays, on 2026-12-20.
import {
  CLASSES,
  DEFENCES,
  WEAPONS,
  withAnswer,
  type CharacterClass,
  type Defence,
  type Profile,
  type Weapon,
} from "./profile";

/** The answers of questions 3 and 4 a class fills in. */
export interface ClassGear {
  readonly weapons: readonly Weapon[];
  readonly defences: readonly Defence[];
}

/**
 * The gear of each class: its weapons, and the one family of armour bases of its attributes
 * (strength: armour, dexterity: evasion, intelligence: energy shield).
 */
export const CLASS_GEAR: Readonly<Record<CharacterClass, ClassGear>> = {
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
};

/**
 * The weapons and the defences the classes fill in, all of theirs for several classes, each
 * answer once and in the order of the questionnaire, as a profile holds them. No class: none.
 */
export function gearOf(classes: readonly CharacterClass[]): ClassGear {
  const picked = CLASSES.filter((name) => classes.includes(name));
  const weapons = new Set(picked.flatMap((name) => CLASS_GEAR[name].weapons));
  const defences = new Set(picked.flatMap((name) => CLASS_GEAR[name].defences));
  return {
    weapons: WEAPONS.filter((weapon) => weapons.has(weapon)),
    defences: DEFENCES.filter((defence) => defences.has(defence)),
  };
}

/** The answers of questions 2 to 4: what a click on a class changes. */
export type Build = Pick<Profile, "classes" | "weapons" | "defences">;

/**
 * The build once a class is ticked or unticked (specs.md, What each class fills in). Ticked, it
 * adds its gear; unticked, it takes back only the gear no class left ticked fills in. Whatever
 * else the player changed by hand stays as it is: a weapon ticked again behind their back, or
 * taken off, would change what the filter hides without them seeing it.
 */
export function withClass(
  build: Build,
  name: CharacterClass,
  ticked: boolean,
): Build {
  const classes = withAnswer(CLASSES, build.classes, name, ticked);
  const gear = CLASS_GEAR[name];
  const left = gearOf(classes);
  const changed = <Answer extends string>(
    answers: readonly Answer[],
    now: readonly Answer[],
    own: readonly Answer[],
    others: readonly Answer[],
  ): Answer[] =>
    answers.filter((answer) =>
      own.includes(answer) && (ticked || !others.includes(answer))
        ? ticked
        : now.includes(answer),
    );
  return {
    classes,
    weapons: changed(WEAPONS, build.weapons, gear.weapons, left.weapons),
    defences: changed(DEFENCES, build.defences, gear.defences, left.defences),
  };
}
