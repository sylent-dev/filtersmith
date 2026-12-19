// The values of a tail: where a value ends, what a quote holds, what the comment takes, and the
// tails that give nothing; then the way back, from values to the tail NeverSink would write.
import { describe, expect, it } from "vitest";
import { readValues, writeValues, type Value } from "./values";

/** The values of a tail as written: quoted ones between quotes, so that both kinds show. */
function valuesOf(tail: string): string[] | undefined {
  return readValues(tail)?.map((value) =>
    value.quoted ? `"${value.text}"` : value.text,
  );
}

describe("readValues", () => {
  it("cuts the values at the white space", () => {
    expect(valuesOf(" 255 255 255 255")).toEqual(["255", "255", "255", "255"]);
    expect(valuesOf(" 0 Red Circle")).toEqual(["0", "Red", "Circle"]);
    expect(valuesOf("\t45")).toEqual(["45"]);
    expect(valuesOf("  \t 1 \t\t 300")).toEqual(["1", "300"]);
  });

  it("keeps a quoted value whole, without its quotes, and says it was quoted", () => {
    expect(readValues(' == "Incubators" "Stackable Currency"')).toEqual([
      { text: "==", quoted: false },
      { text: "Incubators", quoted: true },
      { text: "Stackable Currency", quoted: true },
    ]);
    // The space at the end of a piece of a name counts: the base has `BaseType "Liquid "`.
    expect(readValues(' "Liquid "')).toEqual([
      { text: "Liquid ", quoted: true },
    ]);
    expect(readValues(' "=="')).toEqual([{ text: "==", quoted: true }]);
    expect(readValues(' ""')).toEqual([{ text: "", quoted: true }]);
  });

  it("keeps the letters of a name as they are", () => {
    expect(
      valuesOf(' == "Mórrigan\'s Insight" "Thaumaturgic Flux (Level 10)"'),
    ).toEqual([
      "==",
      '"Mórrigan\'s Insight"',
      '"Thaumaturgic Flux (Level 10)"',
    ]);
  });

  it("cuts at spaces, tabs and carriage returns alone", () => {
    // An operator glued to its value is one value here, where the game reads two: the base
    // writes `HasExplicitMod >=1 "Hellion's"`.
    expect(valuesOf(' >=1 "Hellion\'s"')).toEqual([">=1", '"Hellion\'s"']);
    // Another white space (a no-break space, a form feed) is a letter of the value.
    expect(valuesOf(" 45\u00a0")).toEqual(["45\u00a0"]);
    expect(valuesOf(" 1\f2")).toEqual(["1\f2"]);
  });

  it("has no value when nothing follows the keyword", () => {
    expect(valuesOf("")).toEqual([]);
    expect(valuesOf("  \t")).toEqual([]);
    expect(valuesOf("\r")).toEqual([]);
  });

  it("leaves out the comment that ends the line", () => {
    expect(valuesOf(" 45 # the largest")).toEqual(["45"]);
    expect(valuesOf(" 45# the largest")).toEqual(["45"]);
    expect(valuesOf(' "Bows"#"Quivers"')).toEqual(['"Bows"']);
    expect(valuesOf(" # 45")).toEqual([]);
    expect(valuesOf("# 45")).toEqual([]);
    expect(valuesOf(' 45 # a "quote that never closes')).toEqual(["45"]);
    // A comment may hold what `.` doesn't match: a stray `\r`, a Unicode line separator.
    expect(valuesOf(" 45 # one\rtwo\u2028three")).toEqual(["45"]);
  });

  it("takes a carriage return for white space, as at the end of a line of a mixed file", () => {
    expect(valuesOf(" 45\r")).toEqual(["45"]);
    expect(valuesOf(' == "Bows"\r')).toEqual(["==", '"Bows"']);
    expect(valuesOf(" 255\r0 0")).toEqual(["255", "0", "0"]);
  });

  it.each([
    ["a quote that never closes", ' == "Bows'],
    ["a quote that never opens", ' == Bows"'],
    ["a lone quote", ' "'],
    ["two quoted values glued together", ' "Bows""Quivers"'],
    ["a quote glued to the end of a value", ' Bows"Quivers"'],
    ["a value glued to the end of a quote", ' "Bows"Quivers'],
    ["a # between quotes", ' "Orb #1"'],
    ["a value that no white space comes before", '"Bows"'],
    ["a value that no white space comes before", "45"],
  ])("gives nothing for %s", (_, tail) => {
    expect(readValues(tail)).toBeUndefined();
  });

  it("reads the same tail the same way twice", () => {
    // A pattern that kept a position between two calls would start where the last one ended.
    const tail = ' == "Bows" "Quivers"';
    expect(readValues(tail)).toEqual(readValues(tail));
    expect(readValues(' == "Bows')).toBeUndefined();
    expect(valuesOf(tail)).toEqual(["==", '"Bows"', '"Quivers"']);
  });
});

describe("writeValues", () => {
  const bare = (text: string): Value => ({ text, quoted: false });
  const quoted = (text: string): Value => ({ text, quoted: true });

  it("puts a space before each value", () => {
    expect(writeValues([bare("45")])).toBe(" 45");
    expect(writeValues([bare("0"), bare("Red"), bare("Circle")])).toBe(
      " 0 Red Circle",
    );
  });

  it("puts a value marked as quoted between quotes", () => {
    expect(
      writeValues([bare("=="), quoted("Bows"), quoted("Stackable Currency")]),
    ).toBe(' == "Bows" "Stackable Currency"');
    expect(writeValues([quoted("Liquid ")])).toBe(' "Liquid "');
    expect(writeValues([quoted("")])).toBe(' ""');
    expect(writeValues([quoted("==")])).toBe(' "=="');
  });

  it("writes nothing for no value: the tail of `Continue`", () => {
    expect(writeValues([])).toBe("");
  });

  it.each([
    [bare("45")],
    [bare("=="), quoted("Mórrigan's Insight"), quoted("Liquid ")],
    [bare(">=1"), quoted("Hellion's")],
    [quoted(""), bare("-1"), quoted("a\tb")],
    [],
  ])("writes a tail that reads back as the same values: %j", (...values) => {
    expect(readValues(writeValues(values))).toEqual(values);
  });

  it.each([
    ["a quote in a quoted value", quoted('Orb "of" Chance')],
    ["a # in a quoted value", quoted("Orb #1")],
    ["a line feed in a quoted value", quoted("Orb\nShow")],
    ["a carriage return in a quoted value", quoted("Orb\r")],
    ["an empty bare value", bare("")],
    ["a space in a bare value", bare("Stackable Currency")],
    ["a tab in a bare value", bare("0\tRed")],
    ["a line feed in a bare value", bare("45\nHide")],
    ["a carriage return in a bare value", bare("45\r")],
    ["a quote in a bare value", bare('"Bows"')],
    ["a # in a bare value", bare("45#")],
  ])("refuses %s", (_, value) => {
    // Written anyway, each of these would read back as other values, or as another line.
    expect(() => writeValues([bare("1"), value])).toThrow(RangeError);
  });
});
