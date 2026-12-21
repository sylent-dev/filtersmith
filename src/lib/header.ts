// The header Filtersmith writes at the top of every generated file, above NeverSink's own, which
// stays as he writes it: what the file is, the theme, NeverSink's version, the disclaimer, where
// to report a problem, and NeverSink's license (specs.md, Generation pipeline; Contact details
// and legal information).
//
// The MIT license asks that its copyright notice and its permission notice go with every copy of
// a substantial part of the work, and a generated file is one, downloaded alone: the header holds
// the whole text of NeverSink's `LICENSE`, read from the file kept next to the base, not a
// sentence about it.
//
// Every line is plain ASCII, whatever editor or encoding the player opens the file with: hence
// the straight apostrophes, where the site writes typographic ones. `comment` refuses any other
// character. The spelling is British, as in every text the player reads: « licence » is the
// noun, and « MIT License » the name NeverSink's text gives itself (docs/branding.md, Tone of
// the texts).
import { bugs, homepage, version } from "../../package.json";
import license from "./base/LICENSE?raw";
import neversink from "./base/version.json";
import { EMPTY_LINE } from "./parser/build";
import type { CommentLine, EmptyLine } from "./parser/syntax";
import type { OwnBlocks } from "./rules/own";
import type { Theme } from "./themes/theme";

/** The rulers of NeverSink's header, so that the two headers read as one. */
const TITLE_RULER = "#" + "=".repeat(111);
const SECTION_RULER = "#" + "-".repeat(36);

/**
 * The disclaimer of specs.md (Contact details and legal information), one sentence a line: the
 * same words as in the footer of the site.
 */
export const DISCLAIMER: readonly string[] = [
  "Filtersmith isn't affiliated with or endorsed by Grinding Gear Games or NeverSink in any way.",
  "Path of Exile is a trademark of Grinding Gear Games.",
];

export interface HeaderOptions {
  /** The theme written on the file. */
  readonly theme: Theme;
  /** The day the file is generated, in the time of the player. */
  readonly date: Date;
  /** What the blocks the rules of the profile added do; neither, with the suggested answers. */
  readonly rules: OwnBlocks;
}

/** The start of what Filtersmith changed, whatever the rules: the theme. */
const THEME_ONLY: readonly string[] = [
  "This file is NeverSink's filter with the look of a Filtersmith theme: the colours and the",
  "font sizes of the labels, and the beams of the drops. What the filter shows and hides is",
];

/**
 * What Filtersmith changed, wrapped by hand like NeverSink's header. Without a rule, what the
 * filter shows and hides is NeverSink's work; a file with rules says which blocks aren't his, so
 * that nobody takes what they highlight or hide for his choice.
 */
function changesOf({ show, hide }: OwnBlocks): readonly string[] {
  const MARKED = `NeverSink's work, but for the blocks marked "# Filtersmith:", which`;
  if (show && hide)
    return [
      ...THEME_ONLY,
      `${MARKED} highlight the rares of`,
      "your build and hide the gear it doesn't use. NeverSink's own header follows this one.",
    ];
  if (show)
    return [
      ...THEME_ONLY,
      `${MARKED} highlight the rares of`,
      "your build. NeverSink's own header follows this one.",
    ];
  if (hide)
    return [
      ...THEME_ONLY,
      `${MARKED} hide the gear your`,
      "build doesn't use. NeverSink's own header follows this one.",
    ];
  return [
    ...THEME_ONLY,
    "NeverSink's work. NeverSink's own header follows this one.",
  ];
}

/**
 * The lines of the header, then an empty one before NeverSink's file. They are comments of the
 * tree, written and read back with the rest of it: a text that would read as something else (a
 * line end in it, a block turned off, a section title) makes the generator refuse the file.
 */
export function headerOf({
  theme,
  date,
  rules,
}: HeaderOptions): readonly (CommentLine | EmptyLine)[] {
  const lines = [
    TITLE_RULER,
    comment(`Filtersmith ${version} - a loot filter for Path of Exile 2`),
    TITLE_RULER,
    comment(`WEBSITE:   ${homepage}`),
    comment(`GENERATED: ${dayOf(date)}`),
    comment(`THEME:     ${theme.id}`),
    comment(
      `BASE:      NeverSink's filter for PoE2, version ${neversink.version}`,
    ),
    comment(`           ${neversink.repository}`),
    comment(""),
    ...DISCLAIMER.map(comment),
    comment(""),
    SECTION_RULER,
    comment("WHAT FILTERSMITH CHANGED"),
    SECTION_RULER,
    comment(""),
    ...changesOf(rules).map(comment),
    comment(""),
    comment(
      "It isn't NeverSink's own file: report a problem with it to Filtersmith, not to NeverSink.",
    ),
    comment(`REPORT A PROBLEM: ${bugs.url}`),
    comment(""),
    SECTION_RULER,
    comment("CREDIT AND LICENCE"),
    SECTION_RULER,
    comment(""),
    comment(
      `NeverSink's filter for Path of Exile 2 is used and changed under the ${neversink.license} licence:`,
    ),
    comment(""),
    ...license.trimEnd().split(/\r?\n/).map(comment),
    comment(""),
  ];
  return [
    ...lines.map((text): CommentLine => ({ kind: "comment", text })),
    EMPTY_LINE,
  ];
}

/** What a line of the header may hold: the printable characters of ASCII. */
const PRINTABLE = /^[\x20-\x7e]*$/;

/**
 * A line of the header: `# text`, or `#` alone for an empty one. It throws for a text that isn't
 * plain ASCII on one line: a version or the name of a theme that holds a line end would write
 * a line of its own in the filter.
 */
function comment(text: string): string {
  if (!PRINTABLE.test(text)) {
    throw new RangeError(
      `Not a line of the header of a filter: ${JSON.stringify(text)}`,
    );
  }
  return text === "" ? "#" : `# ${text}`;
}

/**
 * `2026-12-19`: the day of a date on the calendar of the player, in the one order every country
 * reads the same way. It throws for a date that isn't one, which would write `NaN-NaN-NaN`.
 */
function dayOf(date: Date): string {
  if (Number.isNaN(date.getTime())) {
    throw new RangeError("The date of a generated filter isn't a date.");
  }
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
