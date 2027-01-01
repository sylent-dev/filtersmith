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
  /** The names the filters write exactly and the export of the game doesn't hold. */
  readonly notInExport: readonly string[];
}

const KINDS: readonly (readonly [BlockChange["kind"], string])[] = [
  ["gone", "Gone"],
  ["new", "New"],
  ["moved", "Moved"],
  ["state", "Turned on or off"],
  ["line", "Lines changed"],
];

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

function itemsReport({ levels }: Comparison): string[] {
  const all = levels.map(({ name }) => name);
  let records = levels.flatMap(({ name, changes }) =>
    changes.map(({ item, class: itemClass, rarity, state, ...rest }) => ({
      ...rest,
      items: [`${item} (${itemClass})`],
      rarities: [rarity as string],
      states: [state],
      levels: [name],
    })),
  );
  for (const field of ["levels", "rarities", "states", "items"] as const)
    records = mergeBy(records, field);
  if (records.length === 0) return ["No item sees a change.", ""];
  const changes = [...new Set(records.map(({ change }) => change))];
  // What a player loses or gains comes first, then the looks.
  const first = ["shown → hidden", "hidden → shown"];
  changes.sort(
    (one, other) =>
      (first.includes(other) ? 1 : 0) - (first.includes(one) ? 1 : 0),
  );
  return changes.flatMap((change) => [
    `#### ${change}`,
    "",
    ...records
      .filter((record) => record.change === change)
      .map((record) => {
        const states = record.states.filter((state) => state !== "");
        const where = [
          among(record.rarities, RARITIES, "rarities"),
          ...(states.length > 0 ? [states.join(" or ")] : []),
          record.areas,
          among(record.levels, all, "loot levels"),
        ].join("; ");
        return `- ${where}: ${record.items.join(", ")}`;
      }),
    "",
  ]);
}

/** The report, in Markdown. */
export function writeReport(comparison: Comparison): string {
  const { title, profile, levels, notInExport } = comparison;
  const changed = new Set(
    levels.flatMap(({ changes }) =>
      changes.map(({ item, class: itemClass }) => `${item} (${itemClass})`),
    ),
  );
  const unseen = [...new Set(levels.flatMap((level) => level.unseen))].filter(
    (name) => !changed.has(name),
  );
  return [
    `## NeverSink ${title}`,
    "",
    "### The blocks of his 7 files",
    "",
    ...blocksReport(comparison),
    `### What the items see (${profile})`,
    "",
    "Plain items, then the states that change otherwise, tried one at a time.",
    "",
    ...itemsReport(comparison),
    "### To look at by hand",
    "",
    `- Names the export of the game doesn't hold, tried in no class: ${notInExport.join(", ") || "none"}.`,
    `- Items whose blocks changed and that look the same in every state tried, one at a time: ${unseen.join(", ") || "none"}.`,
    "",
  ].join("\n");
}
