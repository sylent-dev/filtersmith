import { describe, expect, it } from "vitest";
import { parseFilter } from "../parser/parse";
import { compareItems } from "./compare-items";
import type { GameItem } from "./game-items";

const KEY: GameItem = {
  class: "Pinnacle Keys",
  baseType: "Call of the Shadows",
  gear: false,
  dropLevel: 1,
  width: 1,
  height: 1,
  armour: 0,
  evasion: 0,
  energyShield: 0,
};
const BOOTS: GameItem = {
  ...KEY,
  class: "Boots",
  baseType: "Studded Boots",
  gear: true,
};

const show = (...lines: string[]) => ["Show", ...lines].join("\n\t");
const hide = (...lines: string[]) => ["Hide", ...lines].join("\n\t");
const compare = (
  former: string[],
  latter: string[],
  items: GameItem[] = [KEY],
) =>
  compareItems(
    parseFilter(former.join("\n\n") + "\n"),
    parseFilter(latter.join("\n\n") + "\n"),
    items,
  );
/** The changes as short lines: `Normal corrupted | areas 1 to 64 | shown → hidden`. */
const lines = (...given: Parameters<typeof compare>): string[] =>
  compare(...given).changes.map(({ rarity, state, except, areas, change }) =>
    [
      `${rarity} ${state}`.trim(),
      ...(except.length > 0 ? [`except ${except.join(", ")}`] : []),
      areas,
      change,
    ].join(" | "),
  );

const NAMED = 'BaseType == "Call of the Shadows"';

describe("compareItems", () => {
  it("says nothing of two files that are the same", () => {
    const file = [show(NAMED, "SetFontSize 45"), hide()];
    expect(compare(file, file, [KEY, BOOTS])).toEqual({
      changes: [],
      unseen: [],
    });
  });

  it("sees an item change because a block moved, none of its lines touched", () => {
    const keys = show('Class == "Pinnacle Keys"', "SetFontSize 45");
    const fragments = show(NAMED, "SetFontSize 40", "PlayEffect Purple Temp");
    expect(lines([keys, fragments], [fragments, keys])).toEqual([
      "Normal | every area | size 45 → 40, beam none → Purple Temp",
    ]);
  });

  it("sees an item shown, then hidden, and the reverse", () => {
    expect(lines([show(NAMED)], [hide(NAMED)])).toEqual([
      "Normal | every area | shown → hidden",
    ]);
    expect(lines([hide()], [show(NAMED), hide()])).toEqual([
      "Normal | every area | hidden → shown",
    ]);
  });

  it("leaves out the look of an item hidden in both files", () => {
    expect(compare([hide("SetFontSize 20")], [hide("SetFontSize 30")])).toEqual(
      {
        changes: [],
        unseen: [
          {
            item: "Call of the Shadows",
            class: "Pinnacle Keys",
            rarity: "Normal",
          },
        ],
      },
    );
  });

  it("gives the areas on both sides of each threshold", () => {
    expect(
      lines(
        [show("AreaLevel >= 65"), hide()],
        [show("AreaLevel > 75"), hide()],
      ),
    ).toEqual(["Normal | areas 65 to 75 | shown → hidden"]);
    expect(lines([show()], [show("AreaLevel <= 79"), hide()])).toEqual([
      "Normal | areas 80 and more | shown → hidden",
    ]);
    expect(lines([show()], [hide("ItemLevel 82"), show()])).toEqual([
      "Normal | area 82 | shown → hidden",
    ]);
    expect(lines([show()], [hide("AreaLevel >= 90"), show()])).toEqual([
      "Normal | areas 90 and more | shown → hidden",
    ]);
  });

  it("tries the sizes of a stack, for what stacks alone", () => {
    const former = [show()];
    const latter = [show("StackSize >= 30"), hide()];
    expect(lines(former, latter)).toEqual([
      "Normal | except stack of 30 and more | every area | shown → hidden",
    ]);
    expect(lines([hide()], [show("StackSize >= 30"), hide()])).toEqual([
      "Normal stack of 30 and more | every area | hidden → shown",
    ]);
    expect(lines([hide()], [show("StackSize >= 30"), hide()], [BOOTS])).toEqual(
      [],
    );
  });

  it("tries each rarity of a piece of gear, and the other states one at a time", () => {
    expect(lines([hide()], [show("Rarity Unique"), hide()], [BOOTS])).toEqual([
      "Unique | every area | hidden → shown",
    ]);
    const stateOf = (condition: string) =>
      lines([hide()], [show("Rarity Rare", condition), hide()], [BOOTS]).map(
        (line) => line.split(" | ")[0],
      );
    expect(stateOf("Quality > 20")).toEqual(["Rare quality 21 and more"]);
    expect(stateOf("Sockets 2")).toEqual(["Rare sockets 2"]);
    expect(stateOf("UnidentifiedItemTier >= 5")).toEqual([
      "Rare unidentified of tier 5 and more",
    ]);
    expect(stateOf("TwiceCorrupted True")).toEqual(["Rare corrupted twice"]);
    expect(stateOf("Mirrored True")).toEqual(["Rare mirrored"]);
    expect(stateOf("Identified True")).toEqual(["Rare identified"]);
    expect(stateOf("AnyEnchantment True")).toEqual(["Rare enchanted"]);
    expect(stateOf("AlwaysShow True")).toEqual(["Rare always shown"]);
    expect(stateOf(`HasExplicitMod >=1 "Hellion's" "of War"`)).toEqual([
      "Rare identified, Hellion's",
      "Rare identified, of War",
      "Rare identified, Hellion's + of War",
    ]);
    expect(stateOf(`HasExplicitMod >=2 "Hellion's" "of War"`)).toEqual([
      "Rare identified, Hellion's + of War",
    ]);
  });

  it("names the states a change of the plain item doesn't hold for, in few words", () => {
    const exceptOf = (...kept: string[]) =>
      lines(
        [show("Rarity Rare")],
        [...kept.map((line) => show("Rarity Rare", line)), hide("Rarity Rare")],
        [BOOTS],
      );
    // The ranges that follow one another are one; the state that changes too isn't named.
    expect(
      exceptOf("Quality > 20", "Quality 10", "Quality 11", "Sockets 2"),
    ).toEqual([
      "Rare | except quality 10 to 11, quality 21 and more, sockets 2 | every area | shown → hidden",
    ]);
    expect(exceptOf("Mirrored True", "Corrupted True")).toEqual([
      "Rare | except every other state | every area | shown → hidden",
    ]);
    expect(
      exceptOf(`HasExplicitMod >=1 "Hellion's" "of War"`, "Sockets 2"),
    ).toEqual([
      "Rare | except sockets 2, identified with any modifier tried | every area | shown → hidden",
    ]);
  });

  it("gives a state that changes otherwise a line of its own, and takes it out of the other", () => {
    expect(
      lines(
        [show("SetFontSize 45")],
        [show("StackSize >= 30", "SetFontSize 40"), hide()],
      ),
    ).toEqual([
      "Normal | except stack of 30 and more | every area | shown → hidden",
      "Normal stack of 30 and more | every area | size 45 → 40",
    ]);
    // It shares one of the two changes of the plain item: nothing of its own to say there.
    expect(
      lines(
        [show()],
        [hide("AreaLevel < 65"), show("Corrupted True"), hide()],
        [{ ...BOOTS, gear: false }],
      ),
    ).toEqual([
      "Normal | except corrupted | every area | shown → hidden",
      "Normal corrupted | areas 1 to 64 | shown → hidden",
    ]);
  });

  it("names the items whose blocks changed and that no state shows changed", () => {
    // Only a corrupted item of a quality of 21 sees it: two states at once.
    expect(
      compare(
        [show()],
        [hide("Rarity Magic", "Corrupted True", "Quality > 20"), show()],
        [BOOTS],
      ),
    ).toEqual({
      changes: [],
      unseen: [{ item: "Studded Boots", class: "Boots", rarity: "Magic" }],
    });
  });

  it("names them by rarity: one that changes doesn't silence another", () => {
    const { changes, unseen } = compare(
      [show()],
      [
        hide("Rarity Normal"),
        hide("Rarity Magic", "Corrupted True", "Quality > 20"),
        show(),
      ],
      [BOOTS],
    );
    expect(changes.map(({ rarity }) => rarity)).toEqual(["Normal"]);
    expect(unseen.map(({ rarity }) => rarity)).toEqual(["Magic"]);
  });

  it("tells the actions with no word of their own by their keyword", () => {
    expect(
      lines(
        [show("SetTextColor 1 2 3")],
        [show("SetTextColor 1 2 4", "DisableDropSound")],
      ),
    ).toEqual(["Normal | every area | DisableDropSound none → on, colours"]);
  });
});
