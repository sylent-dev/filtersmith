// Internal links go through this helper: until the launch, the site is also built under the base
// path of its github.io preview (docs/technical-choices.md, Deployment), and a link written
// without the base would lead to a 404 there.
import { LANGUAGES, type Lang, ROUTES } from "./i18n";

/** The path of a page of the site, with the base: `href("/legal-notice/")`. */
export const href = (path: string) =>
  `${import.meta.env.BASE_URL.replace(/\/$/, "")}${path}`;

const homes: readonly string[] = Object.values(ROUTES.home);

/**
 * The `aria-current` value of a navigation link: `page` on the page itself, `true` on a page
 * inside its section, nothing elsewhere. A home page is no section, though the addresses of a
 * language all start with its own.
 */
export const currentOf = (link: string, current: string) => {
  if (current === href(link)) return "page";
  if (!homes.includes(link) && current.startsWith(href(link))) return "true";
  return undefined;
};

/**
 * The links to a page in each language, itself included, from its address. None for an address
 * that isn't in `ROUTES`, as the one of the not-found page, which holds every language.
 */
export function translationsOf(
  current: string,
): { lang: Lang; path: string }[] {
  const route = Object.values(ROUTES).find((paths) =>
    LANGUAGES.some((lang) => href(paths[lang]) === current),
  );
  return route
    ? LANGUAGES.map((lang) => ({ lang, path: href(route[lang]) }))
    : [];
}
