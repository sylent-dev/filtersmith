// What the bases of the preview are, as Exiled Exchange 2 files them: the class, the size and the
// defences of each one, for the test that holds bases.ts (drops.test.ts), where a base put under
// the wrong weapon or the wrong family would make the preview say shown a drop the filter hides.
// Written by `npm run update:bases` with the table of the bases, at the same commit; never loaded
// by the page.
import {
  BEST_ARMOUR,
  BEST_HELMET,
  BEST_WEAPON,
  MAGIC_RING,
  ORDINARY_ARMOUR,
  ORDINARY_WEAPONS,
} from "./bases";

/** An item of `items.ndjson`, as far as the test reads it, in the words of its file. */
export interface RealBase {
  readonly refName: string;
  readonly craftable: { readonly category: string };
  readonly w: number;
  readonly h: number;
  /** The least and the most of each defence; none for a base without defences. */
  readonly armour?: Readonly<
    Partial<Record<"ar" | "ev" | "es", readonly number[]>>
  >;
}

/** The file the update writes, next to the LICENSE of Exiled Exchange 2. */
export interface RealBases {
  readonly source: {
    readonly repository: string;
    readonly commit: string;
    readonly file: string;
  };
  readonly bases: readonly RealBase[];
}

/** Every piece of gear the preview draws, in the order of the names. */
export const GEAR_DRAWN: readonly string[] = [
  ...Object.values(BEST_WEAPON),
  ...Object.values(BEST_ARMOUR),
  ...Object.values(BEST_HELMET),
  ...ORDINARY_WEAPONS.map(([, name]) => name),
  ...Object.values(ORDINARY_ARMOUR),
  MAGIC_RING,
].sort();

/**
 * The text of the file, from the text of `items.ndjson` in English: one base per line. It throws
 * for a base the data don't hold once, so that a base a patch renames is corrected in bases.ts.
 */
export function writeRealBases(
  english: string,
  source: RealBases["source"],
): string {
  const items = english
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line) as RealBase & { namespace: string });
  const rows = GEAR_DRAWN.map((name) => {
    const found = items.filter(
      (item) => item.namespace === "ITEM" && item.refName === name,
    );
    if (found.length !== 1)
      throw new Error(
        `Exiled Exchange 2 holds ${found.length} items named ${name}, which the preview draws: correct src/lib/preview/bases.ts.`,
      );
    const { refName, craftable, w, h, armour } = found[0]!;
    const { category } = craftable;
    return JSON.stringify({ refName, craftable: { category }, w, h, armour });
  });
  return `{\n  "source": ${JSON.stringify(source)},\n  "bases": [\n${rows
    .map((row) => `    ${row}`)
    .join(",\n")}\n  ]\n}\n`;
}
