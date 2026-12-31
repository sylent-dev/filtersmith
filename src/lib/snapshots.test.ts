// Snapshots of the file generated for a few typical profiles (specs.md, Tests): a change of the
// code that changes what a player downloads shows in the pull request, as a difference of
// src/lib/snapshots/, to read before it is accepted (`npx vitest run -u` writes them again).
//
// A snapshot holds Filtersmith's header and its blocks alone, each followed by the header line
// of NeverSink's block it stands in front of: the rest of the file is NeverSink's with a theme,
// which the tests of the rules and of the themes hold on the 7 files (the file without
// Filtersmith's blocks is the themed file, entry for entry). The whole files would weigh 2 MB a
// profile, and their differences couldn't be read.
//
// The header holds the version of package.json: the snapshots are written again at each release.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generateFilter } from "./generate";
import { readBaseTable } from "./items/bases";
import data from "./items/exiled-exchange-2/bases.json";
import type { BaseTableData } from "./items/table";
import { parseFilter } from "./parser/parse";
import type { Block, Entry } from "./parser/syntax";
import { writeFilter } from "./parser/write";
import { DEFAULT_PROFILE, type Profile } from "./profile/profile";
import { isOwnBlock } from "./rules/own";
import {
  baseFileOf,
  LOOT_LEVELS,
  severityFor,
  type LootLevel,
} from "./severity";

/**
 * The day written in the header of every snapshot. The header writes the day of the local
 * calendar: noon of a local date is the same day in every time zone.
 */
const DATE = new Date(2026, 11, 22, 12);

/** The table of the bases the items are checked against. */
const table = readBaseTable(data as unknown as BaseTableData);

interface Snapshot {
  /** The name of its file in src/lib/snapshots/, with no extension. */
  readonly name: string;
  readonly profile: Profile;
  /** The loot levels it is generated at. */
  readonly levels: readonly LootLevel[];
}

/**
 * The typical profiles: each answer of questions 5 to 7 in one of them at least, each theme in
 * one, and the loot levels where their rules write the most.
 */
const SNAPSHOTS: readonly Snapshot[] = [
  {
    // A visitor who downloads at once: six blocks of Filtersmith's, the scrolls and the currency of
    // quality at the level suggested for each file.
    name: "suggested-answers",
    profile: DEFAULT_PROFILE,
    levels: LOOT_LEVELS,
  },
  {
    // A ranger in trade who doesn't craft, hides the scrolls and has the prisms shown large, on
    // the largest file of a build, with items of each kind of block: a rare, a unique, a currency, a runeforged base.
    name: "ranger-trade-no-craft",
    profile: {
      ...DEFAULT_PROFILE,
      classes: ["ranger"],
      weapons: ["bow", "quiver"],
      defences: ["evasion"],
      craft: false,
      currencies: {
        "scroll-of-wisdom": "hidden",
        "gemcutters-prism": "imposing",
      },
      theme: "grimoire",
      items: [
        { bases: ["Gemini Bow"], rarity: "rare" },
        { bases: ["Gothic Quarterstaff"], rarity: "unique" },
        { bases: ["Omen of Chance"], rarity: "currency" },
        { bases: ["Runeforged Divine Crown"], rarity: "normal-magic" },
      ],
    },
    levels: ["regular"],
  },
  {
    // A warrior in SSF who shows the scrolls, where SSF writes its shards and its rares.
    name: "warrior-ssf",
    profile: {
      ...DEFAULT_PROFILE,
      classes: ["warrior"],
      weapons: ["two-hand-mace"],
      defences: ["armour"],
      economy: "ssf",
      currencies: { "scroll-of-wisdom": "shown" },
      theme: "ink-and-vellum",
    },
    levels: ["semi-strict"],
  },
  {
    // A monk in SSF at Filtersmith's own level, where the tier 5 of the build alone is shown more.
    name: "monk-pinnacle-strict",
    profile: {
      ...DEFAULT_PROFILE,
      classes: ["monk"],
      weapons: ["quarterstaff"],
      defences: ["evasion-energy-shield"],
      economy: "ssf",
    },
    levels: ["pinnacle-strict"],
  },
];

const read = (level: LootLevel): string =>
  readFileSync(
    new URL(`base/${baseFileOf(severityFor(level))}`, import.meta.url),
    "utf8",
  );

const textOf = (entries: readonly Entry[]): string =>
  writeFilter({ lineEnd: "\n", endsWithLineEnd: false, entries });

/**
 * Filtersmith's header of the first file, then its blocks of each file, each with the block it stands
 * before, after what its header says otherwise.
 */
function snapshotOf({ profile, levels }: Snapshot): string {
  const parts: string[] = [];
  let header: string | undefined;
  for (const level of levels) {
    const base = read(level);
    const { text, leftOut, itemsLeftOut } = generateFilter({
      base,
      level,
      profile,
      date: DATE,
      table,
    });
    expect(leftOut, level).toEqual([]);
    expect(itemsLeftOut, level).toEqual([]);
    const entries = parseFilter(text).entries;
    // The header stands before NeverSink's file, which starts with the three lines of his title.
    const title = textOf(parseFilter(base).entries.slice(0, 3));
    const headerLength = entries.findIndex(
      (_, index) => textOf(entries.slice(index, index + 3)) === title,
    );
    expect(headerLength, level).toBeGreaterThan(0);
    const own = entries.filter(isOwnBlock).length;
    const ownHeader = textOf(entries.slice(0, headerLength));
    if (header === undefined) header = ownHeader;
    parts.push(
      `#### ${LOOT_LEVELS.indexOf(level)}-${level}: blocks of Filtersmith's: ${own}`,
    );
    // The header says what each file holds, which follows its loot level.
    const first = header.split("\n");
    const others = ownHeader
      .split("\n")
      .filter((line) => !first.includes(line));
    if (others.length > 0)
      parts.push(
        "#### lines of its header the first file doesn't have:",
        ...others,
      );
    for (const [index, entry] of entries.entries()) {
      if (!isOwnBlock(entry)) continue;
      const next = entries
        .slice(index + 1)
        .find((one): one is Block => one.kind === "block" && !isOwnBlock(one));
      parts.push(
        textOf([entry]),
        `#### in front of: ${next ? `${next.disabled ? "#" : ""}${next.keyword}${next.tail}` : "the end of the file"}`,
      );
    }
  }
  return [header, ...parts, ""].join("\n");
}

describe("the snapshots of typical profiles", () => {
  it.each(SNAPSHOTS.map((snapshot) => [snapshot.name, snapshot] as const))(
    "%s",
    async (name, snapshot) => {
      await expect(snapshotOf(snapshot)).toMatchFileSnapshot(
        `snapshots/${name}.filter`,
      );
    },
  );
});
