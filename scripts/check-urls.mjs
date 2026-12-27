// Checks the addresses of the built site (dist/) that no link shows, which linkinator can't see:
// - every former address of src/data/urls.json still resolves: a page for those of `pages`, a
//   redirect to the page given in `redirects`, which exists (and its anchor, if any), and the
//   not-found page for those of `dropped`;
// - the not-found page is built, every redirect page is the one of src/pages/3xx.astro (Astro
//   falls back to its own page in English if it fails), and Astro's template /3xx.html is not
//   published;
// - the sitemap lists only pages that exist, no redirect;
// - every page has the language of its address and a title, which no other page has but a redirect
//   page; a page that isn't a redirect has a description, a canonical link to its own address on
//   the domain of the site, and the Open Graph tags of these with an image built in the site;
// - every page but the not-found one tells the search engines its address in each language, itself
//   included, and the one of the visitors who read none of them; the pages it names name the same;
//   it links to them too, for the visitor;
// - the search engines are kept out (noindex) of the not-found page, of the redirect pages and of
//   every page of the preview, and of no other; robots.txt closes nothing, and gives the address
//   of the sitemap;
// - every page loads the visit counter, but on a build under a base, the preview.
// Run after `npm run build`, or on a build under a base, at another address:
// `node scripts/check-urls.mjs <folder> <base> <origin>`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import project from "../package.json" with { type: "json" };
import redirectPage from "../src/content/en/redirect.json" with { type: "json" };
import urls from "../src/data/urls.json" with { type: "json" };

// The domain is read in package.json, not in astro.config.mjs, which writes it on its own: the two
// must agree.
const [dist = "dist", base = "", origin = new URL(project.homepage).origin] =
  process.argv.slice(2);

/**
 * The languages: where their pages are, what the page says of its language, as HTML and as Open
 * Graph write it, and what `hreflang` calls it. Written here apart from the files the pages take
 * them from (src/i18n/, src/lib/i18n.ts), which may be wrong. The last one holds every other page.
 */
const LANGUAGES = [
  { folder: "fr", hreflang: "fr", lang: "fr", ogLocale: "fr_FR" },
  { folder: "", hreflang: "en", lang: "en-GB", ogLocale: "en_GB" },
];
const languageOf = (file) =>
  LANGUAGES.find(({ folder }) =>
    file
      .split(sep)
      .join("/")
      .startsWith(folder && `${folder}/`),
  );

/** The file that GitHub Pages serves for a URL path, as written by Astro. */
const fileOf = (path) => join(dist, path, "index.html");

/** Whether a built page is a redirect page. */
const isRedirect = (html) => /http-equiv=["']?refresh/i.test(html);

/**
 * The path a redirect page leads to, or null for a regular page. Fails on a redirect whose
 * target can't be read, rather than taking it for a page.
 */
const redirectOf = (html) => {
  if (!isRedirect(html)) return null;
  const target = html.match(/content=["']?\d+\s*;\s*url=([^"'\s>]+)/i)?.[1];
  if (!target) throw new Error("a redirect page without a readable target");
  return target;
};

const errors = [];
const expected = new Map([
  ...urls.pages.map((path) => [path, null]),
  ...Object.entries(urls.redirects),
]);

for (const [url, destination] of expected) {
  const file = fileOf(url);
  if (!existsSync(file)) {
    errors.push(`${url}: no page in ${dist}/`);
    continue;
  }
  let target;
  try {
    target = redirectOf(readFileSync(file, "utf8"));
  } catch (error) {
    errors.push(`${url}: ${error.message}`);
    continue;
  }
  if (target === null) {
    if (destination !== null) {
      errors.push(`${url}: a page, instead of a redirect to ${destination}`);
    }
    continue;
  }
  const { pathname, hash } = new URL(target, "https://example.com");
  const path = pathname.startsWith(`${base}/`)
    ? `${pathname.slice(base.length)}${hash}`
    : null;
  if (path !== destination) {
    errors.push(
      `${url}: redirects to ${target}, instead of ` +
        (destination ? `${base}${destination}` : "a page"),
    );
    continue;
  }
  const page = fileOf(pathname.slice(base.length));
  if (!existsSync(page)) {
    errors.push(`${url}: redirects to ${target}, which doesn't exist`);
  } else if (
    hash &&
    !readFileSync(page, "utf8").includes(`id="${hash.slice(1)}"`)
  ) {
    errors.push(`${url}: redirects to ${target}, whose anchor doesn't exist`);
  }
}

for (const url of urls.dropped) {
  if (existsSync(fileOf(url))) errors.push(`${url}: dropped, but built`);
}

if (!existsSync(join(dist, "404.html"))) errors.push("404.html: not built");
if (existsSync(join(dist, "3xx.html"))) {
  errors.push("3xx.html: the template of the redirect pages is published");
}

/** The content of an Open Graph tag, as Astro writes it. */
const meta = (html, property) =>
  html.match(new RegExp(`<meta property="${property}" content="([^"]*)"`))?.[1];

/** The address of a built page: `legal-notice/index.html` → `<origin><base>/legal-notice/`. */
const addressOf = (file) =>
  `${origin}${base}/${file
    .split(sep)
    .join("/")
    .replace(/index\.html$/, "")}`;

/**
 * Whether a page keeps the search engines out, or Google alone: `noindex` or `none` among the words
 * of the tag, whatever the others.
 */
const isHiddenPage = (html) =>
  /<meta name="(?:robots|googlebot)" content="(?:[^"]*,)?\s*(?:noindex|none)\b/i.test(
    html,
  );

const redirectPages = new Set();
/** The addresses each page gives in each language, by its own address. */
const alternatesOf = new Map();
/** The first page of each title. */
const titles = new Map();
const htmlFiles = readdirSync(dist, { recursive: true }).filter((file) =>
  file.endsWith(".html"),
);
for (const file of htmlFiles) {
  const html = readFileSync(join(dist, file), "utf8");
  const lang = html.match(/<html lang="([^"]*)"/)?.[1];
  const language = languageOf(file);
  if (lang !== language.lang) {
    errors.push(`${file}: lang ${lang}, instead of ${language.lang}`);
  }
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title?.trim()) errors.push(`${file}: no title`);
  const isHidden = isHiddenPage(html);
  if (isHidden !== (base !== "" || file === "404.html" || isRedirect(html))) {
    errors.push(
      isHidden
        ? `${file}: noindex, which hides it from the search engines`
        : `${file}: no noindex, so the search engines may list it`,
    );
  }
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (isRedirect(html)) {
    redirectPages.add(file);
    // The target itself is checked above.
    const target = html.match(/url=([^"'\s>]+)/i)?.[1];
    if (canonical !== `${origin}${target}`) {
      errors.push(`${file}: canonical link ${canonical}, not its target`);
    }
    if (!html.includes(redirectPage.text)) {
      errors.push(`${file}: a redirect page that isn't the one of 3xx.astro`);
    }
    continue;
  }
  if (base !== "" && html.includes("data-goatcounter=")) {
    errors.push(`${file}: the visits of the preview are counted`);
  }
  if (
    base === "" &&
    !/<script[^>]* data-goatcounter="[^>]* integrity="sha384-/.test(html)
  ) {
    errors.push(`${file}: no visit counter, or without its hash`);
  }
  if (title && titles.has(title)) {
    errors.push(`${file}: the same title as ${titles.get(title)}`);
  } else {
    titles.set(title, file);
  }
  if (meta(html, "og:title") !== title) {
    errors.push(`${file}: og:title differs from the title`);
  }
  if (meta(html, "og:locale") !== language.ogLocale) {
    errors.push(`${file}: og:locale differs from ${language.ogLocale}`);
  }
  const description = html.match(
    /<meta name="description" content="([^"]*)"/,
  )?.[1];
  if (!description?.trim()) errors.push(`${file}: no description`);
  if (meta(html, "og:description") !== description) {
    errors.push(`${file}: og:description differs from the description`);
  }
  // The not-found page answers at any address: it has none of its own.
  const address = file === "404.html" ? undefined : addressOf(file);
  if (canonical !== address) {
    errors.push(`${file}: canonical link ${canonical}, instead of ${address}`);
  }
  const alternates = Object.fromEntries(
    [
      ...html.matchAll(
        /<link rel="alternate" hreflang="([^"]*)" href="([^"]*)"/g,
      ),
    ].map(([, code, url]) => [code, url]),
  );
  if (address) {
    alternatesOf.set(address, alternates);
    if (alternates[language.hreflang] !== address) {
      errors.push(`${file}: no hreflang link to itself, ${language.hreflang}`);
    }
    for (const { hreflang } of LANGUAGES) {
      const { pathname } = new URL(alternates[hreflang] ?? "/", origin);
      if (!html.includes(`<a href="${pathname}" hreflang="${hreflang}"`)) {
        errors.push(`${file}: no link to the page in ${hreflang}`);
      }
    }
  } else if (Object.keys(alternates).length > 0) {
    errors.push(`${file}: hreflang links on a page without an address`);
  }
  if (meta(html, "og:url") !== canonical) {
    errors.push(`${file}: og:url differs from the canonical link`);
  }
  const image = meta(html, "og:image");
  const imagePath = image && new URL(image).pathname;
  if (
    !imagePath?.startsWith(`${base}/`) ||
    !existsSync(join(dist, imagePath.slice(base.length)))
  ) {
    errors.push(`${file}: og:image ${image} is not built`);
  }
}

// The pages of one set name each other: the search engines leave out a link that isn't returned.
const codes = [...LANGUAGES.map(({ hreflang }) => hreflang), "x-default"]
  .sort()
  .join();
for (const [address, alternates] of alternatesOf) {
  if (Object.keys(alternates).sort().join() !== codes) {
    errors.push(
      `${address}: hreflang ${Object.keys(alternates)}, not ${codes}`,
    );
  }
  if (alternates["x-default"] !== alternates.en) {
    errors.push(`${address}: x-default isn't the page in English`);
  }
  for (const { folder, hreflang } of LANGUAGES) {
    const url = alternates[hreflang];
    if (!url) continue;
    const other = alternatesOf.get(url);
    if (JSON.stringify(other) !== JSON.stringify(alternates)) {
      errors.push(`${address}: ${url} doesn't name the same pages`);
    }
    if (languageOf(url.slice(addressOf("").length)).folder !== folder) {
      errors.push(`${address}: ${url} isn't a page in ${hreflang}`);
    }
  }
}

// The sitemap lists pages that exist, and no redirect or not-found page.
const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const { pathname } = new URL(loc);
  const file = join(pathname.slice(base.length), "index.html").replace(
    /^\//,
    "",
  );
  if (!existsSync(join(dist, file))) {
    errors.push(`sitemap.xml: ${loc} has no page`);
  } else if (redirectPages.has(file)) {
    errors.push(`sitemap.xml: ${loc} is a redirect`);
  }
}

const robots = readFileSync(join(dist, "robots.txt"), "utf8");
if (/^Disallow:[ \t]*\S/im.test(robots)) {
  errors.push("robots.txt: keeps the search engines out");
}
const sitemapLine = `Sitemap: ${origin}${base}/sitemap.xml`;
if (!robots.split("\n").includes(sitemapLine)) {
  errors.push(`robots.txt: no line « ${sitemapLine} »`);
}

if (errors.length > 0) {
  console.error(
    `Wrong addresses or tags in ${dist}/:\n- ${errors.join("\n- ")}`,
  );
  process.exit(1);
}
console.log(
  `${expected.size} former addresses, ${urls.dropped.length} dropped ones and ` +
    `${htmlFiles.length} built pages are right in ${dist}/.`,
);
