// The generator: on short texts, what a generated file is made of; then on NeverSink's base, each
// theme on each of the 7 severities, the 21 files the local command writes (specs.md, Generation
// pipeline), then the same with the rules of a build. What the file must keep of NeverSink's is
// checked on its text, line by line, without the parser: the last check before the game reads it.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import version from "./base/version.json";
import { generateFilter } from "./generate";
import { headerOf } from "./header";
import { parseFilter } from "./parser/parse";
import type { FilterFile } from "./parser/syntax";
import { writeFilter } from "./parser/write";
import { DEFAULT_PROFILE, type Profile } from "./profile/profile";
import { applyTheme } from "./themes/apply";
import { darkFantasy } from "./themes/dark-fantasy";
import { THEMES } from "./themes/themes";

const date = new Date(2026, 11, 19);

/** The suggested answers: no rule of the profile on the build. */
const profile = DEFAULT_PROFILE;

/** A build: two weapons of one hand each, one of two classes of the base, and two families. */
const BUILD: Profile = {
  ...DEFAULT_PROFILE,
  weapons: ["bow", "shield", "quiver"],
  defences: ["evasion", "armour-evasion"],
};

/** The file of the suggested answers: no block of Filtersmith's. */
const NO_RULE = { show: false, hide: false };

/** The number of lines of the header, its empty line included. */
const HEADER_LINES = headerOf({
  theme: darkFantasy,
  date,
  rules: NO_RULE,
}).length;

/** The same with the rules of a build: one line more, which says what its blocks do. */
const BUILD_HEADER_LINES = HEADER_LINES + 1;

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
    const { text, leftOut } = generateFilter({
      base,
      theme: darkFantasy,
      profile,
      date,
    });
    expect(leftOut).toEqual([]);
    const header = headerOf({
      theme: darkFantasy,
      date,
      rules: NO_RULE,
    }).map((line) => line.text);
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
    const { text } = generateFilter({
      base: base.replaceAll("\n", "\r\n"),
      theme: darkFantasy,
      profile,
      date,
    });
    expect(text).toBe(
      generateFilter({
        base,
        theme: darkFantasy,
        profile,
        date,
      }).text.replaceAll("\n", "\r\n"),
    );
    expect(text.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  it("keeps a base that doesn't end with a line end as it is", () => {
    const { text } = generateFilter({
      base: base.trimEnd(),
      theme: darkFantasy,
      profile,
      date,
    });
    expect(text.endsWith("\n\tSetFontSize 18")).toBe(true);
  });

  it("writes the date and the theme it is given", () => {
    const [, , , , generated, theme] = generateFilter({
      base,
      theme: THEMES[2],
      profile,
      date: new Date(2027, 1, 3),
    }).text.split("\n");
    expect(generated).toBe("# GENERATED: 2027-02-03");
    expect(theme).toBe("# THEME:     grimoire");
  });

  it("gives no file for a header that isn't one", () => {
    expect(() =>
      generateFilter({
        base,
        theme: { ...darkFantasy, id: "dark\nShow" },
        profile,
        date,
      }),
    ).toThrow(RangeError);
    expect(() =>
      generateFilter({
        base,
        theme: darkFantasy,
        profile,
        date: new Date(NaN),
      }),
    ).toThrow(RangeError);
  });
});

describe("generateFilter, with the weapons and the defences of a build", () => {
  const base = [
    "Show # $type->rr $tier->t5_a1 !gear_weakrare2",
    "\tItemLevel >= 75",
    "\tRarity Rare",
    '\tClass == "Body Armours" "Boots" "Bows" "Gloves" "Helmets" "Wands"',
    "\tSetFontSize 32",
    "\tSetBackgroundColor 80 80 80 190",
    "",
  ].join("\n");

  it("adds the gear to hide and the rares of the build in front of NeverSink's block", () => {
    const { text, leftOut } = generateFilter({
      base,
      theme: darkFantasy,
      profile: { ...profile, weapons: ["bow"], defences: ["evasion"] },
      date,
    });
    // The short text names 6 of the 24 item classes of the gear: the 18 others can't be hidden.
    expect(leftOut).toHaveLength(18);
    // The header says that the file holds blocks that aren't NeverSink's, and what they do.
    expect(text.split("\n").slice(0, BUILD_HEADER_LINES)).toEqual(
      headerOf({
        theme: darkFantasy,
        date,
        rules: { show: true, hide: true },
      }).map((line) => line.text),
    );
    expect(text.split("\n").slice(BUILD_HEADER_LINES)).toEqual([
      // The gear the build doesn't use, hidden in the maps: the one other weapon the text
      // names, then the five other families, with the look of NeverSink's own layers that hide.
      "Hide # Filtersmith: gear the build doesn't use (weapons)",
      "\tSockets 0",
      "\tQuality 0",
      "\tAlwaysShow False",
      "\tUnidentifiedItemTier <= 1",
      "\tRarity Rare",
      '\tClass == "Wands"',
      "\tAreaLevel >= 65",
      "\tSetFontSize 18",
      "\tSetBorderColor 0 0 0 0",
      "\tSetBackgroundColor 20 20 0 0",
      "\tDisableDropSound True",
      "",
      ...[
        ["armour", "0", "0", "> 0"],
        ["energy-shield", "> 0", "0", "0"],
        ["armour-evasion", "0", "> 0", "> 0"],
        ["armour-energy-shield", "> 0", "0", "> 0"],
        ["evasion-energy-shield", "> 0", "> 0", "0"],
      ].flatMap(([family, energyShield, evasion, armour]) => [
        `Hide # Filtersmith: gear the build doesn't use (${family})`,
        "\tSockets 0",
        "\tQuality 0",
        "\tAlwaysShow False",
        "\tUnidentifiedItemTier <= 1",
        `\tBaseEnergyShield ${energyShield}`,
        `\tBaseEvasion ${evasion}`,
        `\tBaseArmour ${armour}`,
        "\tRarity Rare",
        '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
        "\tAreaLevel >= 65",
        "\tSetFontSize 18",
        "\tSetBorderColor 0 0 0 0",
        "\tSetBackgroundColor 20 20 0 0",
        "\tDisableDropSound True",
        "",
      ]),
      // The rare of the build of dark fantasy (specs.md, The rows): #d6c78f on #24211a, #857a4e.
      "Show # Filtersmith: rare of the build (weapons)",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Bows"',
      "\tSetFontSize 30",
      "\tSetTextColor 214 199 143",
      "\tSetBorderColor 133 122 78",
      "\tSetBackgroundColor 36 33 26 190",
      "",
      "Show # Filtersmith: rare of the build (evasion)",
      "\tBaseEnergyShield 0",
      "\tBaseEvasion > 0",
      "\tBaseArmour 0",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Body Armours" "Boots" "Gloves" "Helmets"',
      "\tSetFontSize 30",
      "\tSetTextColor 214 199 143",
      "\tSetBorderColor 133 122 78",
      "\tSetBackgroundColor 36 33 26 190",
      "",
      // NeverSink's block, with the look of the theme: the other rares (#d2bd6a on #1a1815).
      "Show # $type->rr $tier->t5_a1 !gear_weakrare2",
      "\tItemLevel >= 75",
      "\tRarity Rare",
      '\tClass == "Body Armours" "Boots" "Bows" "Gloves" "Helmets" "Wands"',
      "\tSetFontSize 30",
      "\tSetTextColor 210 189 106",
      "\tSetBorderColor 61 57 44",
      "\tSetBackgroundColor 26 24 21 190",
      "",
    ]);
  });

  it("reports the names of a rule the base doesn't hold, and writes the rule without them", () => {
    // A tier that names no class comes first: its copy gets the whole list of the build, where
    // a name the base doesn't hold would be written if the rules didn't leave it out.
    const tier = [
      "Show # $type->rr $tier->t1_top !gear_highlightedsize",
      "\tRarity Rare",
      '\tBaseType == "Gemini Bow"',
      "",
    ].join("\n");
    const { text, leftOut } = generateFilter({
      base: `${tier}\n${base}`,
      theme: darkFantasy,
      profile: { ...profile, weapons: ["bow", "quiver"] },
      date,
    });
    // The weapon of the build the base doesn't name, then the 17 weapons to hide it doesn't
    // name either: of the 18 the build leaves, it names the wands alone.
    expect(leftOut[0]).toEqual({ keyword: "Class", name: "Quivers" });
    expect(leftOut).toHaveLength(1 + 17);
    expect(leftOut.map(({ name }) => name)).not.toContain("Wands");
    expect(
      text.split("\n").filter((line) => line.startsWith("\tClass")),
    ).toEqual([
      // The weapons to hide, then the copies of the two tiers and NeverSink's own block.
      '\tClass == "Wands"',
      '\tClass == "Bows"',
      '\tClass == "Bows"',
      '\tClass == "Body Armours" "Boots" "Bows" "Gloves" "Helmets" "Wands"',
    ]);
    expect(text).not.toContain("Quivers");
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
        profile,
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
    const { text } = generateFilter({ base, theme, profile, date });
    const lines = text.split("\n");
    const header = lines.slice(0, HEADER_LINES);
    const body = lines.slice(HEADER_LINES);

    it("starts with the header of this theme, then NeverSink's own header", () => {
      expect(header).toEqual(
        headerOf({ theme, date, rules: NO_RULE }).map((line) => line.text),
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

    describe("and the rules of a build", () => {
      const built = generateFilter({ base, theme, profile: BUILD, date });
      // The blocks of NeverSink that show an ordinary rare piece of gear, turned on, counted on
      // the text: none in his strictest file, where the build has nothing to highlight.
      const rareGear = baseLines.filter((line) =>
        /^Show .*(\$type->(rr|leveling->rare->(weapons|armours)) \$tier->|\$type->ut->rare \$tier->gear\w+ !gear_highlightedsize$)/.test(
          line,
        ),
      ).length;

      it("leaves no name out", () => {
        expect(built.leftOut).toEqual([]);
      });

      it("says in its header what Filtersmith's blocks do", () => {
        // The strictest file shows no ordinary rare: its blocks only hide.
        expect(built.text.split("\n").slice(0, BUILD_HEADER_LINES)).toEqual(
          headerOf({
            theme,
            date,
            rules: { show: rareGear > 0, hide: true },
          }).map((line) => line.text),
        );
      });

      it("is the file of the suggested answers once Filtersmith's blocks are taken out", () => {
        // On the text, without the parser nor the rules: a block of Filtersmith is its header,
        // its rules and the empty line after it; what is left is every line of the file without
        // a build, in its order, after the header.
        const kept: string[] = [];
        const own = { Show: 0, Hide: 0 };
        let inOwn = false;
        for (const line of built.text.split("\n").slice(BUILD_HEADER_LINES)) {
          const header = /^(Show|Hide) # Filtersmith: /.exec(line);
          if (header) {
            inOwn = true;
            own[header[1] as "Show" | "Hide"] += 1;
          } else if (inOwn && line === "") inOwn = false;
          else if (!inOwn) kept.push(line);
          else expect(line.startsWith("\t")).toBe(true);
        }
        expect(own.Show > 0).toBe(rareGear > 0);
        // The weapons and the four families the build leaves, in each of the three places.
        expect(own.Hide).toBe(3 * 5);
        expect(kept).toEqual(body);
      });

      it("draws Filtersmith's blocks in the rare of the build of this theme", () => {
        // `BUILD` names dark fantasy as its theme: the theme the generator is given decides.
        const rgb = (hex: string) =>
          [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(" ");
        const row = theme.rows.buildRare;
        const expected = [
          `\tSetBackgroundColor ${rgb(row.background)}`,
          `\tSetBorderColor ${rgb(row.border)}`,
          `\tSetTextColor ${rgb(row.text)}`,
        ];
        const blocks = built.text.split("\nShow # Filtersmith: ").slice(1);
        expect(blocks.length > 0).toBe(rareGear > 0);
        for (const block of blocks) {
          // The three colours of the block, without the alpha NeverSink wrote.
          const colours = block
            .slice(0, block.indexOf("\n\n"))
            .split("\n")
            .filter((rule) => /^\tSet(Text|Border|Background)Color /.test(rule))
            .map((rule) => rule.split(" ").slice(0, 4).join(" "));
          expect(colours.sort()).toEqual(expected);
        }
      });

      it("writes Filtersmith's name on its own blocks only", () => {
        const named = built.text
          .split("\n")
          .slice(BUILD_HEADER_LINES)
          .filter((line) => line.includes("Filtersmith"));
        expect(named.some((line) => line.startsWith("Show"))).toBe(
          rareGear > 0,
        );
        expect(rareGear > 0).toBe(name !== "6-uber-plus-strict.filter");
        for (const line of named)
          expect(line).toMatch(
            /^(Show # Filtersmith: rare of the build \((weapons|evasion|armour-evasion)\)|Hide # Filtersmith: gear the build doesn't use \((weapons|armour|energy-shield|armour-energy-shield|evasion-energy-shield)\))$/,
          );
        expect(base).not.toContain("Filtersmith");
      });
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
