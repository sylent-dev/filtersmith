// The header Filtersmith writes at the top of every generated file, above NeverSink's own, which
// stays as he writes it: what the file is, the theme, NeverSink's version, the disclaimer, where
// to report a problem, the answers of the player with what they change, and NeverSink's license
// (specs.md, Generation pipeline; Contact details and legal information).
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
import type { PastedItem } from "./items/list";
import type { CommentLine, EmptyLine } from "./parser/syntax";
import {
  CURRENCIES,
  CURRENCY_BASES,
  CURRENCY_LEVELS,
  type Currency,
  type CurrencyLevel,
  type CurrencyLevels,
} from "./profile/currencies";
import {
  DEFENCES,
  ECONOMIES,
  WEAPONS,
  type Defence,
  type Profile,
  type Weapon,
} from "./profile/profile";
import { itemWords } from "./rules/items";
import type { LeftOut } from "./rules/names";
import type { OwnRules } from "./rules/own";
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
  /** The answers of the player: those a rule reads are listed. */
  readonly profile: Profile;
  /** What the blocks the rules of the profile added do, read from the file (rules/own.ts). */
  readonly rules: OwnRules;
  /** The names the rules had to leave out, since the base doesn't hold them. */
  readonly leftOut: readonly LeftOut[];
  /** The player's items the file writes, as their blocks name them (rules/items.ts). */
  readonly items: readonly PastedItem[];
  /** The player's items left out, since the table of the bases no longer holds their base. */
  readonly itemsLeftOut: readonly PastedItem[];
}

/** The start of what Filtersmith changed, whatever the rules: the theme. */
const THEME_ONLY: readonly string[] = [
  "This file is NeverSink's filter with the look of a Filtersmith theme: the colours and the",
  "font sizes of the labels, and the beams of the drops. What the filter shows and hides is",
];

/**
 * What Filtersmith changed, wrapped by hand like NeverSink's header. Without a block of its own,
 * what the filter shows and hides is NeverSink's work; a file with some says which blocks aren't
 * his, so that nobody takes what they show or hide for his choice, and the answers that follow
 * say what they do.
 */
function changesOf(rules: OwnRules): readonly string[] {
  if (changedBy(rules).length === 0)
    return [
      ...THEME_ONLY,
      "NeverSink's work. NeverSink's own header follows this one.",
    ];
  return [
    ...THEME_ONLY,
    `NeverSink's work, but for the blocks marked "# Filtersmith:", which follow your answers`,
    "below. NeverSink's own header follows this one.",
  ];
}

/** The answers in the words of the header: plain English, whatever the language of the site. */
const WEAPON_NAMES: Readonly<Record<Weapon, string>> = {
  crossbow: "crossbow",
  bow: "bow",
  spear: "spear",
  quarterstaff: "quarterstaff",
  "one-hand-mace": "one-hand mace",
  "two-hand-mace": "two-hand mace",
  "one-hand-sword": "one-hand sword",
  "two-hand-sword": "two-hand sword",
  dagger: "dagger",
  sceptre: "sceptre",
  wand: "wand",
  staff: "staff",
  talisman: "talisman",
  trap: "trap",
  shield: "shield",
  buckler: "buckler",
  quiver: "quiver",
  focus: "focus",
};

const DEFENCE_NAMES: Readonly<Record<Defence, string>> = {
  armour: "armour",
  evasion: "evasion",
  "energy-shield": "energy shield",
  "armour-evasion": "armour / evasion",
  "armour-energy-shield": "armour / energy shield",
  "evasion-energy-shield": "evasion / energy shield",
};

/** What each level of a currency does, as the header says it. */
const LEVEL_CHANGE: Readonly<Record<CurrencyLevel, string>> = {
  hidden: "hidden, everywhere",
  discreet: "shown small",
  shown: "shown",
  imposing: "shown large, with a sound and a beam",
};

/** The scroll, then the currency of quality: the header names the five as one when it can. */
const [SCROLL, ...QUALITY] = CURRENCIES;

/** `the Armourer's Scrap, the Glassblower's Bauble and the Gemcutter's Prism` */
function namedTogether(currencies: readonly Currency[]): string {
  const names = currencies.map((one) => `the ${CURRENCY_BASES[one]}`);
  const last = names.pop()!;
  return names.length > 0 ? `${names.join(", ")} and ${last}` : last;
}

/**
 * What the file does of the scrolls and of the currency of quality: a line for the scroll, then one
 * for the five when they are at one level, or one for each level, from the least seen.
 */
function currencyChanges(levels: CurrencyLevels): string[] {
  const changes: string[] = [];
  const scroll = levels[SCROLL];
  if (scroll)
    changes.push(`${namedTogether([SCROLL])} is ${LEVEL_CHANGE[scroll]}`);
  for (const level of CURRENCY_LEVELS) {
    const at = QUALITY.filter((currency) => levels[currency] === level);
    if (at.length === 0) continue;
    const named =
      at.length === QUALITY.length
        ? "the currency of quality"
        : namedTogether(at);
    const verb = at.length === 1 || at.length === QUALITY.length ? "is" : "are";
    changes.push(`${named} ${verb} ${LEVEL_CHANGE[level]}`);
  }
  return changes;
}

/** What the blocks of Filtersmith do in the file, one rule a line, in the order of the answers. */
function changedBy(rules: OwnRules): string[] {
  const changes: string[] = [];
  if (rules.highlight) changes.push("the rares of your build are highlighted");
  if (rules.hide)
    changes.push(
      "the gear your build doesn't use is hidden from act 2 (rares in maps only)",
    );
  if (rules.ssfShards) changes.push("SSF: the four currency shards stay shown");
  if (rules.ssfRares)
    changes.push(
      "SSF: the rares of your build stay shown in maps, small where NeverSink hides them",
    );
  if (rules.craft)
    changes.push(
      "the bases worth crafting on, of a high item level, are hidden",
    );
  changes.push(...currencyChanges(rules.currencies));
  if (rules.verisium)
    changes.push(
      "the small stacks of Verisium stay shown, though NeverSink's strictest file hides them",
    );
  if (rules.pinnacle)
    changes.push(
      "Pinnacle Strict: the magic and rare gear under tier 5 is hidden in maps, the jewellery under tier 3",
    );
  if (rules.bestTier)
    changes.push(
      "the tier 5 gear of your build is shown in maps, on every base",
    );
  if (rules.items === 1)
    changes.push(
      "your item stands out, every item of its base and rarity, at every loot level, whatever your other answers",
    );
  else if (rules.items > 1)
    changes.push(
      `your ${rules.items} items stand out, every item of their base and rarity, at every loot level, whatever your other answers`,
    );
  return changes;
}

/**
 * The answer about the craft as the header says it: in SSF the question is turned off on
 * « Yes », whatever the player answered before (specs.md, Trade or SSF). With an answer to
 * trade or SSF the questionnaire doesn't have, no rule reads the craft (`showsCraftBases` in
 * profile/profile.ts).
 */
function craftOf(profile: Profile, economy: string | undefined): string[] {
  if (economy === "ssf") return ["yes (always in SSF)"];
  if (economy === undefined || typeof profile.craft !== "boolean") return [];
  return [profile.craft ? "yes" : "no"];
}

/**
 * The answer about the scrolls and the currency of quality: the lines the player touched, the others
 * on their suggestion.
 */
function currenciesOf(chosen: CurrencyLevels): string[] {
  const touched = CURRENCIES.flatMap((currency) => {
    const level = CURRENCY_LEVELS.find((one) => one === chosen[currency]);
    return level ? [`${CURRENCY_BASES[currency]} (${level})`] : [];
  });
  if (touched.length === CURRENCIES.length) return touched;
  const [first, ...others] = touched;
  return ["as suggested", ...(first ? [`but ${first}`, ...others] : [])];
}

/** The width of the name of an answer, its colon and the space after it. */
const ANSWER_COLUMN = "Scrolls, quality:  ".length;

/**
 * The longest line of an answer, without its `# `: no wider than the longest line written by
 * hand, the first of the disclaimer, 95 characters with it.
 */
const ANSWER_WIDTH = 93;

/**
 * An answer: its name, then what was picked, each on the same column; a long list goes on the
 * next lines. With nothing picked, the line says so.
 */
function answer(name: string, picked: readonly string[]): string[] {
  const start = `${name}:`.padEnd(ANSWER_COLUMN);
  if (picked.length === 0) return [`${start}none picked`];
  const lines: string[] = [];
  let line = "";
  picked.forEach((word, index) => {
    const piece = index < picked.length - 1 ? `${word},` : word;
    if (line === "") line = piece;
    else if (ANSWER_COLUMN + line.length + 1 + piece.length > ANSWER_WIDTH) {
      lines.push(line);
      line = piece;
    } else line = `${line} ${piece}`;
  });
  return [...lines, line].map(
    (text, index) => (index === 0 ? start : " ".repeat(ANSWER_COLUMN)) + text,
  );
}

/**
 * A text no wider than `width`, cut with `...`: the name of an item the profile holds, which
 * only a name no base has makes wider than an answer.
 */
function cut(text: string, width: number): string {
  return text.length > width
    ? `${text.slice(0, width - 3).trimEnd()}...`
    : text;
}

/** The widest an item is written: the column of an answer. */
const ITEM_WIDTH = ANSWER_WIDTH - ANSWER_COLUMN;

/**
 * The player's items the file writes, one a line on the column of the answers; no line without
 * one, the group of the items being optional (specs.md, Your items).
 */
function itemsOf(items: readonly PastedItem[]): string[] {
  return items.map(
    (item, index) =>
      (index === 0
        ? "Your items:".padEnd(ANSWER_COLUMN)
        : " ".repeat(ANSWER_COLUMN)) + cut(itemWords(item), ITEM_WIDTH),
  );
}

/**
 * A line of what the rules change, `- ` then the change; one wider than an answer (the line of
 * the items) goes on the next lines, each cut after its last comma that fits, under its first word.
 */
function changeLines(change: string): string[] {
  const lines: string[] = [];
  let rest = `- ${change}`;
  while (rest.length > ANSWER_WIDTH) {
    const comma = rest.lastIndexOf(", ", ANSWER_WIDTH - 1);
    if (comma === -1) break;
    lines.push(rest.slice(0, comma + 1));
    rest = `  ${rest.slice(comma + 2)}`;
  }
  return [...lines, rest];
}

/**
 * The answers a rule reads, in the order of the questionnaire, then what they change in this
 * file, the names a rule was written without and the items left out. An answer the
 * questionnaire doesn't have isn't one, as for the rules (rules/rules.ts).
 */
function answersOf(
  profile: Profile,
  rules: OwnRules,
  leftOut: readonly LeftOut[],
  items: readonly PastedItem[],
  itemsLeftOut: readonly PastedItem[],
): readonly string[] {
  const weapons = WEAPONS.filter((weapon) => profile.weapons.includes(weapon));
  const defences = DEFENCES.filter((defence) =>
    profile.defences.includes(defence),
  );
  const economy = ECONOMIES.find((one) => one === profile.economy);
  const changes = changedBy(rules);
  return [
    ...answer(
      "Weapons",
      weapons.map((weapon) => WEAPON_NAMES[weapon]),
    ),
    ...answer(
      "Defence",
      defences.map((defence) => DEFENCE_NAMES[defence]),
    ),
    ...answer(
      "Trade or SSF",
      economy === "ssf" ? ["SSF"] : economy ? [economy] : [],
    ),
    ...answer("Crafting", craftOf(profile, economy)),
    ...answer("Scrolls, quality", currenciesOf(profile.currencies)),
    ...itemsOf(items),
    "",
    ...(changes.length > 0
      ? [
          "What they change:",
          ...changes.flatMap((change, index) =>
            changeLines(`${change}${index < changes.length - 1 ? ";" : "."}`),
          ),
        ]
      : ["They change nothing in this file."]),
    ...(leftOut.length > 0
      ? [
          "",
          "Left out of these rules, since NeverSink's base no longer names them:",
          ...leftOut.map(({ keyword, name }) => `- ${keyword} "${name}"`),
        ]
      : []),
    ...(itemsLeftOut.length > 0
      ? [
          "",
          "Left out of your items, since Filtersmith no longer knows their base:",
          ...itemsLeftOut.map(
            (item) => `- ${cut(itemWords(item), ITEM_WIDTH)}`,
          ),
        ]
      : []),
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
  profile,
  rules,
  leftOut,
  items,
  itemsLeftOut,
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
    comment("YOUR ANSWERS"),
    SECTION_RULER,
    comment(""),
    ...answersOf(profile, rules, leftOut, items, itemsLeftOut).map(comment),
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
