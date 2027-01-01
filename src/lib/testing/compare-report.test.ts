import { describe, expect, it } from "vitest";
import type { ItemChange } from "./compare-items";
import { writeReport, type Comparison } from "./compare-report";

const NOTHING: Comparison = {
  title: "1.0.3 → 1.0.3a",
  profile: "the suggested answers",
  files: ["soft", "strict"].map((name) => ({ name, changes: [] })),
  levels: ["soft", "strict"].map((name) => ({ name, changes: [], unseen: [] })),
  notInExport: [],
  leftOut: [],
};
const BOOTS: ItemChange = {
  item: "Studded Boots",
  class: "Boots",
  rarity: "Unique",
  state: "",
  except: [],
  areas: "every area",
  change: "size 45 → 40",
};
const linesOf = (comparison: Partial<Comparison>): string[] =>
  writeReport({ ...NOTHING, ...comparison })
    .split("\n")
    .filter((line) => /^( *- |####)/.test(line));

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

  it("keeps the plain item beside a state that sees the same change", () => {
    expect(
      linesOf({
        levels: [
          {
            name: "soft",
            changes: [BOOTS, { ...BOOTS, state: "corrupted" }],
            unseen: [],
          },
          { name: "strict", changes: [], unseen: [] },
        ],
      })[1],
    ).toBe(
      "- Unique; plain or corrupted; every area; soft: Studded Boots (Boots)",
    );
  });

  it("names the states a change doesn't hold for, and says when they aren't those of every item", () => {
    const lineOf = (...excepts: string[][]) =>
      linesOf({
        levels: [
          {
            name: "soft",
            changes: excepts.map((except, index) => ({
              ...BOOTS,
              item: `Boots ${index}`,
              except,
            })),
            unseen: [],
          },
          { name: "strict", changes: [], unseen: [] },
        ],
      })[1];
    expect(lineOf(["corrupted", "mirrored"], ["corrupted", "mirrored"])).toBe(
      "- Unique; except corrupted or mirrored; every area; soft: Boots 0 (Boots), Boots 1 (Boots)",
    );
    expect(lineOf(["corrupted"], ["corrupted", "mirrored"], [])).toBe(
      "- Unique; except for some: corrupted, mirrored; every area; soft: Boots 0 (Boots), Boots 1 (Boots), Boots 2 (Boots)",
    );
  });

  it("names what to look at by hand, even an item another level shows changed", () => {
    const ring = {
      item: "Iron Ring",
      class: "Rings",
      rarity: "Magic",
    } as const;
    const boots = {
      item: "Studded Boots",
      class: "Boots",
      rarity: "Unique",
    } as const;
    expect(
      linesOf({
        notInExport: ["Fist of Kalguur", "Wombgifts (a class)"],
        leftOut: ["Mirror of Kalandra (1.0.3a)"],
        levels: [
          { name: "soft", changes: [BOOTS], unseen: [ring] },
          { name: "strict", changes: [], unseen: [ring, boots] },
        ],
      }).slice(-5),
    ).toEqual([
      "- Names the export of the game doesn't hold, tried in no class: Fist of Kalguur, Wombgifts (a class).",
      "- Names Filtersmith's rules were written without, or items of the profile left out: Mirror of Kalandra (1.0.3a).",
      "- Items whose blocks changed and that look the same in every state tried, one at a time:",
      "  - Magic; all 2 loot levels: Iron Ring (Rings)",
      "  - Unique; strict: Studded Boots (Boots)",
    ]);
    expect(linesOf({}).slice(-3).join("\n")).toMatch(
      /class: none\.\n.*out: none\.\n.*time: none\.$/,
    );
  });
});
