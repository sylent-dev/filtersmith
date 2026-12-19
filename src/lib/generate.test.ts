// The generator: on short texts, what a generated file is made of; then on NeverSink's base, each
// theme on each of the 7 severities, the 21 files the local command writes (specs.md, Generation
// pipeline). What the file must keep of NeverSink's is checked on its text, line by line,
// without the parser: the last check before the game reads it.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import version from "./base/version.json";
import { generateFilter } from "./generate";
import { headerOf } from "./header";
import { parseFilter } from "./parser/parse";
import type { FilterFile } from "./parser/syntax";
import { writeFilter } from "./parser/write";
import { applyTheme } from "./themes/apply";
import { darkFantasy } from "./themes/dark-fantasy";
import { THEMES } from "./themes/themes";

const date = new Date(2026, 11, 19);

/** The number of lines of the header, its empty line included. */
const HEADER_LINES = headerOf({ theme: darkFantasy, date }).length;

/**
 * A line a theme may write, in a block turned on or off: the size, the three colours and the
 * beam. The icons of the minimap are not among them: a theme leaves them as NeverSink writes them.
 */
const STYLE_LINE =
  /^#?\t(SetFontSize|SetTextColor|SetBorderColor|SetBackgroundColor|PlayEffect)(?=[ \t]|$)/;

describe("generateFilter", () => {
  const base = [
    "# NeverSink's header",
    "",
    "Show # $type->currency $tier->a !currency_a",
    '\tClass == "Stackable Currency"',
    "\tSetFontSize 42",
    "\tPlayEffect Blue",
    "",
    "Hide # $type->rest $tier->any",
    "\tSetFontSize 18",
    "",
  ].join("\n");

  it("writes the header, then NeverSink's file with the look of the theme", () => {
    const text = generateFilter({ base, theme: darkFantasy, date });
    const header = headerOf({ theme: darkFantasy, date }).map(
      (line) => line.text,
    );
    expect(text.split("\n")).toEqual([
      ...header,
      "# NeverSink's header",
      "",
      "Show # $type->currency $tier->a !currency_a",
      '\tClass == "Stackable Currency"',
      "\tSetFontSize 40",
      // The major currency of dark fantasy (specs.md, The rows): #f0dfb4 on #4a1a16, #c9a45c.
      "\tSetTextColor 240 223 180",
      "\tSetBorderColor 201 164 92",
      "\tSetBackgroundColor 74 26 22",
      "\tPlayEffect Blue Temp",
      "",
      "Hide # $type->rest $tier->any",
      "\tSetFontSize 18",
      "",
    ]);
  });

  it("writes the header with the line ends of the base", () => {
    const text = generateFilter({
      base: base.replaceAll("\n", "\r\n"),
      theme: darkFantasy,
      date,
    });
    expect(text).toBe(
      generateFilter({ base, theme: darkFantasy, date }).replaceAll(
        "\n",
        "\r\n",
      ),
    );
    expect(text.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  it("keeps a base that doesn't end with a line end as it is", () => {
    const text = generateFilter({
      base: base.trimEnd(),
      theme: darkFantasy,
      date,
    });
    expect(text.endsWith("\n\tSetFontSize 18")).toBe(true);
  });

  it("writes the date and the theme it is given", () => {
    const [, , , , generated, theme] = generateFilter({
      base,
      theme: THEMES[2],
      date: new Date(2027, 1, 3),
    }).split("\n");
    expect(generated).toBe("# GENERATED: 2027-02-03");
    expect(theme).toBe("# THEME:     grimoire");
  });

  it("gives no file for a header that isn't one", () => {
    expect(() =>
      generateFilter({
        base,
        theme: { ...darkFantasy, id: "dark\nShow" },
        date,
      }),
    ).toThrow(RangeError);
    expect(() =>
      generateFilter({ base, theme: darkFantasy, date: new Date(NaN) }),
    ).toThrow(RangeError);
  });
});

describe("generateFilter, given a tree that doesn't read back", () => {
  // Nothing the generator is given can build such a tree today: the header and the theme refuse
  // their own wrong values first. The theme is replaced here by one that writes a comment the
  // game would read as a block, to see the last check refuse the file.
  afterEach(() => {
    vi.doUnmock("./themes/apply");
    vi.resetModules();
  });

  it("gives no file", async () => {
    vi.resetModules();
    vi.doMock("./themes/apply", () => ({
      applyTheme: (file: FilterFile): FilterFile => ({
        ...file,
        entries: [
          ...file.entries,
          { kind: "comment", text: "#Show everything" },
        ],
      }),
    }));
    const broken = await import("./generate");
    expect(() =>
      broken.generateFilter({
        base: "# NeverSink's header\n",
        theme: darkFantasy,
        date,
      }),
    ).toThrow(
      `This filter doesn't read back as it was built (entry ${HEADER_LINES + 2} of ${HEADER_LINES + 2}, "#Show everything"): the file isn't given.`,
    );
  });
});

describe.each(Object.keys(version.files))("%s", (name) => {
  const source = readFileSync(new URL(`./base/${name}`, import.meta.url));
  const base = source.toString("utf8");
  const baseLines = base.split("\n");

  describe.each(THEMES)("with the theme $id", (theme) => {
    const text = generateFilter({ base, theme, date });
    const lines = text.split("\n");
    const header = lines.slice(0, HEADER_LINES);
    const body = lines.slice(HEADER_LINES);

    it("starts with the header of this theme, then NeverSink's own header", () => {
      expect(header).toEqual(
        headerOf({ theme, date }).map((line) => line.text),
      );
      // NeverSink's header: the lines of the base before its first block.
      const first = baseLines.findIndex((line) =>
        /^#?(Show|Hide)\b/.test(line),
      );
      expect(first).toBeGreaterThan(100);
      expect(body.slice(0, first)).toEqual(baseLines.slice(0, first));
      expect(body[3]).toBe(`# VERSION:  ${version.version}`);
      expect(header[6]).toContain(`version ${version.version}`);
    });

    it("is NeverSink's file, line for line, but the lines a theme may write", () => {
      // On the text, without the parser nor the theme: every condition, `Continue`, sound,
      // minimap icon, `Show`/`Hide`, comment and empty line of the base, in its order, and
      // nothing more.
      const kept = body.filter((line) => !STYLE_LINE.test(line));
      const expected = baseLines.filter((line) => !STYLE_LINE.test(line));
      expect(kept.length).toBeGreaterThan(3500);
      expect(kept.length).toBeLessThan(baseLines.length);
      expect(kept).toEqual(expected);
    });

    it("is the base with the theme applied, and nothing else after the header", () => {
      expect(body.join("\n")).toBe(
        writeFilter(applyTheme(parseFilter(base), theme)),
      );
      expect(body.join("\n")).not.toBe(base);
    });

    it("has the line ends of the base, and its names outside ASCII", () => {
      expect(text).not.toContain("\r");
      expect(text.endsWith("\n")).toBe(true);
      // The base is read here as the script and the site read it, as UTF-8, and its bytes come
      // back from the text: the two names it writes with an accent reach the generated file.
      expect(Buffer.from(base, "utf8").equals(source)).toBe(true);
      expect(text).toContain(`"Mórrigan's Insight"`);
      expect(text).toContain(`"Oisín's Oath"`);
      expect(text.startsWith("#==")).toBe(true);
    });
  });
});
