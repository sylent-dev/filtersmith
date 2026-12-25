// Checks that no page of the built site (dist/) is wider than the screen, on a phone and on a
// computer. A block that runs past the right edge (a large faded word, a wide image) lets Chrome
// on Android widen the page to show it, which the build and linkinator can't see: only a browser
// that lays the page out does. Each page is loaded in the Chromium of Playwright, then scrolled to
// the bottom, since some blocks move with the scroll. It also fails on an element marked
// `data-one-line` (a large title) that takes more than one line, and on a font of the site that no
// page draws: a name written wrong in the styles shows the font of the system without a word.
// Run after `npm run build`: `node scripts/check-overflow.mjs [dist]`. Install the browser once
// with `npx playwright install --only-shell chromium`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { chromium } from "playwright";
import { serveSite } from "./static-server.mjs";

const [dist = "dist"] = process.argv.slice(2);

// The narrowest screen still met, the narrowest common Android one and a wider one; then a small
// and a large computer screen.
const phones = [320, 360, 412];
const desktops = [1024, 1440];

/**
 * Every page of the site, as its URL path, the not-found page (404.html) included: the redirect
 * pages are left out.
 */
const pagesOf = (folder) =>
  readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return pagesOf(path);
    const notFound = name === "404.html" && folder === dist;
    if (name !== "index.html" && !notFound) return [];
    if (/http-equiv=["']?refresh/i.test(readFileSync(path, "utf8"))) return [];
    if (notFound) return ["/404.html"];
    const parent = relative(dist, folder).split(sep).join("/");
    return [parent ? `/${parent}/` : "/"];
  });

const { origin, close } = await serveSite(dist);

// Scrolls the page down to the bottom and returns the largest width it reached. It runs in the
// page, with the globals of the browser. Each step jumps at once: a smooth scrolling would only
// start a scroll that the next step interrupts.
/* global document, getComputedStyle, innerHeight, scrollTo */
const widest = async () => {
  await document.fonts.ready;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const root = document.documentElement;
  let width = root.scrollWidth;
  for (let y = 0; y <= root.scrollHeight; y += innerHeight / 2) {
    scrollTo({ top: y, behavior: "instant" });
    await wait(50);
    width = Math.max(width, root.scrollWidth);
  }
  return width;
};

// The elements marked data-one-line that take more than one line, with their number of lines.
// Runs in the page.
const wrapped = () =>
  [...document.querySelectorAll("[data-one-line]")].flatMap((element) => {
    const style = getComputedStyle(element);
    const line =
      parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
    const lines = Math.round(element.getBoundingClientRect().height / line);
    return lines > 1
      ? [`« ${element.textContent.trim()} » on ${lines} lines`]
      : [];
  });

// The fonts the page declares, with whether it drew a text in them: the browser loads the file of a
// font only then. The fallbacks of Astro are fonts of the system. Runs in the page.
const fontsOf = async () => {
  await document.fonts.ready;
  return [...document.fonts]
    .map(({ family, status }) => ({
      family: family.replaceAll('"', ""),
      isDrawn: status === "loaded",
    }))
    .filter(({ family }) => !family.includes(" fallback: "));
};

const pages = pagesOf(dist);
if (pages.length === 0) {
  console.error(`No page in ${dist}/: build the site first.`);
  process.exit(1);
}
const browser = await chromium.launch();
const errors = [];
/** The fonts of the site, each with whether a page draws it: the labels are on the home page alone. */
const fonts = new Map();

try {
  for (const width of [...phones, ...desktops]) {
    const phone = phones.includes(width);
    const context = await browser.newContext({
      viewport: { width, height: 800 },
      deviceScaleFactor: phone ? 3 : 1,
      isMobile: phone,
      hasTouch: phone,
    });
    // Only the local server is reached: a slow third-party script would fail the check.
    await context.route(
      (url) => url.origin !== origin,
      (route) => route.abort(),
    );
    // A few tabs at once, each taking the next page of the list. A page that fails to load, or
    // whose scripts throw, is reported with the others instead of stopping the check.
    const queue = [...pages];
    const tab = async () => {
      const page = await context.newPage();
      let current = "";
      page.on("pageerror", (error) => {
        errors.push(
          `${current}: script error at ${width} px, ${error.message}`,
        );
      });
      for (let path; (path = queue.shift());) {
        current = path;
        try {
          await page.goto(`${origin}${path}`, { waitUntil: "load" });
          const reached = await page.evaluate(widest);
          if (reached > width) {
            errors.push(`${path}: ${reached} px wide on a ${width} px screen`);
          }
          for (const element of await page.evaluate(wrapped)) {
            errors.push(`${path}: ${element} at ${width} px`);
          }
          for (const { family, isDrawn } of await page.evaluate(fontsOf)) {
            fonts.set(family, isDrawn || fonts.get(family) === true);
          }
        } catch (error) {
          errors.push(`${path}: not checked at ${width} px, ${error.message}`);
        }
      }
    };
    await Promise.all(Array.from({ length: 4 }, tab));
    await context.close();
  }
} finally {
  await browser.close();
  close();
}

if (fonts.size === 0) errors.push("no page declares a font");
for (const [family, isDrawn] of fonts) {
  if (!isDrawn) errors.push(`${family}: a font that no page draws`);
}

if (errors.length > 0) {
  const report = errors.sort().join("\n- ");
  console.error(
    `Pages wider than the screen, elements on several lines, fonts not drawn, or pages not checked:\n- ${report}`,
  );
  process.exit(1);
}
console.log(
  `${pages.length} pages fit a screen of ${[...phones, ...desktops].join(", ")} px, in their ${fonts.size} fonts.`,
);
