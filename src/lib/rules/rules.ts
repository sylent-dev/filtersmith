// The rules of the profile, written on a themed filter (specs.md, Generation pipeline). Step 6b
// of the roadmap brings the first one, the rares of the build highlighted; the rules that hide
// and those of the other answers follow.
//
// Filtersmith only adds blocks, each in front of the blocks of NeverSink it takes over from:
// what he places before them (what has value) stays out of their reach, and none of his lines
// changes.
import { listNames } from "../parser/names";
import type { FilterFile } from "../parser/syntax";
import { DEFENCES, type Profile } from "../profile/profile";
import type { Theme } from "../themes/theme";
import { ARMOUR_CLASSES, weaponClassesOf } from "./gear";
import { highlightBuild } from "./highlight";
import { checkClasses, type LeftOut } from "./names";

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
 * profile with no weapon and no defence (the suggested answers) adds no rule on the build.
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
  // In the order of the questionnaire, each family once, whatever built the profile.
  const defences = DEFENCES.filter((defence) =>
    profile.defences.includes(defence),
  );
  const weapons = checkClasses(weaponClassesOf(profile.weapons), names);
  const armour = checkClasses(defences.length > 0 ? ARMOUR_CLASSES : [], names);
  const highlighted = highlightBuild(
    file,
    { weaponClasses: weapons.known, armourClasses: armour.known, defences },
    theme.rows.buildRare,
  );
  return {
    file: highlighted,
    leftOut: [...weapons.leftOut, ...armour.leftOut],
  };
}
