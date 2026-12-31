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
import { severityOf } from "./testing/neversink";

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
  /** The files of the base it is generated from, by their name in src/lib/base/. */
  readonly severities: readonly string[];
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
    severities: [
      "0-soft",
      "1-regular",
      "2-semi-strict",
      "3-strict",
      "4-very-strict",
      "5-uber-strict",
      "6-uber-plus-strict",
    ],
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
    severities: ["1-regular"],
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
    severities: ["2-semi-strict"],
  },
];

const read = (severity: string): string =>
  readFileSync(new URL(`base/${severity}.filter`, import.meta.url), "utf8");

const textOf = (entries: readonly Entry[]): string =>
  writeFilter({ lineEnd: "\n", endsWithLineEnd: false, entries });

/**
 * Filtersmith's header of the first file, then its blocks of each file, each with the block it stands
 * before, after what its header says otherwise.
 */
function snapshotOf({ profile, severities }: Snapshot): string {
  const parts: string[] = [];
  let header: string | undefined;
  for (const severity of severities) {
    const base = read(severity);
    const { text, leftOut, itemsLeftOut } = generateFilter({
      base,
      severity: severityOf(`${severity}.filter`),
      profile,
      date: DATE,
      table,
    });
    expect(leftOut, severity).toEqual([]);
    expect(itemsLeftOut, severity).toEqual([]);
    const entries = parseFilter(text).entries;
    // The header stands before NeverSink's file, which starts with the three lines of his title.
    const title = textOf(parseFilter(base).entries.slice(0, 3));
    const headerLength = entries.findIndex(
      (_, index) => textOf(entries.slice(index, index + 3)) === title,
    );
    expect(headerLength, severity).toBeGreaterThan(0);
    const own = entries.filter(isOwnBlock).length;
    const ownHeader = textOf(entries.slice(0, headerLength));
    if (header === undefined) header = ownHeader;
    parts.push(`#### ${severity}: blocks of Filtersmith's: ${own}`);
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
