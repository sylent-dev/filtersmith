import { describe, expect, it } from "vitest";
import type { ItemChange } from "./compare-items";
import { writeReport, type Comparison } from "./compare-report";

const NOTHING: Comparison = {
  title: "1.0.3 → 1.0.3a",
  profile: "the suggested answers",
  files: ["soft", "strict"].map((name) => ({ name, changes: [] })),
  levels: ["soft", "strict"].map((name) => ({ name, changes: [], unseen: [] })),
  notInExport: [],
};
const BOOTS: ItemChange = {
  item: "Studded Boots",
  class: "Boots",
  rarity: "Unique",
  state: "",
  areas: "every area",
  change: "size 45 → 40",
};
const linesOf = (comparison: Partial<Comparison>): string[] =>
  writeReport({ ...NOTHING, ...comparison })
    .split("\n")
    .filter((line) => /^(- |####)/.test(line));

describe("writeReport", () => {
  it("says that nothing changed", () => {
    const report = writeReport(NOTHING);
    expect(report).toContain("## NeverSink 1.0.3 → 1.0.3a\n");
    expect(report).toContain("\nNo block changed.\n");
    expect(report).toContain("\nNo item sees a change.\n");
  });

  it("writes a change of every file once, and names the files of the others", () => {
    const change = { kind: "line", block: "gold a" } as const;
    expect(
      linesOf({
        files: [
          { name: "soft", changes: [{ ...change, detail: "one" }] },
          {
            name: "strict",
            changes: [
              { ...change, detail: "one" },
              { ...change, detail: "two" },
            ],
          },
        ],
      }).slice(0, 3),
    ).toEqual([
      "#### Lines changed (1)",
      "- `gold a`: one",
      "- `gold a`: two (strict)",
    ]);
  });

  it("writes the same change of several items, rarities and levels once", () => {
    const changes = (["Magic", "Rare"] as const).flatMap((rarity) =>
      ["Studded Boots", "Iron Boots"].map((item) => ({
        ...BOOTS,
        item,
        rarity,
      })),
    );
    expect(
      linesOf({
        levels: [
          { name: "soft", changes, unseen: [] },
          { name: "strict", changes, unseen: [] },
        ],
      }).slice(0, 2),
    ).toEqual([
      "#### size 45 → 40",
      "- Magic, Rare; every area; all 2 loot levels: Studded Boots (Boots), Iron Boots (Boots)",
    ]);
  });

  it("starts with what is hidden or shown, and names the state", () => {
    expect(
      linesOf({
        levels: [
          {
            name: "soft",
            changes: [
              BOOTS,
              { ...BOOTS, state: "corrupted", change: "shown → hidden" },
            ],
            unseen: [],
          },
          { name: "strict", changes: [], unseen: [] },
        ],
      }).slice(0, 4),
    ).toEqual([
      "#### shown → hidden",
      "- Unique; corrupted; every area; soft: Studded Boots (Boots)",
      "#### size 45 → 40",
      "- Unique; every area; soft: Studded Boots (Boots)",
    ]);
  });

  it("names what to look at by hand, but for an item another level shows changed", () => {
    expect(
      linesOf({
        notInExport: ["Fist of Kalguur"],
        levels: [
          { name: "soft", changes: [BOOTS], unseen: ["Iron Ring (Rings)"] },
          { name: "strict", changes: [], unseen: ["Studded Boots (Boots)"] },
        ],
      }).slice(-2),
    ).toEqual([
      "- Names the export of the game doesn't hold, tried in no class: Fist of Kalguur.",
      "- Items whose blocks changed and that look the same in every state tried, one at a time: Iron Ring (Rings).",
    ]);
  });
});
