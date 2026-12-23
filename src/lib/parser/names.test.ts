// The names of the `Class` and `BaseType` conditions, and the list of the exact names of a file.
import { describe, expect, it } from "vitest";
import { listNames, listNamesRead, NAME_OPERATORS, readNames } from "./names";
import { parseFilter } from "./parse";

describe("readNames", () => {
  it("reads the exact names of a condition", () => {
    expect(readNames(' == "Incubators" "Stackable Currency"')).toEqual({
      operator: "==",
      names: ["Incubators", "Stackable Currency"],
    });
    expect(readNames(' == "Gold"')).toEqual({
      operator: "==",
      names: ["Gold"],
    });
  });

  it("reads a condition without an operator: pieces of names, their spaces kept", () => {
    expect(readNames(' "Liquid "')).toEqual({
      operator: undefined,
      names: ["Liquid "],
    });
    expect(readNames(' "Map Fragments" "Tablet"')).toEqual({
      operator: undefined,
      names: ["Map Fragments", "Tablet"],
    });
  });

  it("takes the four operators that compare a name", () => {
    expect([...NAME_OPERATORS].sort()).toEqual(["!", "!=", "=", "=="]);
  });

  it.each(NAME_OPERATORS)("reads the operator %s", (operator) => {
    expect(readNames(` ${operator} "Bows"`)).toEqual({
      operator,
      names: ["Bows"],
    });
  });

  it("reads a name written without quotes, as the reference does", () => {
    expect(readNames(" Currency")).toEqual({
      operator: undefined,
      names: ["Currency"],
    });
    expect(readNames(' == Bows "Quivers"')).toEqual({
      operator: "==",
      names: ["Bows", "Quivers"],
    });
  });

  it("keeps the letters of a name as they are", () => {
    expect(
      readNames(' == "Mórrigan\'s Insight" "Thaumaturgic Flux (Level 10)"')
        ?.names,
    ).toEqual(["Mórrigan's Insight", "Thaumaturgic Flux (Level 10)"]);
  });

  it("reads a name between quotes that looks like an operator as a name", () => {
    expect(readNames(' "==" "Bows"')).toEqual({
      operator: undefined,
      names: ["==", "Bows"],
    });
  });

  it("reads the names whatever surrounds them", () => {
    const names = { operator: "==", names: ["Bows", "Quivers"] };
    expect(readNames('\t==\t"Bows"\t"Quivers"')).toEqual(names);
    expect(readNames('  ==  "Bows"  "Quivers"  ')).toEqual(names);
    expect(readNames(' == "Bows" "Quivers" # "Spears"')).toEqual(names);
    expect(readNames(' == "Bows" "Quivers"\r')).toEqual(names);
  });

  it.each([
    ["no name", ""],
    ["an operator alone", " =="],
    ["a comment alone", ' # == "Bows"'],
    ["an operator for numbers", ' >= "Bows"'],
    ["an operator for numbers", ' < "Bows"'],
    ["an operator the game doesn't have", ' === "Bows"'],
    ["an operator the game doesn't have", ' !== "Bows"'],
    ["two operators", ' == == "Bows"'],
    ["an operator after a name", ' "Bows" == "Quivers"'],
    ["an operator at the end", ' == "Bows" !'],
    ["an operator glued to the name", ' =="Bows"'],
    ["an operator glued to the name", " ==Bows"],
    ["an operator glued to the name", " !Bows"],
    ["an operator glued to the name", " !=Bows Quivers"],
    ["an operator glued to the name", ' == "Quivers" ==Bows'],
    ["an operator glued to a number", " >=5"],
    ["an operator glued to the end of a name", " == Bows=="],
    ["an operator sign in a name without quotes", " == Bo<ws"],
    ["an empty name", ' == ""'],
    ["an empty name among others", ' == "Bows" "" "Quivers"'],
    ["a quote that never closes", ' == "Bows" "Quivers'],
  ])("gives nothing for %s: %j", (_, tail) => {
    expect(readNames(tail)).toBeUndefined();
  });
});

describe("listNames", () => {
  /** The names of a text, as sorted arrays. */
  function namesOf(lines: string[]) {
    const { classes, baseTypes } = listNames(parseFilter(lines.join("\n")));
    return { classes: [...classes].sort(), baseTypes: [...baseTypes].sort() };
  }

  it("lists the exact names of the blocks, each one once", () => {
    // Three blocks of 3-strict.filter, their lists of names and their actions shortened.
    expect(
      namesOf([
        "Show # %H8 $type->currency $tier->a !currency_a",
        '\tClass == "Incubators" "Stackable Currency"',
        '\tBaseType == "Architect\'s Orb" "Orb of Annulment"',
        "\tSetFontSize 45",
        "",
        "Show # %H7 $type->currency $tier->b !currency_b",
        '\tClass == "Incubators" "Stackable Currency"',
        '\tBaseType == "Chaos Orb" "Gemcutter\'s Prism"',
        "\tSetFontSize 42",
        "",
        "Show # %D5 $type->gold $tier->stack1 !gold_pilemedium",
        "\tStackSize >= 650",
        '\tBaseType == "Gold"',
        "\tSetTextColor 255 255 255 255",
        "",
      ]),
    ).toEqual({
      classes: ["Incubators", "Stackable Currency"],
      baseTypes: [
        "Architect's Orb",
        "Chaos Orb",
        "Gemcutter's Prism",
        "Gold",
        "Orb of Annulment",
      ],
    });
  });

  it("leaves out the pieces of names: a condition without ==", () => {
    // 3-strict.filter: the liquid emotions, then the fragments not known yet, their actions
    // shortened.
    expect(
      namesOf([
        "Show # $type->currency->emotions $tier->restex !utility_unknownitem",
        '\tClass == "Stackable Currency"',
        '\tBaseType "Liquid "',
        "\tSetFontSize 45",
        "",
        "Show # $type->fragments->generic $tier->restex !utility_unknownitem",
        '\tClass "Map Fragments" "Tablet"',
        "\tSetFontSize 45",
        "",
      ]),
    ).toEqual({ classes: ["Stackable Currency"], baseTypes: [] });
  });

  it("lists the names of a block turned off", () => {
    // Adapted from 3-strict.filter: a `Class` line added, the other lines shortened.
    expect(
      namesOf([
        "#Show # %D2 $type->chancing $tier->chanceany !itemproperty_bchancing",
        "#\tRarity Normal",
        '#\tClass == "Charms"',
        '#\tBaseType == "Silver Charm"',
        "#\tSetFontSize 40",
        "",
      ]),
    ).toEqual({ classes: ["Charms"], baseTypes: ["Silver Charm"] });
  });

  it("leaves out the names of a condition that isn't an exact match, or isn't read", () => {
    expect(
      namesOf([
        "Show",
        '\tClass != "Bows"',
        '\tClass ! "Quivers"',
        '\tClass = "Tablet"',
        "\tClass ==Daggers",
        '\tClass == "Spears" "Wands',
        '\tBaseType >= "Gold"',
        '\tRarity == "Rare"',
        '\tHasExplicitMod == "Veil"',
        "",
      ]),
    ).toEqual({ classes: [], baseTypes: [] });
  });

  it("keeps an exact name as written, the spaces at its ends too", () => {
    expect(
      namesOf(["Show", '\tBaseType == "Gold " " Gold" "Gold"', ""]),
    ).toEqual({
      classes: [],
      baseTypes: [" Gold", "Gold", "Gold "],
    });
  });

  it("leaves out the names written outside the blocks", () => {
    expect(
      namesOf([
        '# Class == "Bows"',
        "",
        '\tClass == "Quivers"',
        'Show # $type->gold $tier->any class == "rings"',
        '\tBaseType == "Gold"',
        "",
        '#\tClass == "Spears"',
      ]),
    ).toEqual({ classes: [], baseTypes: ["Gold"] });
  });
});

describe("listNamesRead", () => {
  it("lists the exact names of the blocks turned on alone", () => {
    const file = parseFilter(
      [
        "#Show # $type->chancing $tier->chanceany",
        '#\tClass == "Charms"',
        '#\tBaseType == "Silver Charm" "Gold"',
        "",
        "Show # $type->gold $tier->stack1",
        '\tBaseType == "Gold"',
        "",
      ].join("\n"),
    );
    expect(listNamesRead(file)).toEqual({
      classes: new Set(),
      baseTypes: new Set(["Gold"]),
    });
  });
});
