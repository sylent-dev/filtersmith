// The report of `npm run compare:base`, in Markdown, for the pull request of an update of
// NeverSink's base: what changed in the blocks of the seven files, then what the items of the game
// see change in the files of Filtersmith, the same change written once.
import { RARITIES } from "../parser/rarity";
import type { BlockChange } from "./compare-blocks";
import type { ItemChanges } from "./compare-items";
import { mergeBy } from "./merge";

export interface Comparison {
  /** The versions compared: `1.0.3 → 1.0.3a`. */
  readonly title: string;
  /** What the files of Filtersmith were generated with: the theme and the profile. */
  readonly profile: string;
  /** The blocks of each of NeverSink's files. */
  readonly files: readonly {
    readonly name: string;
    readonly changes: readonly BlockChange[];
  }[];
  /** The items in the file of each loot level. */
  readonly levels: readonly ({ readonly name: string } & ItemChanges)[];
  /** The names the filters write exactly and the export of the game doesn't hold (`namesNotIn`). */
  readonly notInExport: readonly string[];
  /** The names and the items of the profile the generator left out, with the version concerned. */
  readonly leftOut: readonly string[];
}

const KINDS: readonly (readonly [BlockChange["kind"], string])[] = [
  ["gone", "Gone"],
  ["new", "New"],
  ["moved", "Moved"],
  ["state", "Turned on or off"],
  ["line", "Lines changed"],
];

/** What a player loses or gains: it comes first. */
const SHOWN_OR_HIDDEN: readonly string[] = ["shown → hidden", "hidden → shown"];

const code = (text: string): string => `\`${text}\``;

/** `all 7 files`, or the names of those there are. */
const among = (
  names: readonly string[],
  all: readonly string[],
  words: string,
): string =>
  names.length === all.length ? `all ${all.length} ${words}` : names.join(", ");

function blocksReport({ files }: Comparison): string[] {
  const all = files.map(({ name }) => name);
  const merged = mergeBy(
    files.flatMap(({ name, changes }) =>
      changes.map((change) => ({ ...change, files: [name] })),
    ),
    "files",
  );
  if (merged.length === 0) return ["No block changed.", ""];
  return KINDS.flatMap(([kind, title]) => {
    const ofKind = merged.filter((change) => change.kind === kind);
    if (ofKind.length === 0) return [];
    return [
      `#### ${title} (${new Set(ofKind.map(({ block }) => block)).size})`,
      "",
      ...ofKind.map(
        ({ block, detail, files: where }) =>
          `- ${code(block)}: ${detail}${where.length === all.length ? "" : ` (${where.join(", ")})`}`,
      ),
      "",
    ];
  });
}

/** What tells a change of an item from the others, to find its exceptions in a merged line. */
const keyOf = (...fields: readonly string[]): string => JSON.stringify(fields);

/**
 * The states a merged line doesn't hold for: `except corrupted twice`, or `except for some: …` with
 * all of them when its items, its rarities or its loot levels don't have the same.
 */
function exceptText(all: readonly (readonly string[])[]): string[] {
  const states = [...new Set(all.flat())];
  if (states.length === 0) return [];
  const same = new Set(all.map((some) => some.join("\n"))).size === 1;
  return [
    same
      ? `except ${states.join(" or ")}`
      : `except for some: ${states.join(", ")}`,
  ];
}

function itemsReport({ levels }: Comparison): string[] {
  const all = levels.map(({ name }) => name);
  const excepted = new Map<string, readonly string[]>();
  let records = levels.flatMap(({ name, changes }) =>
    changes.map((one) => {
      const { rarity, state, areas, change, except } = one;
      const item = `${one.item} (${one.class})`;
      excepted.set(keyOf(item, rarity, state, name, areas, change), except);
      return {
        areas,
        change,
        items: [item],
        rarities: [rarity as string],
        states: [state],
        levels: [name],
      };
    }),
  );
  for (const field of ["levels", "rarities", "states", "items"] as const)
    records = mergeBy(records, field);
  if (records.length === 0) return ["No item sees a change.", ""];
  const exceptOf = ({ areas, change, ...of }: (typeof records)[number]) =>
    exceptText(
      of.items.flatMap((item) =>
        of.rarities.flatMap((rarity) =>
          of.states.flatMap((state) =>
            of.levels.map((level) =>
              excepted.get(keyOf(item, rarity, state, level, areas, change))!,
            ),
          ),
        ),
      ),
    );
  const changes = [...new Set(records.map(({ change }) => change))];
  changes.sort(
    (one, other) =>
      Number(SHOWN_OR_HIDDEN.includes(other)) -
      Number(SHOWN_OR_HIDDEN.includes(one)),
  );
  return changes.flatMap((change) => [
    `#### ${change}`,
    "",
    ...records
      .filter((record) => record.change === change)
      .map((record) => {
        // The plain item goes without saying when it is alone, never beside a state.
        const states = record.states.map((state) => state || "plain");
        const where = [
          among(record.rarities, RARITIES, "rarities"),
          ...(record.states.some(Boolean) ? [states.join(" or ")] : []),
          ...exceptOf(record),
          record.areas,
          among(record.levels, all, "loot levels"),
        ].join("; ");
        return `- ${where}: ${record.items.join(", ")}`;
      }),
    "",
  ]);
}

/** The items no state showed changed, each with its rarities and its loot levels. */
function unseenReport({ levels }: Comparison): string[] {
  const all = levels.map(({ name }) => name);
  let records = levels.flatMap(({ name, unseen }) =>
    unseen.map(({ item, class: itemClass, rarity }) => ({
      items: [`${item} (${itemClass})`],
      rarities: [rarity as string],
      levels: [name],
    })),
  );
  for (const field of ["levels", "rarities", "items"] as const)
    records = mergeBy(records, field);
  return records.map(
    (record) =>
      `  - ${among(record.rarities, RARITIES, "rarities")}; ${among(record.levels, all, "loot levels")}: ${record.items.join(", ")}`,
  );
}

/** The report, in Markdown. */
export function writeReport(comparison: Comparison): string {
  const { title, profile, notInExport, leftOut } = comparison;
  const unseen = unseenReport(comparison);
  return [
    `## NeverSink ${title}`,
    "",
    "### The blocks of his 7 files",
    "",
    ...blocksReport(comparison),
    `### What the items see (${profile})`,
    "",
    "The states are tried one at a time. A line with no state holds for the plain item and for its other states but those after « except », which see another change, on a line of its own, or none.",
    "",
    ...itemsReport(comparison),
    "### To look at by hand",
    "",
    `- Names the export of the game doesn't hold, tried in no class: ${notInExport.join(", ") || "none"}.`,
    `- Names Filtersmith's rules were written without, or items of the profile left out: ${leftOut.join(", ") || "none"}.`,
    `- Items whose blocks changed and that look the same in every state tried, one at a time${unseen.length > 0 ? ":" : ": none."}`,
    ...unseen,
    "",
  ].join("\n");
}
