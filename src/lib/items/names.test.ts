// The names of the bases as the page writes them, on the committed table.
import { describe, expect, it } from "vitest";
import { basesNamed, readBaseTable } from "./bases";
import data from "./exiled-exchange-2/bases.json";
import { inEnglish, namesAmong, namesIn } from "./names";
import type { BaseTableData } from "./table";

const TABLE = readBaseTable(data as unknown as BaseTableData);
const ENGLISH = [...new Set(TABLE.en.values())].flatMap(({ bases }) =>
  bases.map((base) => base.english),
);

describe("the names in French", () => {
  const namesOf = namesIn(TABLE, "fr");

  it("are those the game gives", () => {
    expect(namesOf(["Gothic Quarterstaff"])).toEqual([
      "Bâton de combat gothique",
    ]);
    expect(namesOf(["Falconer's Jacket"])).toEqual(["Veste de fauconnier"]);
    // Written the same in both languages.
    expect(namesOf(["Claymore"])).toEqual(["Claymore"]);
  });

  it("write once the name of two bases, for an item of both", () => {
    const both = ["Chain Vestments", "Mail Vestments"];
    expect(namesOf(both)).toEqual(["Habits en mailles"]);
    expect(namesOf(both.toReversed())).toEqual(["Habits en mailles"]);
  });

  it("say which of its two bases an item is of, when it is of one alone", () => {
    expect(namesOf(["Mail Vestments"])).toEqual([
      "Habits en mailles (Mail Vestments)",
    ]);
  });

  it("keep two names for two bases that have each their own", () => {
    expect(namesOf(["Ruby Ring", "Greatsword"])).toEqual([
      "Bague de rubis",
      "Espadon",
    ]);
  });

  it("write both names of a base that has two, which the filter can't tell apart", () => {
    expect(namesOf(["Runeforged Gladiatorial Helm"])).toEqual([
      "Casque cassis runeforgé",
      "Casque de gladiateur runeforgé",
    ]);
    expect(namesOf(["Runeforged Fur Plate"])).toEqual([
      "Plastron en fourrure runeforgé",
      "Plastron en fourrure runeforgée",
    ]);
  });

  it("leave its English name to a base the table doesn't have", () => {
    expect(namesOf(["Patched Ring"])).toEqual(["Patched Ring"]);
  });

  it("read a base whatever its capitals, as the rules do", () => {
    expect(namesOf(["ruby ring"])).toEqual(["Bague de rubis"]);
  });

  it("tell every base of the table from the others", () => {
    const names = ENGLISH.flatMap((english) =>
      namesOf([english]).map((name) => ({ name, english })),
    );
    expect(new Set(names.map(({ name }) => name)).size).toBe(names.length);
    // Each one is a name a French client copies, but for what tells the bases of one name apart.
    const wrong = names.filter(({ name, english }) => {
      const copied = name.replace(` (${english})`, "");
      const read = basesNamed(TABLE, "fr", copied);
      return !read.some((base) => base.english === english);
    });
    expect(wrong).toEqual([]);
  });
});

describe("the names in English", () => {
  it("are those of the bases", () => {
    const namesOf = namesIn(TABLE, "en");
    for (const english of ENGLISH)
      expect(namesOf([english])).toEqual([english]);
    const both = ["Chain Vestments", "Mail Vestments"];
    expect(namesOf(both)).toEqual(both);
    expect(inEnglish(both)).toEqual(both);
  });
});

describe("the names given one by one", () => {
  it("leave their English name to the other bases", () => {
    const namesOf = namesAmong({ "Ruby Ring": "Bague de rubis" });
    expect(namesOf(["Ruby Ring", "Greatsword", "constructor"])).toEqual([
      "Bague de rubis",
      "Greatsword",
      "constructor",
    ]);
  });
});
