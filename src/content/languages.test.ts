// What the types can't hold between the texts of two languages: the length of the lists (a section
// of the legal notice, a line of the prompt), the names in braces, which only throw once the page
// replaces them, the links, and the typography of French. The keys are compared here too, for the
// file a page would read without its type.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LANGUAGES, type Lang } from "../lib/i18n";
import { linksIn } from "../lib/text";

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");
const filesOf = (lang: Lang) =>
  readdirSync(new URL(lang, import.meta.url)).sort();

/** The texts of the redirect page, in English alone: the one former address is in English. */
const ENGLISH_ALONE = ["redirect.json"];
const PAGES = filesOf("en").filter((file) => !ENGLISH_ALONE.includes(file));

/** Every text of a file by its place, but the comment: `sections.0.lines.2` → its words. */
function textsIn(texts: object, place = ""): Map<string, string> {
  return new Map(
    Object.entries(texts).flatMap(([key, value]: [string, unknown]) => {
      if (key === "$comment") return [];
      const path = place ? `${place}.${key}` : key;
      return typeof value === "object" && value !== null
        ? [...textsIn(value, path)]
        : [[path, String(value)] as const];
    }),
  );
}
const textsOf = (path: string) => textsIn(JSON.parse(read(path)) as object);

/** The names in braces of a text, whose order may change with the language. */
const namesIn = (text: string) =>
  [...text.matchAll(/\{.*?\}/g)].map(([name]) => name).sort();

const filled = <Value>(
  texts: Map<string, string>,
  valuesOf: (text: string) => Value[],
) =>
  Object.fromEntries(
    [...texts]
      .map(([place, text]) => [place, valuesOf(text)] as const)
      .filter(([, values]) => values.length > 0),
  );

const OTHERS = LANGUAGES.filter((lang) => lang !== "en");

describe.each(OTHERS)("the texts in %s", (lang) => {
  it("are in the same files as the English ones", () => {
    expect(filesOf(lang)).toEqual(PAGES);
  });

  const pairs = [
    ...PAGES.map((file) => ({
      name: file,
      inEnglish: `./en/${file}`,
      inOther: `./${lang}/${file}`,
    })),
    {
      name: "the interface",
      inEnglish: "../i18n/en.json",
      inOther: `../i18n/${lang}.json`,
    },
  ];

  describe.each(pairs)("of $name", ({ inEnglish, inOther }) => {
    const english = textsOf(inEnglish);
    const texts = textsOf(inOther);

    it("have the same places, none empty but the ones empty in English", () => {
      expect([...texts.keys()]).toEqual([...english.keys()]);
      const emptyIn = (all: Map<string, string>) =>
        [...all.keys()].filter((place) => all.get(place)!.trim() === "");
      expect(emptyIn(texts)).toEqual(emptyIn(english));
    });

    it("hold the same names in braces", () => {
      expect(filled(texts, namesIn)).toEqual(filled(english, namesIn));
    });

    it("hold as many links, on the same sites", () => {
      const sitesIn = (text: string) =>
        linksIn(text).flatMap(({ href }) =>
          href ? [href.replace(/^(https:\/\/[^/]+).*/, "$1")] : [],
        );
      expect(filled(texts, sitesIn)).toEqual(filled(english, sitesIn));
    });
  });
});

describe("the texts in French", () => {
  const files = [
    ...filesOf("fr").map((file) => `./fr/${file}`),
    "../i18n/fr.json",
  ];

  it.each(files)("of %s follow the French typography", (file) => {
    const wrong = [...textsOf(file)].filter(([, text]) =>
      // A sign that takes a no-break space before it, but in an address; a guillemet without its
      // own; an English quotation mark, a straight apostrophe, three dots.
      /[^\u00a0\u202f?!][?!;:»](?!\/\/)|«(?!\u00a0)|["“”']|\.\.\./.test(text),
    );
    expect(wrong).toEqual([]);
  });
});
