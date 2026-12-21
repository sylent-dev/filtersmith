// The header of a generated file: what it must say (specs.md, Generation pipeline; Contact details
// and legal information), written a second time here, and the shape of its lines. The versions,
// the addresses and NeverSink's license are read from their files, without the code checked.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DISCLAIMER, headerOf } from "./header";
import type { OwnBlocks } from "./rules/own";
import { parseFilter } from "./parser/parse";
import type { FilterFile } from "./parser/syntax";
import { writeFilter } from "./parser/write";
import { darkFantasy } from "./themes/dark-fantasy";
import type { Theme } from "./themes/theme";
import { THEMES } from "./themes/themes";

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

const filtersmith = JSON.parse(read("../../package.json")) as {
  version: string;
  homepage: string;
  bugs: { url: string };
};
const neversink = JSON.parse(read("./base/version.json")) as {
  version: string;
  repository: string;
};
const license = read("./base/LICENSE");

/** The file of the suggested answers: no block of Filtersmith's. */
const NO_RULE: OwnBlocks = { show: false, hide: false };

/** What the blocks of Filtersmith do, in each file a profile can give. */
const RULES: readonly OwnBlocks[] = [
  NO_RULE,
  { show: true, hide: false },
  { show: false, hide: true },
  { show: true, hide: true },
];

/** The lines of a header, as the file holds them. */
function linesOf(
  theme: Theme = darkFantasy,
  date = new Date(2026, 11, 19),
  rules = NO_RULE,
) {
  return headerOf({ theme, date, rules }).map((line) => line.text);
}

describe("headerOf", () => {
  const lines = linesOf();

  it("says what the file is, before NeverSink's license", () => {
    const ruler = "#" + "=".repeat(111);
    const small = "#" + "-".repeat(36);
    expect(lines.slice(0, 30)).toEqual([
      ruler,
      `# Filtersmith ${filtersmith.version} - a loot filter for Path of Exile 2`,
      ruler,
      `# WEBSITE:   ${filtersmith.homepage}`,
      "# GENERATED: 2026-12-19",
      "# THEME:     dark-fantasy",
      `# BASE:      NeverSink's filter for PoE2, version ${neversink.version}`,
      `#            ${neversink.repository}`,
      "#",
      "# Filtersmith isn't affiliated with or endorsed by Grinding Gear Games or NeverSink in any way.",
      "# Path of Exile is a trademark of Grinding Gear Games.",
      "#",
      small,
      "# WHAT FILTERSMITH CHANGED",
      small,
      "#",
      "# This file is NeverSink's filter with the look of a Filtersmith theme: the colours and the",
      "# font sizes of the labels, and the beams of the drops. What the filter shows and hides is",
      "# NeverSink's work. NeverSink's own header follows this one.",
      "#",
      "# It isn't NeverSink's own file: report a problem with it to Filtersmith, not to NeverSink.",
      `# REPORT A PROBLEM: ${filtersmith.bugs.url}`,
      "#",
      small,
      "# CREDIT AND LICENCE",
      small,
      "#",
      "# NeverSink's filter for Path of Exile 2 is used and changed under the MIT licence:",
      "#",
      "# MIT License",
    ]);
  });

  describe("with the rules of a profile", () => {
    /** What Filtersmith changed: the lines between the title of the section and the report. */
    const changes = (rules: OwnBlocks): string[] => {
      const all = linesOf(darkFantasy, undefined, rules);
      return all.slice(
        all.indexOf("# WHAT FILTERSMITH CHANGED") + 3,
        all.findIndex((line) => line.startsWith("# It isn't NeverSink's own")) -
          1,
      );
    };
    const THEME = [
      "# This file is NeverSink's filter with the look of a Filtersmith theme: the colours and the",
      "# font sizes of the labels, and the beams of the drops. What the filter shows and hides is",
    ];

    it("says which blocks aren't NeverSink's, and what they do", () => {
      expect(changes({ show: true, hide: true })).toEqual([
        ...THEME,
        `# NeverSink's work, but for the blocks marked "# Filtersmith:", which highlight the rares of`,
        "# your build and hide the gear it doesn't use. NeverSink's own header follows this one.",
      ]);
      expect(changes({ show: true, hide: false })).toEqual([
        ...THEME,
        `# NeverSink's work, but for the blocks marked "# Filtersmith:", which highlight the rares of`,
        "# your build. NeverSink's own header follows this one.",
      ]);
      expect(changes({ show: false, hide: true })).toEqual([
        ...THEME,
        `# NeverSink's work, but for the blocks marked "# Filtersmith:", which hide the gear your`,
        "# build doesn't use. NeverSink's own header follows this one.",
      ]);
    });

    it("leaves what the filter shows and hides to NeverSink without one", () => {
      expect(changes(NO_RULE)).toEqual([
        ...THEME,
        "# NeverSink's work. NeverSink's own header follows this one.",
      ]);
    });

    it("changes nothing else of the header", () => {
      const plain = linesOf();
      for (const rules of RULES.slice(1)) {
        const lines = linesOf(darkFantasy, undefined, rules);
        expect(lines.slice(0, 18)).toEqual(plain.slice(0, 18));
        expect(lines.slice(20)).toEqual(plain.slice(19));
      }
    });
  });

  it("names what its files name", () => {
    // What the header reads from the files of the project, written here as it stands today:
    // a file that moves, or a field that changes its name, shows.
    expect(filtersmith.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(filtersmith.homepage).toBe("https://filtersmith.sylent.tools");
    expect(filtersmith.bugs.url).toBe(
      "https://github.com/sylent-dev/filtersmith/issues",
    );
    expect(neversink.repository).toBe(
      "https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2",
    );
    expect(neversink.version).toMatch(/^\d+\.\d+\.\d+[a-z]?$/);
  });

  it("holds the whole of NeverSink's license, then ends", () => {
    const text = license.trimEnd().split("\n");
    expect(text[0]).toBe("MIT License");
    expect(text).toContain("Copyright (c) 2026 NeverSink");
    expect(text.at(-1)).toBe("SOFTWARE.");
    expect(text.length).toBeGreaterThan(15);
    expect(lines.slice(29)).toEqual([
      ...text.map((line) => (line === "" ? "#" : `# ${line}`)),
      "#",
      "",
    ]);
  });

  it("holds the disclaimer of the specifications, in plain ASCII", () => {
    // specs.md, Contact details and legal information, with a straight apostrophe.
    expect(DISCLAIMER).toEqual([
      "Filtersmith isn't affiliated with or endorsed by Grinding Gear Games or NeverSink in any way.",
      "Path of Exile is a trademark of Grinding Gear Games.",
    ]);
    const specs = read("../../specs.md").replaceAll("’", "'");
    expect(specs).toContain(`« ${DISCLAIMER.join(" ")} »`);
  });

  it.each(THEMES)("names the theme $id", (theme) => {
    expect(linesOf(theme)[5]).toBe(`# THEME:     ${theme.id}`);
  });

  /** The day the header writes for a date. */
  const dayOf = (date: Date) => linesOf(darkFantasy, date)[4].slice(13);

  it("writes the day year first, each part on two digits", () => {
    expect(dayOf(new Date(2026, 11, 19))).toBe("2026-12-19");
    expect(dayOf(new Date(2027, 0, 5))).toBe("2027-01-05");
    expect(dayOf(new Date(2026, 11, 31, 0, 0, 0))).toBe("2026-12-31");
    expect(dayOf(new Date(2026, 11, 31, 23, 59, 59))).toBe("2026-12-31");
  });

  describe("at one moment, on both sides of Greenwich", () => {
    // The time zone is set here: on a machine in the time of Greenwich (the CI), the day of
    // the player and the day in Greenwich are the same, and a header that wrote the second
    // would pass.
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it.each([
      ["Pacific/Kiritimati", "2027-01-01"], // 14 hours ahead of Greenwich
      ["Pacific/Pago_Pago", "2026-12-31"], // 11 hours behind
    ])("writes the day of the player's clock in %s", (zone, day) => {
      vi.stubEnv("TZ", zone);
      expect(dayOf(new Date(Date.UTC(2026, 11, 31, 11, 30)))).toBe(day);
    });
  });

  it("refuses a date that isn't one", () => {
    expect(() => linesOf(darkFantasy, new Date("yesterday"))).toThrow(
      RangeError,
    );
  });

  it.each(
    THEMES.flatMap((theme) =>
      RULES.map((rules) => ({ id: theme.id, theme, rules })),
    ),
  )(
    "is made of comments of one line of plain ASCII, with the theme $id and the rules $rules",
    ({ theme, rules }) => {
      const header = headerOf({ theme, date: new Date(2026, 11, 19), rules });
      expect(header.length).toBeGreaterThan(40);
      const comments = header.slice(0, -1);
      expect(header.at(-1)).toEqual({ kind: "empty", text: "" });
      expect(comments.filter((line) => line.kind !== "comment")).toEqual([]);
      // `#` alone, a ruler, or `# ` and a text with no space at its end; none wider than
      // NeverSink's rulers.
      const odd = comments.filter(
        (line) =>
          !/^#( [\x20-\x7e]*[\x21-\x7e]|[=-]+)?$/.test(line.text) ||
          line.text.length > 112,
      );
      expect(odd).toEqual([]);
    },
  );

  it.each(RULES)(
    "reads back from its text as comments, none taken for a block or a title, with the rules %o",
    (rules) => {
      const header = headerOf({
        theme: darkFantasy,
        date: new Date(2026, 11, 19),
        rules,
      });
      const file: FilterFile = {
        lineEnd: "\n",
        endsWithLineEnd: true,
        entries: header,
      };
      expect(parseFilter(writeFilter(file))).toEqual(file);
    },
  );

  it.each([
    ["a line end", "dark\nShow"],
    ["a carriage return", "dark\rShow"],
    ["a tab", "dark\tfantasy"],
    ["a letter outside ASCII", "grimoïre"],
    ["a typographic apostrophe", "smith’s"],
  ])("refuses a theme whose name holds %s", (_, id) => {
    expect(() => linesOf({ ...darkFantasy, id })).toThrow(RangeError);
  });
});
