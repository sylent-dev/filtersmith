// The rules of the profile, written on a themed filter (specs.md, Generation pipeline): those of
// the build (its rares highlighted, the gear it doesn't use hidden), then the Scrolls of Wisdom;
// the rules of the other answers follow.
//
// Filtersmith only adds blocks, each in front of the blocks of NeverSink it takes over from:
// what he places before them (what has value) stays out of their reach, and none of his lines
// changes.
import { listNames } from "../parser/names";
import type { FilterFile } from "../parser/syntax";
import { DEFENCES, WEAPONS, type Profile } from "../profile/profile";
import type { Theme } from "../themes/theme";
import { ARMOUR_CLASSES, weaponClassesOf } from "./gear";
import { hideUnused } from "./hide";
import { highlightBuild } from "./highlight";
import { checkClasses, type LeftOut } from "./names";
import { showScrolls } from "./scrolls";

/** A filter with the rules of a profile, and the names its rules had to leave out. */
export interface RuledFilter {
  readonly file: FilterFile;
  /**
   * Empty for a base the rules were tested on: a name of a rule that no block turned on of
   * the file names exactly.
   */
  readonly leftOut: readonly LeftOut[];
}

/**
 * The themed filter with the rules of the profile. The file it is given is left as it was. A
 * profile with no weapon and no defence (the suggested answers) adds no rule on the build: its
 * one rule is the Scrolls of Wisdom, shown small.
 */
export function applyRules(
  file: FilterFile,
  profile: Profile,
  theme: Theme,
): RuledFilter {
  // Only a line the game reads proves that it accepts a name: a block turned off is a comment
  // to it, where a name the game dropped could stay without NeverSink's file failing to load.
  const names = listNames({
    ...file,
    entries: file.entries.filter(
      (entry) => entry.kind !== "block" || !entry.disabled,
    ),
  });
  // In the order of the questionnaire, each answer once, whatever built the profile. An answer
  // the questionnaire doesn't have is no answer: alone, it ticks nothing, and hides nothing.
  const ticked = WEAPONS.filter((weapon) => profile.weapons.includes(weapon));
  const defences = DEFENCES.filter((defence) =>
    profile.defences.includes(defence),
  );
  // With no weapon ticked, there is no rule on the weapons; with no family, none on the armour.
  const unticked =
    ticked.length > 0
      ? WEAPONS.filter((weapon) => !ticked.includes(weapon))
      : [];
  const unusedDefences =
    defences.length > 0
      ? DEFENCES.filter((defence) => !defences.includes(defence))
      : [];
  const weapons = checkClasses(weaponClassesOf(ticked), names);
  const unused = checkClasses(weaponClassesOf(unticked), names);
  const armour = checkClasses(defences.length > 0 ? ARMOUR_CLASSES : [], names);
  // The blocks that hide first: a copy of a rare of the build then stands right before its
  // block, with nothing in between.
  const hidden = hideUnused(file, {
    weaponClasses: unused.known,
    armourClasses: armour.known,
    defences: unusedDefences,
  });
  const highlighted = highlightBuild(
    hidden,
    { weaponClasses: weapons.known, armourClasses: armour.known, defences },
    theme.rows.buildRare,
  );
  const scrolls = showScrolls(
    highlighted,
    profile.scrolls,
    theme.rows.commonCurrency,
    names,
  );
  return {
    file: scrolls.file,
    leftOut: [
      ...weapons.leftOut,
      ...unused.leftOut,
      ...armour.leftOut,
      ...scrolls.leftOut,
    ],
  };
}
