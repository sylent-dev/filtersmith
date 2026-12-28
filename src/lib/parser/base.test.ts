// The parser on NeverSink's base (src/lib/base/): each of the 7 files comes back byte for byte,
// nothing in it is left not understood, its tree has the shape NeverSink writes, and every marker,
// style action and name in it is read as written. Run again after every update of the base
// (`npm run update:neversink`): a keyword or a value NeverSink starts using, or a block written
// another way, shows up here.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import version from "../base/version.json";
import { readMarkers } from "./markers";
import { listNames, readNames } from "./names";
import { parseFilter } from "./parse";
import { readRarities } from "./rarity";
import {
  colourValues,
  fontSizeValues,
  isStyleKeyword,
  minimapIconValues,
  playEffectValues,
  readColour,
  readFontSize,
  readMinimapIcon,
  readPlayEffect,
  STYLE_KEYWORDS,
  type StyleKeyword,
} from "./style";
import type { FilterFile } from "./syntax";
import { writeValues, type Value } from "./values";
import { writeFilter } from "./write";

const files = Object.keys(version.files);

function read(name: string): Buffer {
  return readFileSync(new URL(`../base/${name}`, import.meta.url));
}

/**
 * Each style action read, then written back by the code that writes the lines of the theme: the
 * way NeverSink writes it, a space before each value, and nothing else. A line that isn't read,
 * or is read as another value, doesn't come back as its tail.
 */
const STYLE_WRITTEN_BACK: Record<
  StyleKeyword,
  (tail: string) => string | undefined
> = {
  SetFontSize: (tail) => writtenBack(readFontSize(tail), fontSizeValues),
  SetTextColor: (tail) => writtenBack(readColour(tail), colourValues),
  SetBorderColor: (tail) => writtenBack(readColour(tail), colourValues),
  SetBackgroundColor: (tail) => writtenBack(readColour(tail), colourValues),
  PlayEffect: (tail) => writtenBack(readPlayEffect(tail), playEffectValues),
  MinimapIcon: (tail) => writtenBack(readMinimapIcon(tail), minimapIconValues),
};

function writtenBack<Read>(
  read: Read | undefined,
  valuesOf: (read: Read) => readonly Value[],
): string | undefined {
  return read === undefined ? undefined : writeValues(valuesOf(read));
}

/** The exact names of a file, as sorted arrays: two files are compared name by name. */
function sortedNames(file: FilterFile) {
  const { classes, baseTypes } = listNames(file);
  return { classes: [...classes].sort(), baseTypes: [...baseTypes].sort() };
}

/** The names of the softest file, which turns the most blocks on. */
const softest = parseFilter(read(files[0]).toString("utf8"));

/** The lines of a text that match a pattern: the count the parser must agree with. */
function count(text: string, pattern: RegExp): number {
  return text.split("\n").filter((line) => pattern.test(line)).length;
}

it("covers the 7 severities", () => {
  expect(files).toHaveLength(7);
});

describe.each(files)("%s", (name) => {
  const bytes = read(name);
  const text = bytes.toString("utf8");
  const file = parseFilter(text);
  const blocks = file.entries.filter((entry) => entry.kind === "block");
  const rules = blocks.flatMap((block) => block.lines);

  it("comes back byte for byte", () => {
    // Compared as bytes: a file that isn't valid UTF-8 would differ once decoded and encoded.
    expect(Buffer.from(writeFilter(file), "utf8").equals(bytes)).toBe(true);
  });

  it("has no line the parser doesn't understand", () => {
    // A line listed here has a keyword missing from syntax.ts (add it to the conditions or to
    // the actions, from the official reference), or a rule that no block owns.
    expect(file.entries.filter((entry) => entry.kind === "unknown")).toEqual(
      [],
    );
  });

  it("has a block for each header, each rule in a block, and each section title", () => {
    // Counted on the text, without the parser: a file read as comments alone would also come
    // back byte for byte.
    expect(blocks).toHaveLength(count(text, /^#?(Show|Hide)\b/));
    expect(blocks.filter((block) => block.disabled)).toHaveLength(
      count(text, /^#(Show|Hide)\b/),
    );
    expect(rules).toHaveLength(count(text, /^#?\t/));
    expect(
      file.entries.filter((entry) => entry.kind === "section"),
    ).toHaveLength(count(text, /^#\s*\[+\d+\]+/));
  });

  it("has blocks of the shape NeverSink writes", () => {
    // Equal counts don't prove that each line is in its place: two mistakes may cancel out. A
    // comment read as a block or as a rule, or a rule left out of its block, breaks one of
    // these, and the line shows in the failure.
    expect(blocks.filter((block) => block.lines.length === 0)).toEqual([]);
    expect(rules.filter((rule) => rule.indent !== "\t")).toEqual([]);
    // specs.md, Structure of a block: a block ends with an empty line.
    const afterBlocks = file.entries.filter(
      (_, index) => file.entries[index - 1]?.kind === "block",
    );
    expect(afterBlocks.filter((entry) => entry.kind !== "empty")).toEqual([]);
    // No block writes a style action twice: nothing has to choose between two sizes.
    const twice = blocks.filter((block) => {
      const styles = block.lines.filter((line) => isStyleKeyword(line.keyword));
      return new Set(styles.map((line) => line.keyword)).size !== styles.length;
    });
    expect(twice).toEqual([]);
  });

  it("ends its lines with a line feed, with no carriage return anywhere", () => {
    expect(file).toMatchObject({ lineEnd: "\n", endsWithLineEnd: true });
    expect(text).not.toContain("\r");
  });

  it("has a category and a tier on every header, and every marker read as written", () => {
    // The theme finds its row from them (specs.md, Structure of a block).
    const unsorted = blocks.filter((block) => {
      const { type, tier } = readMarkers(block.tail);
      return type === undefined || tier === undefined;
    });
    expect(unsorted).toEqual([]);

    // The words of a header that start with the sign of a marker, taken from the text without
    // the reader: the markers read, written back in NeverSink's order, must be these words. A
    // marker of a new shape, a marker written twice or a new sign shows here.
    const misread = blocks.filter((block) => {
      const words = block.tail.split(" ").filter((word) => /^[%$!]/.test(word));
      const { internal, type, tier, style } = readMarkers(block.tail);
      const written = [
        internal === undefined ? [] : `%${internal}`,
        type === undefined ? [] : `$type->${type.join("->")}`,
        tier === undefined ? [] : `$tier->${tier}`,
        style === undefined ? [] : `!${style}`,
      ].flat();
      return written.join(" ") !== words.join(" ");
    });
    expect(misread).toEqual([]);

    // And as many markers as signs: a marker glued behind a word or between quotes, which the
    // words above don't show, is a sign that no marker accounts for.
    const stray = blocks.filter((block) => {
      const signs = block.tail.match(/[%$!]/g) ?? [];
      const markers = Object.values(readMarkers(block.tail));
      return (
        signs.length !== markers.filter((marker) => marker !== undefined).length
      );
    });
    expect(stray).toEqual([]);
  });

  it("gives each block its own category and tier", () => {
    // The pair names a block: no two blocks of a file share it.
    const pairs = blocks.map((block) => {
      const { type, tier } = readMarkers(block.tail);
      return `$type->${type?.join("->")} $tier->${tier}`;
    });
    expect(
      pairs.filter((pair, index) => pairs.indexOf(pair) !== index),
    ).toEqual([]);
  });

  it("reads every style action, each value as written", () => {
    // Counted on the text, without the parser: the test must not pass on an empty list.
    expect(rules.filter((rule) => isStyleKeyword(rule.keyword))).toHaveLength(
      count(text, new RegExp(`^#?\\t(${STYLE_KEYWORDS.join("|")})\\b`)),
    );
    expect(
      rules.filter(
        (rule) =>
          isStyleKeyword(rule.keyword) &&
          STYLE_WRITTEN_BACK[rule.keyword](rule.tail) !== rule.tail,
      ),
    ).toEqual([]);
  });

  it("reads every Rarity condition, each rarity as written", () => {
    // The theme writes the text of a piece of gear from the rarity its block names: a line
    // written another way after a patch (`Rarity <= Magic`) shows here.
    const conditions = rules.filter((rule) => rule.keyword === "Rarity");
    expect(conditions).toHaveLength(count(text, /^#?\tRarity\b/));
    expect(conditions.length).toBeGreaterThan(0);
    const misread = conditions.filter((condition) => {
      const rarities = readRarities(condition.tail);
      const written = rarities?.map((rarity) => ` ${rarity}`).join("");
      return written !== condition.tail;
    });
    expect(misread).toEqual([]);
    // And no block names its rarities twice: the theme has nothing to choose between.
    const twice = blocks.filter(
      (block) =>
        block.lines.filter((line) => line.keyword === "Rarity").length > 1,
    );
    expect(twice).toEqual([]);
  });

  it("reads every Class and BaseType condition, each name as written", () => {
    const conditions = rules.filter(
      (rule) => rule.keyword === "Class" || rule.keyword === "BaseType",
    );
    expect(conditions).toHaveLength(count(text, /^#?\t(Class|BaseType)\b/));
    // NeverSink writes every name between quotes, after `==` or after nothing.
    const misread = conditions.filter((condition) => {
      const read = readNames(condition.tail);
      if (!read) return true;
      const operator = read.operator === undefined ? "" : ` ${read.operator}`;
      const names = read.names.map((name) => ` "${name}"`).join("");
      return operator + names !== condition.tail;
    });
    expect(misread).toEqual([]);
  });

  it("lists its exact names: those of its Class == and BaseType == conditions", () => {
    // The quoted texts of these lines, taken from the text without the reader.
    const quoted = (pattern: RegExp): string[] => {
      const lines = text.split("\n").filter((line) => pattern.test(line));
      const names = lines.flatMap((line) => line.match(/"[^"]*"/g) ?? []);
      return [...new Set(names.map((name) => name.slice(1, -1)))].sort();
    };
    const names = sortedNames(file);

    expect(names.classes).toEqual(quoted(/^#?\tClass == /));
    expect(names.baseTypes).toEqual(quoted(/^#?\tBaseType == /));
    expect(names.classes).toEqual(expect.arrayContaining(["Bows", "Rings"]));
    expect(names.baseTypes).toContain("Orb of Annulment");
    // Pieces of names, written without `==`: the base has `BaseType "Liquid "`.
    expect(names.baseTypes).not.toContain("Liquid ");
  });

  it("lists the same names as the softest file, where each one is turned on", () => {
    // The severities differ by the blocks they turn off, not by their names: whatever the
    // severity the player chooses, a rule of the profile is validated against the same names.
    // And no name comes only from blocks that every file turns off, which the game never read.
    const turnedOn = softest.entries.filter(
      (entry) => entry.kind !== "block" || !entry.disabled,
    );
    expect(sortedNames(file)).toEqual(
      sortedNames({ ...softest, entries: turnedOn }),
    );
  });

  it("holds the blocks of the softest file, in its order", () => {
    // The severities turn blocks on and off, and never add, drop or move one.
    const tiersOf = (one: FilterFile) =>
      one.entries
        .filter((entry) => entry.kind === "block")
        .map((block) => {
          const { type, tier } = readMarkers(block.tail);
          return `${type?.join("->")} ${tier}`;
        });
    expect(tiersOf(file)).toEqual(tiersOf(softest));
  });
});
