// The names a rule of the profile writes, checked against the base (specs.md, Generation
// pipeline: every `Class` / `BaseType` of Filtersmith's rules exists in the base).
//
// The game refuses a whole filter for one name it doesn't know, and NeverSink's names change
// with the patches. The tests check every name of the rules against the 7 files before a
// deployment; when a filter is generated, a name the file doesn't hold is left out of its rule
// and reported, so that the page says which rule is incomplete next to the download (decided by
// the owner on 2026-12-20, open question 18). Leaving a name out never hides more: a rule that
// hides loses an item class to hide, a rule that shows or highlights loses one to draw.
import type { FileNames } from "../parser/names";
import type { FilterFile } from "../parser/syntax";

/** A name a rule asked for and the base doesn't hold: the rule was written without it. */
export interface LeftOut {
  readonly keyword: "Class" | "BaseType";
  readonly name: string;
}

/** A filter with one rule of the profile or all of them, and the names they had to leave out. */
export interface RuledFilter {
  readonly file: FilterFile;
  /**
   * Empty for a base the rules were tested on: a name of a rule that no block turned on of
   * the file names exactly.
   */
  readonly leftOut: readonly LeftOut[];
}

/** The names of a rule sorted by the base: those it holds, in their order, and the others. */
export interface CheckedNames {
  readonly known: readonly string[];
  readonly leftOut: readonly LeftOut[];
}

/** The names of a rule that the file names exactly, and those it doesn't. */
function check(
  keyword: LeftOut["keyword"],
  wanted: readonly string[],
  held: ReadonlySet<string>,
): CheckedNames {
  return {
    known: wanted.filter((name) => held.has(name)),
    leftOut: wanted
      .filter((name) => !held.has(name))
      .map((name) => ({ keyword, name })),
  };
}

/** The item classes of a rule that the file names exactly, and those it doesn't. */
export function checkClasses(
  classes: readonly string[],
  names: FileNames,
): CheckedNames {
  return check("Class", classes, names.classes);
}

/** The base types of a rule that the file names exactly, and those it doesn't. */
export function checkBaseTypes(
  baseTypes: readonly string[],
  names: FileNames,
): CheckedNames {
  return check("BaseType", baseTypes, names.baseTypes);
}
