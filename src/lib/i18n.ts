// The languages of the site: English at the root, French under /fr/ (specs.md, URLs and redirects).
// A page and its components ask Astro for the language of the address they are built at
// (`Astro.currentLocale`), so that no component hands it to the next.
import en from "../i18n/en.json" with { type: "json" };
import fr from "../i18n/fr.json" with { type: "json" };

/** The languages, which astro.config.mjs gives to Astro: the first one is at the root. */
export const LANGUAGES = ["en", "fr"] as const;
export type Lang = (typeof LANGUAGES)[number];

/** The language Astro read in the address of a page. It throws for one the site doesn't have. */
export function langOf(locale: string | undefined): Lang {
  const lang = LANGUAGES.find((one) => one === locale);
  if (!lang) throw new Error(`No text in the language of the page: ${locale}`);
  return lang;
}

// Typed from the English file, as the texts of each page: a key missing in another language fails
// `astro check`; an item missing from a list fails src/content/languages.test.ts.
const texts: Record<Lang, typeof en> = { en, fr };

/** The interface texts shared by every page (src/i18n/), in a language. */
export const ui = (lang: Lang) => texts[lang];

/** The address of each page in each language, without the base: a path is translated too. */
export const ROUTES = {
  home: { en: "/", fr: "/fr/" },
  legal: { en: "/legal-notice/", fr: "/fr/mentions-legales/" },
} as const satisfies Record<string, Record<Lang, string>>;
