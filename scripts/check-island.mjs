// Checks what the tool of the home page does in a real browser (specs.md, Home page: its states and
// its acceptance criteria): the answers and what they change, the ones kept between two visits,
// the keyboard, the finger, and the page without its script. The logic has its own tests, in
// src/lib/; here, only what needs the page.
// Run after `npm run build`: `node scripts/check-island.mjs [dist]`, with the test runner of
// Node.js and the Chromium of Playwright (`npx playwright install --only-shell chromium`, once).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";
import { chromium } from "playwright";
import { BEST_WEAPON } from "../src/lib/preview/bases.ts";
import { fill } from "../src/lib/text.ts";
import english from "../src/content/en/home.json" with { type: "json" };
import french from "../src/content/fr/home.json" with { type: "json" };
import { readZip } from "./read-zip.ts";
import { serveSite } from "./static-server.mjs";
import { withVite } from "./vite.ts";

const [dist = "dist"] = process.argv.slice(2);

const COMPUTER = { viewport: { width: 1366, height: 768 } };
const PHONE = {
  viewport: { width: 390, height: 700 },
  isMobile: true,
  hasTouch: true,
};

/** The answers that fill the preview the most: a build, the last maps, three pasted items. */
const FULL_PROFILE = {
  stage: "maps-tier-15-up",
  weapons: ["bow"],
  defences: ["evasion"],
  items: [
    { bases: ["Gothic Quarterstaff"], rarity: "rare" },
    { bases: ["Omen of Chance"], rarity: "currency" },
    { bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" },
  ],
};

/** More items than the preview draws, the two last with the longest names it draws in full. */
const MANY_ITEMS = [
  { bases: ["Omen of Chance"], rarity: "currency" },
  { bases: ["Sapphire Ring"], rarity: "rare" },
  { bases: ["Gothic Quarterstaff"], rarity: "rare" },
  { bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" },
];

/** The same on the French page, where a name of two bases has the English one beside it. */
const MANY_ITEMS_IN_FRENCH = [
  ...MANY_ITEMS.slice(0, 3),
  { bases: ["Mail Vestments"], rarity: "rare" },
];

/** The longest names a build gives the preview, the word « hidden » beside them. */
const LONG_NAMES = {
  stage: "maps-tier-15-up",
  weapons: ["shield"],
  defences: ["armour"],
  craft: false,
};

/** The script of the names of the bases, which the items of the player are read in. */
const BASE_NAMES = /\/bases\.[^/]*\.js$/;

/** A browser on a Mac. */
const MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15";

/** Chrome on Windows, the one that writes in the folder of the game. */
const WINDOWS =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";

/** The script of the visit counter, on a site of its own. */
const COUNTER = "https://gc.zgo.at/";

/** How long a check waits for what the page must show, in milliseconds. */
const PATIENCE = 10_000;
/** More Tabs than the page has fields and links before the footer. */
const MOST_TABS = 100;

const SLIDER = "loot-level";
/** The six lines of « Scrolls and quality », in the order of the page: a slider each. */
const CURRENCIES = [
  "scroll-of-wisdom",
  "arcanists-etcher",
  "armourers-scrap",
  "blacksmiths-whetstone",
  "glassblowers-bauble",
  "gemcutters-prism",
];
/** The questions, in the order of the page, by the name of their fields. */
const QUESTIONS = [
  "stage",
  SLIDER,
  "classes",
  "weapons",
  "defences",
  "economy",
  "craft",
  ...CURRENCIES,
  "theme",
  "item",
];

/**
 * The home page in each language: its address, the words the tool is found by, and the names it
 * gives the items of the checks, written here and not read in the table the page reads.
 */
const HOMES = {
  en: {
    path: "/",
    texts: english.forge,
    manyItems: MANY_ITEMS,
    names: {
      omen: "Omen of Chance",
      bow: "Obliterator Bow",
      vestments: "Chain Vestments / Mail Vestments",
      longest: "Chain Vestments / Mail Vestments",
    },
  },
  fr: {
    path: "/fr/",
    texts: french.forge,
    manyItems: MANY_ITEMS_IN_FRENCH,
    names: {
      omen: "Présage de Chance",
      bow: "Arc oblitérateur",
      vestments: "Habits en mailles",
      longest: "Habits en mailles (Mail Vestments)",
    },
  },
};
/** What depends on the length of the words is checked in every language. */
const LANGUAGES = Object.keys(HOMES);
/** Each case in each language: `["fr", 320]`. */
const inEach = (cases) =>
  LANGUAGES.flatMap((lang) => cases.map((one) => [lang, one]));

/** A pattern for a text whatever replaces its names in braces. */
const anyOf = (texts) =>
  new RegExp(
    `^(${texts
      .map((text) =>
        text
          .split(/\{\w+\}/)
          .map((part) => RegExp.escape(part))
          .join(".+"),
      )
      .join("|")})`,
  );

let site;
let browser;

before(async () => {
  site = await serveSite(dist);
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  site?.close();
});

/** The tool on the page: what a visitor does there, and what they see. */
class Tool {
  constructor(page, lang) {
    const { texts } = HOMES[lang];
    const { items, download } = texts;
    this.texts = texts;
    this.page = page;
    this.form = page.locator("form");
    this.slider = page.locator(`input[name="${SLIDER}"]`);
    this.levelCard = page.locator("form [aria-live].card");
    this.resetButton = page.getByRole("button", {
      name: texts.reset,
    });
    this.preview = page.locator("main aside");
    this.status = page.getByRole("status");
    /** The button of the pack, whatever it says, and what is said under it. */
    this.download = page.getByRole("button", {
      name: anyOf([
        download.start,
        download.building,
        download.again,
        download.retry,
      ]),
    });
    this.result = page.locator("main aside [aria-live]");
    /** The link that gives the filter of the stage alone. */
    this.one = page.getByRole("button", { name: download.one });
    /** Where an item is pasted, what is said over and under it, and the items added. */
    this.itemField = page.getByRole("textbox", {
      name: items.title,
      description: anyOf([items.paste, items.full, items.pasted]),
    });
    this.itemHint = page.locator("#items-how");
    this.itemResult = page.locator("form [aria-live]:not(.card)").last();
    this.guide = page.locator("#install");
    /** The button that copies the path of a folder, in a step of the guide. */
    this.path = this.guide.locator("ol").getByRole("button");
    this.scriptNeeded = page.getByText("with JavaScript, which is off");
  }

  field(question, answer) {
    return this.page.locator(`input[name="${question}"][value="${answer}"]`);
  }

  /** Clicks an answer where the visitor does: on its card or its button. */
  async pick(question, answer) {
    await this.page
      .locator("label", { has: this.field(question, answer) })
      .click();
  }

  /** The slider of a line of « Scrolls and quality ». */
  currency(name) {
    return this.page.locator(`input[name="${name}"]`);
  }

  /** The level of each of the six, as a screen reader says it: `Shown, Suggested`. */
  currencies() {
    return Promise.all(
      CURRENCIES.map((name) =>
        this.currency(name).getAttribute("aria-valuetext"),
      ),
    );
  }

  /** The answers ticked, in the order of the page. */
  chosen(question) {
    return this.page
      .locator(`input[name="${question}"]:checked`)
      .evaluateAll((fields) => fields.map(({ value }) => value));
  }

  /** The notch of the slider and the loot level it gives the stage, as a screen reader says them. */
  level() {
    return this.slider.getAttribute("aria-valuetext");
  }

  /** The loot level of each of the six filters, said under its stage. */
  levels() {
    return this.page
      .locator("label", { has: this.page.locator('input[name="stage"]') })
      .locator("small")
      .allInnerTexts();
  }

  /** The drops of the preview, as they are read: `Gemini Bow rare hidden`. */
  async drops() {
    const lines = await this.preview.getByRole("listitem").allInnerTexts();
    return lines.map((line) => line.replace(/\s+/g, " ").trim());
  }

  /**
   * Pastes a text in the field of the items, as Ctrl+V does, or something without a text, such as
   * an image. Says whether the page left the paste to the browser.
   */
  async paste(text) {
    return this.itemField.evaluate((field, copied) => {
      const clipboardData = new window.DataTransfer();
      if (copied !== undefined) clipboardData.setData("text/plain", copied);
      return field.dispatchEvent(
        new window.ClipboardEvent("paste", {
          clipboardData,
          bubbles: true,
          cancelable: true,
        }),
      );
    }, text);
  }

  /** The lines of the items added, each as it is read. */
  async items() {
    const lines = await this.form.getByRole("listitem").allInnerTexts();
    return lines.map((line) => line.replace(/\s+/g, " ").trim());
  }

  /** Clicks a download and gives the file the browser saves: its name and its bytes. */
  async save(button = this.download) {
    const [download] = await Promise.all([
      this.page.waitForEvent("download"),
      button.click(),
    ]);
    return {
      name: download.suggestedFilename(),
      bytes: await readFile(await download.path()),
    };
  }

  /** The steps of the install guide on the screen, each as it is read. */
  async steps() {
    const steps = await this.guide.getByRole("listitem").allInnerTexts();
    return steps.map((step) => step.replace(/\s+/g, " ").trim());
  }

  /** What the browser keeps for the next visit. */
  async kept() {
    const text = await this.page.evaluate(() =>
      window.localStorage.getItem("filtersmith-profile"),
    );
    return JSON.parse(text);
  }

  /** Waits for the island: Astro takes `ssr` off it once it runs. */
  async runs() {
    await this.page.waitForSelector("astro-island:not([ssr])", {
      state: "attached",
    });
  }

  async reload() {
    await this.page.reload();
    await this.runs();
  }

  /** Comes back with answers kept from the last visit. */
  async comeBackWith(profile) {
    await this.page.evaluate((text) => {
      window.localStorage.setItem("filtersmith-profile", text);
    }, JSON.stringify(profile));
    await this.reload();
  }

  /** The same, the names of the bases not loading on arrival; asked again, they load. */
  async comeBackWithoutNames(profile) {
    await this.page.route(BASE_NAMES, (route) => route.abort());
    // Not the first to fail, which is most often the visit counter.
    const failed = this.page.waitForEvent("requestfailed", (request) =>
      BASE_NAMES.test(request.url()),
    );
    await this.comeBackWith(profile);
    await failed;
    await this.page.unroute(BASE_NAMES);
  }
}

/**
 * Opens the home page, in English unless `lang` says another, as a new visitor and gives its tool to
 * `visit`, once `prepare` has changed what the browser answers, if need be. The visit counter is
 * always stopped, as by a content blocker: the page must work the same, and no check waits for
 * another site.
 */
async function openPage(
  { lang = "en", ...options },
  visit,
  prepare = async () => {},
  waitUntil = "load",
) {
  const context = await browser.newContext(options);
  context.setDefaultTimeout(PATIENCE);
  try {
    const page = await context.newPage();
    await page.route(`${COUNTER}**`, (route) => route.abort());
    await prepare(page);
    await page.goto(`${site.origin}${HOMES[lang].path}`, { waitUntil });
    await visit(new Tool(page, lang));
  } finally {
    await context.close();
  }
}

/**
 * Opens the home page and waits for the tool to run. A script that throws, a file that is missing
 * or an error in the console fails the check, but for the ones `expected`, which must come.
 */
async function withTool(options, visit, expected = []) {
  const problems = [];
  await openPage(
    options,
    async (tool) => {
      await tool.runs();
      await visit(tool);
    },
    async (page) => {
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        const isCounter = message.location().url.startsWith(COUNTER);
        if (message.type() === "error" && !isCounter)
          problems.push(message.text());
      });
    },
  );
  const known = (problem) => expected.some((one) => one.test(problem));
  assert.deepEqual(
    problems.filter((problem) => !known(problem)),
    [],
  );
  for (const one of expected)
    assert.ok(
      problems.some((problem) => one.test(problem)),
      `${one} is missing`,
    );
}

/* The functions given to `evaluate` run in the page, with the globals of the browser. */
/* global document, location, window, innerHeight, requestAnimationFrame */

/**
 * Notes what a live region says from now on: each text put in it. The same text written again in
 * its place is said by no screen reader, so it isn't noted.
 */
const countSaid = (region) =>
  region.evaluate((element) => {
    window.said = [];
    new window.MutationObserver((changes) => {
      for (const { addedNodes } of changes)
        for (const { textContent } of addedNodes)
          if (textContent.trim()) window.said.push(textContent.trim());
    }).observe(element, { childList: true });
  });
const allSaid = (tool) => tool.page.evaluate(() => window.said);

describe("the answers", () => {
  it("are the suggested ones at the first visit, with nothing kept", () =>
    withTool(COMPUTER, async (tool) => {
      const answers = {};
      const asked = QUESTIONS.filter(
        (name) => ![SLIDER, "item", ...CURRENCIES].includes(name),
      );
      for (const question of asked)
        answers[question] = await tool.chosen(question);
      assert.deepEqual(answers, {
        stage: ["acts-1-to-3"],
        classes: [],
        weapons: [],
        defences: [],
        economy: ["trade"],
        craft: ["yes"],
        theme: ["dark-fantasy"],
      });
      assert.equal(await tool.level(), "Suggested, Soft");
      assert.deepEqual(
        await tool.currencies(),
        CURRENCIES.map(() => "Shown, Suggested"),
      );
      assert.equal(await tool.kept(), null);
      assert.equal(await tool.scriptNeeded.isVisible(), false);
    }));

  it("of a class leave what the player changed by hand", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.pick("classes", "ranger");
      assert.deepEqual(await tool.chosen("weapons"), ["bow", "quiver"]);
      await tool.pick("weapons", "quiver");
      await tool.pick("weapons", "wand");
      await tool.pick("classes", "huntress");
      assert.deepEqual(await tool.chosen("weapons"), [
        "bow",
        "spear",
        "wand",
        "buckler",
      ]);
      assert.deepEqual(await tool.chosen("defences"), ["evasion"]);
    }));

  it("on the craft are held on « Yes » in SSF, and come back in trade", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.pick("craft", "no");
      await tool.pick("economy", "ssf");
      assert.deepEqual(await tool.chosen("craft"), ["yes"]);
      assert.equal(await tool.field("craft", "no").isDisabled(), true);
      await tool.pick("economy", "trade");
      assert.deepEqual(await tool.chosen("craft"), ["no"]);
    }));

  it("come back at the next visit, until they are reset", () =>
    withTool(COMPUTER, async (tool) => {
      const welcome = tool.page.getByText("Welcome back");
      await tool.pick("stage", "maps-tier-1-to-5");
      await tool.pick("weapons", "bow");
      await tool.pick("theme", "grimoire");
      await tool.reload();
      await welcome.waitFor();
      assert.deepEqual(await tool.chosen("stage"), ["maps-tier-1-to-5"]);
      assert.deepEqual(await tool.chosen("weapons"), ["bow"]);
      assert.deepEqual(await tool.chosen("theme"), ["grimoire"]);

      // With the keyboard, which stays on the button; said to a screen reader, until an answer.
      assert.equal(await tool.status.textContent(), "");
      await tool.resetButton.press("Enter");
      assert.match(await tool.status.textContent(), /back to the defaults/);
      assert.deepEqual(await tool.chosen("stage"), ["acts-1-to-3"]);
      assert.deepEqual(await tool.chosen("weapons"), []);
      assert.deepEqual(await tool.chosen("theme"), ["dark-fantasy"]);
      assert.equal(await tool.kept(), null);
      assert.equal(await welcome.isVisible(), false);
      assert.equal(
        await tool.resetButton.evaluate((button) => button.matches(":focus")),
        true,
      );
      await tool.pick("weapons", "bow");
      assert.equal(await tool.status.textContent(), "");
    }));

  it("taken off with a finger look as the ones never given", () =>
    withTool(PHONE, async (tool) => {
      /** What a card or a word looks like: its line, and the shade and the size of its image. */
      const lookOf = (question, answer) =>
        tool.field(question, answer).evaluate((field) => {
          const label = field.closest("label");
          const line = label.querySelector(".art") ? label : label.lastChild;
          const image = label.querySelector("img");
          const { filter, transform } = image
            ? window.getComputedStyle(image)
            : {};
          const { borderColor } = window.getComputedStyle(line);
          return { borderColor, filter, transform };
        });
      for (const [question, chosen, taken, other] of [
        ["weapons", "bow", "wand", "staff"],
        ["defences", "armour", "evasion", "energy-shield"],
      ]) {
        await tool.page
          .locator("label", { has: tool.field(question, chosen) })
          .tap();
        const label = tool.page.locator("label", {
          has: tool.field(question, taken),
        });
        await label.tap();
        await label.tap();
        assert.deepEqual(await tool.chosen(question), [chosen]);
        // The hover of an emulated finger comes and goes: this one stays.
        await label.hover();
        // The styles under a finger are read once they have come to rest.
        await label.evaluate((element) =>
          Promise.all(
            element.getAnimations({ subtree: true }).map((one) => one.finished),
          ),
        );
        assert.deepEqual(
          await lookOf(question, taken),
          await lookOf(question, other),
        );
      }
    }));

  it("reset twice are said twice", () =>
    withTool(COMPUTER, async (tool) => {
      const words = "Your answers are back to the defaults.";
      await countSaid(tool.status);
      await tool.resetButton.click();
      await tool.status.getByText(words).waitFor();
      await tool.resetButton.click();
      assert.deepEqual(await allSaid(tool), [words, words]);
    }));

  it("hold for the visit when the browser refuses its storage", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.page.addInitScript(() =>
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new window.DOMException("Refused", "SecurityError");
          },
        }),
      );
      await tool.reload();
      await tool.pick("classes", "monk");
      assert.deepEqual(await tool.chosen("weapons"), ["quarterstaff"]);
    }));
});

describe("the note of the phones", () => {
  const note = (tool) => tool.page.getByText("The filter is installed on a");

  it("is shown on a phone", () =>
    withTool(PHONE, async (tool) => {
      assert.equal(await note(tool).isVisible(), true);
    }));

  it("is hidden on a computer, however narrow its window", () =>
    withTool({ viewport: { width: 700, height: 700 } }, async (tool) => {
      assert.equal(await note(tool).isVisible(), false);
    }));
});

describe("the slider of the loot level", () => {
  const SUGGESTED = [
    "Soft",
    "Regular",
    "Semi-Strict",
    "Strict",
    "Very Strict",
    "Uber Strict",
  ];

  it("moves the six filters together, whatever the stage, and comes back", () =>
    withTool(COMPUTER, async (tool) => {
      assert.deepEqual(await tool.levels(), SUGGESTED);
      const card = () => tool.levelCard.innerText();
      assert.match(await card(), /^Soft · ACTS 1–3\s+Hides [^\n]+$/);

      await tool.slider.press("ArrowRight");
      await tool.slider.press("ArrowRight");
      assert.equal(await tool.level(), "Less loot 2, Semi-Strict");
      const stricter = [
        ...SUGGESTED.slice(2),
        "Uber Plus Strict",
        "Pinnacle Strict",
      ];
      assert.deepEqual(await tool.levels(), stricter);
      // For whom the level is, once it isn't the one of the stage.
      assert.match(await card(), /For your first maps/);

      // Another stage: the slider stays, the card follows.
      await tool.pick("stage", "maps-tier-15-up");
      assert.equal(await tool.level(), "Less loot 2, Pinnacle Strict");
      assert.match(await card(), /^Pinnacle Strict · Tier 15\+/);
      assert.match(
        await card(),
        /under tier 5, and the jewellery under tier 3/,
      );
      assert.equal((await tool.kept()).lootShift, 2);
      assert.deepEqual(await tool.levels(), stricter);

      const back = tool.page.getByRole("button", { name: /^Back to the/ });
      await back.click();
      assert.equal(await tool.level(), "Suggested, Uber Strict");
      assert.deepEqual(await tool.levels(), SUGGESTED);
      assert.equal(await back.count(), 0);
      const isFocused = (field) => field === document.activeElement;
      assert.equal(await tool.slider.evaluate(isFocused), true);
    }));

  it("offers the way back where an end of the scale holds the level", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.slider.press("Home");
      assert.equal(await tool.level(), "More loot 3, Soft");
      assert.deepEqual(await tool.levels(), [
        "Soft",
        "Soft",
        "Soft",
        "Soft",
        "Regular",
        "Semi-Strict",
      ]);
      await tool.page.getByRole("button", { name: /^Back to the/ }).click();
      assert.deepEqual(await tool.levels(), SUGGESTED);
    }));

  it("ends on Pinnacle Strict, which the last two filters share", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.slider.press("End");
      assert.equal(await tool.level(), "Less loot 3, Strict");
      assert.deepEqual(await tool.levels(), [
        ...SUGGESTED.slice(3),
        "Uber Plus Strict",
        "Pinnacle Strict",
        "Pinnacle Strict",
      ]);
    }));

  // On both sides of the widths where the row of the six takes over from the two rows of three.
  for (const [lang, width] of inEach([320, 640, 1000]))
    it(`gives the longest level its place under a stage, ${width} px wide (${lang})`, () =>
      withTool({ lang, viewport: { width, height: 800 } }, async (tool) => {
        await tool.slider.press("End");
        const { name } = tool.texts.lootLevel.levels["uber-plus-strict"];
        assert.ok((await tool.levels()).includes(name));
        assert.deepEqual(await tool.page.evaluate(levelsOutOfPlace, 1), []);
      }));

  // The spacing a reader may set, which no text may be cut by (WCAG 1.4.12).
  it("wraps the longest level rather than cut it when the text is spaced", () =>
    withTool({ viewport: { width: 320, height: 800 } }, async (tool) => {
      await tool.page.addStyleTag({
        content:
          "* { letter-spacing: 0.12em !important; word-spacing: 0.16em !important; line-height: 1.5 !important; }",
      });
      await tool.slider.press("End");
      assert.ok((await tool.levels()).includes("Uber Plus Strict"));
      assert.deepEqual(await tool.page.evaluate(levelsOutOfPlace, 2), []);
    }));

  it("follows the mouse", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.slider.scrollIntoViewIfNeeded();
      const { x, y, width, height } = await tool.slider.boundingBox();
      const { mouse } = tool.page;
      await mouse.move(x + 2, y + height / 2);
      await mouse.down();
      assert.equal(await tool.level(), "More loot 3, Soft");
      await mouse.move(x + width - 2, y + height / 2, { steps: 5 });
      await mouse.up();
      assert.equal(await tool.level(), "Less loot 3, Strict");
    }));

  it("stays where it was when a finger scrolls the page from it", () =>
    withTool(PHONE, async (tool) => {
      await tool.slider.press("ArrowRight");
      await tool.slider.evaluate((field) =>
        field.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      const { x, y, width, height } = await tool.slider.boundingBox();
      const touch = await tool.page.context().newCDPSession(tool.page);
      const at = { x: x + width * 0.8, y: y + height / 2 };
      const send = (type, touchPoints) =>
        touch.send("Input.dispatchTouchEvent", { type, touchPoints });
      const scrolled = () => tool.page.evaluate(() => window.scrollY);
      const from = await scrolled();

      await send("touchStart", [at]);
      for (let step = 1; step <= 10; step++)
        await send("touchMove", [{ ...at, y: at.y - step * 15 }]);
      await send("touchEnd", []);

      await tool.page.waitForFunction((y) => window.scrollY > y, from);
      assert.equal(await tool.level(), "Less loot 1, Regular");
      assert.equal((await tool.kept()).lootShift, 1);
    }));
});

describe("the scrolls and the currency of quality", () => {
  const SCROLL = "scroll-of-wisdom";
  const ETCHER = "arcanists-etcher";
  const PRISM = "gemcutters-prism";
  const isFocused = (field) => field === document.activeElement;
  /** What is said under the six lines. */
  const count = (tool) => tool.page.getByText(/^\d+ changed by you/);

  it("follow the loot level until a line is touched, which then holds", () =>
    withTool(COMPUTER, async (tool) => {
      const quality = (says) => CURRENCIES.slice(1).map(() => says);
      await tool.pick("stage", "maps-tier-1-to-5");
      assert.deepEqual(await tool.currencies(), [
        "Discreet, Suggested",
        ...quality("Shown, Suggested"),
      ]);
      await tool.currency(PRISM).press("End");
      assert.deepEqual((await tool.kept()).currencies, { [PRISM]: "imposing" });
      await tool.pick("stage", "maps-tier-15-up");
      assert.deepEqual(await tool.currencies(), [
        ...CURRENCIES.slice(0, -1).map(() => "Discreet, Suggested"),
        "Imposing, Your choice",
      ]);
      assert.match(await count(tool).innerText(), /^1 changed/);
      await tool.reload();
      assert.equal((await tool.currencies()).at(-1), "Imposing, Your choice");
    }));

  it("are given back to their suggestions, one or all, the keyboard staying there", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.currency(SCROLL).press("Home");
      await tool.currency(ETCHER).press("ArrowRight");
      assert.match(await count(tool).innerText(), /^2 changed/);
      await tool.page
        .getByRole("button", {
          name: "Back to the suggestion (Shown), Arcanist's Etcher",
        })
        .press("Enter");
      assert.equal((await tool.currencies())[1], "Shown, Suggested");
      assert.equal(await tool.currency(ETCHER).evaluate(isFocused), true);
      const all = tool.page.getByRole("button", {
        name: "Back to the suggestions",
        exact: true,
      });
      await all.press("Enter");
      assert.deepEqual((await tool.kept()).currencies, {});
      assert.equal(await tool.currency(SCROLL).evaluate(isFocused), true);
      assert.equal(await all.count(), 0);
      assert.equal(await count(tool).count(), 0);
    }));

  // The bar suggested first: a finger there changes nothing in the field, which sends no event.
  for (const [device, press, by] of [
    [COMPUTER, "click", "a click"],
    [PHONE, "tap", "a finger"],
  ])
    it(`are set by ${by} on a bar, the one suggested too`, () =>
      withTool(device, async (tool) => {
        const field = tool.currency(ETCHER);
        const { width, height } = await field.boundingBox();
        for (const [bar, level] of [
          [2, "shown"],
          [0, "hidden"],
          [1, "discreet"],
          [3, "imposing"],
        ]) {
          await field[press]({
            position: { x: (width * (bar + 0.5)) / 4, y: height / 2 },
          });
          assert.deepEqual((await tool.kept()).currencies, { [ETCHER]: level });
        }
      }));

  it("read the answer about the scrolls kept by version 1.0.0", () =>
    withTool(COMPUTER, async (tool) => {
      for (const [scrolls, says] of [
        ["show", "Shown, Your choice"],
        ["discreet", "Discreet, Suggested"],
        ["hide", "Hidden, Your choice"],
      ]) {
        await tool.comeBackWith({ stage: "maps-tier-15-up", scrolls });
        assert.equal((await tool.currencies())[0], says);
      }
      await tool.pick("theme", "grimoire");
      const kept = await tool.kept();
      assert.deepEqual(kept.currencies, { [SCROLL]: "hidden" });
      assert.equal("scrolls" in kept, false);
    }));

  it("stay where they were when a finger scrolls the page from their bars", () =>
    withTool(PHONE, async (tool) => {
      const field = tool.currency(ETCHER);
      await field.evaluate((element) =>
        element.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      const { x, y, width, height } = await field.boundingBox();
      const touch = await tool.page.context().newCDPSession(tool.page);
      const at = { x: x + width * 0.1, y: y + height / 2 };
      const send = (type, touchPoints) =>
        touch.send("Input.dispatchTouchEvent", { type, touchPoints });
      const from = await tool.page.evaluate(() => window.scrollY);
      await send("touchStart", [at]);
      for (let step = 1; step <= 10; step++)
        await send("touchMove", [{ ...at, y: at.y - step * 15 }]);
      await send("touchEnd", []);
      await tool.page.waitForFunction((top) => window.scrollY > top, from);
      assert.equal((await tool.currencies())[1], "Shown, Suggested");
      assert.equal(await count(tool).count(), 0);
    }));

  it("show whole, in a tip, what a line cuts, until Escape", () =>
    withTool(COMPUTER, async (tool) => {
      const tips = tool.page.locator(".tip");
      const shown = () =>
        tips.evaluateAll((all) =>
          all
            .filter((tip) => tip.checkVisibility({ visibilityProperty: true }))
            .map((tip) => tip.textContent),
        );
      const waitFor = (number) =>
        tool.page.waitForFunction(
          (wanted) =>
            [...document.querySelectorAll(".tip")].filter((tip) =>
              tip.checkVisibility({ visibilityProperty: true }),
            ).length === wanted,
          number,
        );
      // One that isn't cut has no tip.
      await tool.currency(PRISM).press("Shift");
      assert.deepEqual(await shown(), []);
      await tool.currency(ETCHER).press("Shift");
      await waitFor(1);
      assert.deepEqual(await shown(), [
        "Quality of wands, staves and sceptres",
      ]);
      await tool.page.keyboard.press("Escape");
      await waitFor(0);
      await tool.page.getByText("Arcanist's Etcher").first().hover();
      await waitFor(1);
    }));

  // All imposing, the largest labels, on both sides of the widths where the scale changes (360) and
  // where a line folds in two (695).
  for (const [lang, width] of inEach([320, 359, 360, 390, 694, 695, 1366]))
    it(`draw the six labels whole, at one scale, ${width} px wide (${lang})`, () =>
      withTool({ lang, viewport: { width, height: 800 } }, async (tool) => {
        await tool.comeBackWith({
          currencies: Object.fromEntries(
            CURRENCIES.map((name) => [name, "imposing"]),
          ),
        });
        const lines = await tool.page.locator(".drawn").evaluateAll((all) =>
          all.map((drawn) => {
            const label = drawn.querySelector(".label");
            const name = drawn.parentElement.querySelector(".what > span");
            return {
              size: window.getComputedStyle(label).fontSize,
              isWhole:
                label.getBoundingClientRect().right <=
                drawn.getBoundingClientRect().right + 0.5,
              // The name stays clear of the label beside it.
              isClear:
                name.getBoundingClientRect().right <=
                name.closest(".what").getBoundingClientRect().right + 0.5,
            };
          }),
        );
        assert.equal(lines.length, 6);
        assert.equal(new Set(lines.map(({ size }) => size)).size, 1);
        for (const { isWhole, isClear } of lines)
          assert.deepEqual([isWhole, isClear], [true, true]);
      }));
});

describe("the preview", () => {
  it("follows every answer at once", () =>
    withTool(COMPUTER, async (tool) => {
      const title = tool.preview.getByRole("heading");
      assert.match(await title.innerText(), /ACTS 1–3 · Soft$/);
      assert.ok((await tool.drops()).includes("Mail Breaker normal"));
      assert.equal((await tool.drops()).join().includes("hidden"), false);

      await tool.pick("weapons", "bow");
      await tool.pick("defences", "evasion");
      let drops = await tool.drops();
      assert.ok(drops.includes(`${BEST_WEAPON.bow} rare`));
      assert.ok(drops.includes("Slipstrike Vest rare"));
      assert.ok(drops.includes("Mail Breaker normal hidden"));

      await tool.pick("stage", "maps-tier-15-up");
      assert.match(await title.innerText(), /Tier 15\+ · Uber Strict$/);
      drops = await tool.drops();
      assert.ok(drops.includes(`${BEST_WEAPON.bow} rare hidden`));
      assert.ok(drops.includes("Regal Shard hidden"));
      assert.ok(drops.includes(`${BEST_WEAPON.bow} to craft`));

      assert.ok(drops.includes("Uncut Skill Gem (Level 18)"));
      await tool.slider.press("ArrowRight");
      assert.match(await title.innerText(), /Uber Plus Strict/);
      drops = await tool.drops();
      assert.ok(drops.includes("Uncut Skill Gem (Level 18) hidden"));
      await tool.slider.press("ArrowLeft");

      await tool.pick("craft", "no");
      assert.ok(
        (await tool.drops()).includes(`${BEST_WEAPON.bow} to craft hidden`),
      );
      await tool.pick("economy", "ssf");
      drops = await tool.drops();
      for (const kept of [`${BEST_WEAPON.bow} rare`, "Regal Shard"])
        assert.ok(drops.includes(kept), kept);
      await tool.currency("scroll-of-wisdom").press("Home");
      assert.ok((await tool.drops()).includes("Scroll of Wisdom hidden"));

      const colour = () =>
        tool.preview
          .getByText("Divine Orb")
          .evaluate((label) => window.getComputedStyle(label).color);
      const before = await colour();
      await tool.pick("theme", "grimoire");
      assert.notEqual(await colour(), before);

      await tool.resetButton.click();
      assert.match(await title.innerText(), /ACTS 1–3 · Soft$/);
    }));

  for (const [lang, width] of inEach([320, 1000]))
    it(`holds the longest names in its frame, ${width} px wide (${lang})`, () =>
      withTool({ lang, viewport: { width, height: 800 } }, async (tool) => {
        const { notes, moreItems } = tool.texts.preview;
        const { manyItems, names } = HOMES[lang];
        const counted = { ...FULL_PROFILE, items: manyItems };
        for (const profile of [LONG_NAMES, FULL_PROFILE, counted]) {
          await tool.comeBackWith(profile);
          // Said in French once the table of the names is there.
          if (profile.items)
            await tool.preview.getByText(names.vestments).waitFor();
          const out = await tool.preview.locator("ul").evaluate((list) => {
            const frame = list.getBoundingClientRect();
            const lines = [...list.querySelectorAll("li")];
            return lines
              .filter((line) => {
                const parts = [...line.children].map((part) =>
                  part.getBoundingClientRect(),
                );
                return parts.some(
                  ({ left, right }) =>
                    left < frame.left - 0.5 || right > frame.right + 0.5,
                );
              })
              .map((line) => line.innerText);
          });
          assert.deepEqual(out, []);
        }
        // The count of the other items doesn't shrink the name it is beside.
        const [last] = await tool.drops();
        assert.equal(last, `${names.longest} ${notes.yours}`);
        const label = tool.preview.locator("li .label").nth(1);
        const beside = tool.preview.locator("li", {
          hasText: fill(moreItems, { count: "2" }),
        });
        assert.equal(await beside.count(), 1);
        const size = await label.evaluate((name) =>
          parseFloat(window.getComputedStyle(name).fontSize),
        );
        assert.ok(size > 9, `${size} px`);
      }));

  const SCREENS = {
    "a laptop": { width: 1280, height: 720 },
    "a large screen": { width: 1440, height: 900 },
  };
  for (const [lang, [screen, viewport]] of inEach(Object.entries(SCREENS)))
    it(`stays whole on ${screen} while the page scrolls (${lang})`, () =>
      withTool({ lang, viewport }, async (tool) => {
        const { notes, oneMoreItem } = tool.texts.preview;
        const { names } = HOMES[lang];
        await tool.comeBackWith(FULL_PROFILE);
        await tool.preview.getByText(names.vestments).waitFor();
        const drops = await tool.drops();
        assert.deepEqual(drops.slice(0, 2), [
          `${names.vestments} ${notes.yours}`,
          `${names.omen} ${notes.yours} ${oneMoreItem}`,
        ]);
        // Before a download, then with what is said under the button.
        for (const download of [false, true]) {
          if (download) await tool.save();
          // The column finds its middle again once the page is drawn.
          await tool.page.evaluate(
            () =>
              new Promise((drawn) =>
                requestAnimationFrame(() => requestAnimationFrame(drawn)),
              ),
          );
          for (const share of [0.3, 0.5, 0.7]) {
            await tool.page.evaluate((to) => {
              const { scrollHeight } = document.documentElement;
              const y = (scrollHeight - window.innerHeight) * to;
              window.scrollTo({ top: y, behavior: "instant" });
            }, share);
            const { y, height } = await tool.preview.boundingBox();
            assert.ok(y >= 0 && y + height <= viewport.height, `at ${share}`);
            const middle = y + height / 2;
            assert.ok(Math.abs(middle - viewport.height / 2) < 2, `${middle}`);
          }
          // Down to the end of the install guide, which it stands beside.
          await tool.guide.evaluate((guide) =>
            guide.scrollIntoView({ block: "end", behavior: "instant" }),
          );
          const { x, y, height } = await tool.preview.boundingBox();
          assert.ok(
            y >= 0 && y + height <= viewport.height,
            `${y}, at the end`,
          );
          const guide = await tool.guide.boundingBox();
          assert.ok(
            guide.x + guide.width < x,
            "the guide is under the preview",
          );
        }
      }));
});

describe("the items of the player", () => {
  /** A copy of the game, among those the reading is tested on. */
  const copyOf = (name) =>
    readFile(
      new URL(`../src/lib/items/test-items/${name}.txt`, import.meta.url),
      "utf8",
    );
  const rare = (base) => `Item Class: Bows\nRarity: Rare\nThe Sentry\n${base}`;
  const TWENTY = [
    ...["Ruby", "Sapphire", "Topaz", "Gold", "Iron", "Amethyst", "Emerald"].map(
      (stone) => `${stone} Ring`,
    ),
    ...["Gemini", "Obliterator", "Warmonger", "Guardian", "Fanatic"].map(
      (kind) => `${kind} Bow`,
    ),
    ...["Stellar", "Solar", "Lunar", "Jade", "Amber", "Azure"].map(
      (stone) => `${stone} Amulet`,
    ),
    "Divine Crown",
    "Gothic Quarterstaff",
  ].map((base) => ({ bases: [base], rarity: "rare" }));

  it("are added as they are pasted, in English and in French", () =>
    withTool(COMPUTER, async (tool) => {
      const { itemField, itemHint } = tool;
      assert.equal(
        await itemHint.innerText(),
        "Paste an item here with Ctrl+V",
      );
      await tool.paste(await copyOf("en-owner-1-0-unique-quarterstaff"));
      await itemHint.getByText("Gothic Quarterstaff pasted").waitFor();
      // Never the copied text, and the hint again after a moment.
      assert.equal(await itemField.inputValue(), "");
      await itemHint.getByText("Paste an item here with").waitFor();
      await tool.paste(await copyOf("fr-1-0-rare-quarterstaff"));
      await tool.itemResult.getByText("pasted").waitFor({ state: "attached" });
      await tool.paste(await copyOf("en-owner-rare-helmet-runeforged"));

      await tool.form.getByRole("listitem").nth(2).waitFor();
      const items = await tool.items();
      assert.match(
        items[0],
        /^Rare · Rune\w+ (.+) every rare \1 stands out, runeforged or not Remove$/,
      );
      assert.match(items[1], /^Rare · [A-Z][a-z]+ Quarterstaff Remove$/);
      assert.equal(
        items[2],
        "Unique · Gothic Quarterstaff every unique of this base Remove",
      );
      const drops = await tool.drops();
      assert.match(drops[0], /^Rune\w+ .+ yours$/);
      assert.match(drops[1], / yours \+ 1 other item$/);
      const { items: kept } = await tool.kept();
      assert.equal(kept.length, 3);
      assert.deepEqual(kept[0], {
        bases: ["Gothic Quarterstaff"],
        rarity: "unique",
      });

      const { bytes } = await tool.save(tool.one);
      const blocks = bytes
        .toString()
        .match(/^Show # Filtersmith: your item.*/gm);
      assert.equal(blocks.length, 3);
      assert.equal(
        blocks[0],
        "Show # Filtersmith: your item (unique Gothic Quarterstaff)",
      );
    }));

  it("are pasted with the keys of the player, and read when typed or dropped", () =>
    withTool(
      { ...COMPUTER, permissions: ["clipboard-read", "clipboard-write"] },
      async (tool) => {
        await tool.page.evaluate(
          (text) => window.navigator.clipboard.writeText(text),
          rare("Gemini Bow"),
        );
        await tool.itemField.press("ControlOrMeta+V");
        await tool.form.getByText("Gemini Bow").first().waitFor();
        // Read once: a second time, it would already be there.
        const said = tool.itemResult.getByText("Gemini Bow pasted");
        await said.waitFor({ state: "attached" });
        await tool.itemField.fill(rare("Obliterator Bow"));
        await tool.form.getByText("Obliterator Bow").first().waitFor();
        assert.equal(await tool.itemField.inputValue(), "");
        assert.deepEqual(await tool.items(), [
          "Rare · Obliterator Bow Remove",
          "Rare · Gemini Bow Remove",
        ]);
      },
    ));

  it("stop a paste only to read its text", () =>
    withTool(COMPUTER, async (tool) => {
      // The paste Lighthouse sends, without any data, to tell a field that blocks the pastes.
      const isLeft = await tool.itemField.evaluate((field) =>
        field.dispatchEvent(
          new window.ClipboardEvent("paste", { cancelable: true }),
        ),
      );
      assert.equal(isLeft, true);
      // An image, whose data hold no text.
      assert.equal(await tool.paste(undefined), true);
      assert.equal(await tool.paste(rare("Gemini Bow")), false);
      await tool.form.getByText("Gemini Bow").first().waitFor();
      assert.equal(await tool.itemField.inputValue(), "");
    }));

  for (const lang of LANGUAGES)
    it(`are refused with one reason, on one line of the narrowest phone (${lang})`, () =>
      withTool(
        { lang, ...PHONE, viewport: { width: 320, height: 700 } },
        async (tool) => {
          const { refused: reasons, pasted } = tool.texts.items;
          await tool.paste(rare("Gemini Bow"));
          await tool.form.getByRole("listitem").waitFor();
          const refused = {
            "a text of mine": reasons["not-an-item"],
            "Gegenstandsklasse: Bögen\nSeltenheit: Selten\nX\nY":
              reasons.language,
            "Rarity: Gem\nFireball": reasons.gem,
            [await copyOf("en-owner-rare-waystone")]: reasons.levelled,
            [rare("Patched Ring")]: reasons.unknown,
            [rare("Gemini Bow")]: reasons.duplicate,
          };
          for (const [text, reason] of Object.entries(refused)) {
            await tool.paste(text);
            const said = tool.itemResult.getByText(reason, { exact: true });
            await said.waitFor();
            const lines = await said.evaluate(
              (line) =>
                line.clientHeight /
                parseFloat(window.getComputedStyle(line).lineHeight),
            );
            assert.ok(lines < 1.5, `${reason}: ${lines} lines`);
          }
          assert.equal((await tool.items()).length, 1);
          // An item added takes the reason off.
          await tool.paste(rare("Obliterator Bow"));
          const said = fill(pasted, { name: HOMES[lang].names.bow });
          await tool.itemResult.getByText(said).waitFor({ state: "attached" });
          assert.equal(await tool.itemResult.innerText(), said);
        },
      ));

  it("are twenty at most, and removed with a click or with the keyboard", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.comeBackWith({ items: TWENTY });
      const FULL = "20 items at most: remove one first";
      assert.equal((await tool.items()).length, 20);
      assert.equal(await tool.itemField.isEditable(), false);
      assert.equal(await tool.itemHint.innerText(), FULL);

      const button = (name) =>
        tool.page.getByRole("button", { name: `Remove ${name}`, exact: true });
      await button("Divine Crown").click();
      assert.equal(await tool.itemField.isEditable(), true);
      assert.match(await tool.itemHint.innerText(), /^Paste/);
      const bases = async () =>
        (await tool.kept()).items.map((item) => item.bases[0]);
      assert.equal((await bases()).includes("Divine Crown"), false);

      // The keyboard goes to the next line, to the last one, then back to the field.
      const isFocused = (element) => element === document.activeElement;
      await button("Gothic Quarterstaff").press("Enter");
      assert.equal(await button("Azure Amulet").evaluate(isFocused), true);
      await tool.comeBackWith({ items: TWENTY.slice(0, 2) });
      await button("Ruby Ring").press("Enter");
      assert.equal(await button("Sapphire Ring").evaluate(isFocused), true);
      await button("Sapphire Ring").press("Enter");
      assert.equal(await tool.itemField.evaluate(isFocused), true);
      assert.deepEqual(await bases(), []);

      // The last one leaves the keyboard in the field, and says that it is full.
      await tool.comeBackWith({ items: TWENTY.slice(1) });
      await tool.itemField.focus();
      await tool.paste(rare("Ruby Ring"));
      await tool.itemResult
        .getByText(`Ruby Ring pasted. ${FULL}`)
        .waitFor({ state: "attached" });
      assert.equal(await tool.itemField.evaluate(isFocused), true);
    }));

  it("removed with a finger don’t open the keyboard of a phone", () =>
    withTool(PHONE, async (tool) => {
      await tool.comeBackWith({ items: TWENTY.slice(0, 2) });
      const button = tool.form.getByRole("button", { name: /^Remove/ });
      await button.first().tap();
      await button.nth(1).waitFor({ state: "detached" });
      await button.tap();
      await button.waitFor({ state: "detached" });
      const isFocused = (element) => element === document.activeElement;
      assert.equal(await tool.itemField.evaluate(isFocused), false);
    }));

  it("are said for a moment each, and no longer than they are true", () =>
    withTool(COMPUTER, async (tool) => {
      const { itemHint, itemResult, page } = tool;
      await page.clock.install();
      await tool.itemField.focus();
      await tool.paste(rare("Gemini Bow"));
      await itemHint.getByText("Gemini Bow pasted").waitFor();
      await page.clock.runFor(1500);
      await tool.paste(rare("Fanatic Bow"));
      await itemHint.getByText("Fanatic Bow pasted").waitFor();
      await page.clock.runFor(1500);
      assert.equal(await itemHint.innerText(), "Fanatic Bow pasted");
      await page.clock.runFor(1500);
      assert.match(await itemHint.innerText(), /^Paste/);

      await tool.paste(rare("Gemini Bow"));
      await itemResult.getByText("Already in your items").waitFor();
      await tool.form.getByRole("button", { name: "Remove Gemini" }).click();
      assert.equal(await itemResult.innerText(), "");
    }));

  it("name both bases a runeforged one is made from", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.paste(
        "Classe d'objet: Gants\nRareté: Rare\nPoigne\nBrassards raffinés runeforgés",
      );
      await tool.form
        .getByText(
          "every rare Fine Bracers or Refined Bracers stands out, runeforged or not",
        )
        .waitFor();
    }));

  it("are pasted with the key of a Mac", () =>
    withTool({ ...COMPUTER, userAgent: MAC }, async (tool) => {
      await tool.itemHint.getByText("⌘V").waitFor();
    }));

  it("go with the answers when they are reset", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.comeBackWith({ items: TWENTY.slice(0, 3) });
      await tool.resetButton.click();
      assert.deepEqual(await tool.items(), []);
      assert.equal((await tool.drops())[0], "Divine Orb");

      // What the field said of them goes too: a reason, then a name.
      await tool.paste("not an item");
      await tool.itemResult.getByText("This isn’t an item").waitFor();
      await tool.resetButton.click();
      assert.equal(await tool.itemResult.innerText(), "");
      await tool.paste(rare("Gemini Bow"));
      await tool.itemHint.getByText("Gemini Bow pasted").waitFor();
      await tool.resetButton.click();
      assert.match(await tool.itemHint.innerText(), /^Paste/);
      assert.equal(await tool.itemResult.innerText(), "");
    }));

  it("pasted before a reset don’t come back after it", () =>
    withTool(COMPUTER, async (tool) => {
      let release;
      const held = new Promise((resolve) => (release = resolve));
      await tool.page.route(BASE_NAMES, async (route) => {
        await held;
        await route.continue();
      });
      await tool.paste(rare("Gemini Bow"));
      await tool.resetButton.click();
      release();
      // Read after it, once the names are there.
      await tool.paste(rare("Fanatic Bow"));
      await tool.form.getByRole("listitem").first().waitFor();
      assert.deepEqual(await tool.items(), ["Rare · Fanatic Bow Remove"]);
      assert.equal((await tool.kept()).items.length, 1);
    }));

  it("have their names loaded as the field is entered", () =>
    withTool(COMPUTER, async (tool) => {
      const names = tool.page.waitForResponse(BASE_NAMES);
      await tool.itemField.focus();
      await names;
    }));

  it("are kept and drawn when their names don’t load at the next visit", () =>
    withTool(
      COMPUTER,
      async (tool) => {
        await tool.comeBackWithoutNames({ items: TWENTY.slice(0, 1) });
        assert.deepEqual(await tool.items(), ["Rare · Ruby Ring Remove"]);
        assert.equal((await tool.drops())[0], "Ruby Ring yours");
      },
      // Nothing else: a failure that isn’t caught would be one more.
      [/ERR_FAILED/],
    ));

  it("whose base is gone are said, and never drawn as the others", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.comeBackWith({
        items: [
          { bases: ["Gemini Bow"], rarity: "rare" },
          { bases: ["Chain Vestments", "Patched Vestments"], rarity: "rare" },
          { bases: ["Patched Ring"], rarity: "rare" },
        ],
      });
      await tool.form.getByText("no longer knows its base").waitFor();
      assert.match(
        (await tool.items())[0],
        /^Rare · Patched Ring left out of your filters/,
      );
      assert.deepEqual((await tool.drops()).slice(0, 3), [
        "Chain Vestments yours",
        "Gemini Bow yours",
        "Imperial Greathelm exceptional",
      ]);
    }));

  it("are all kept when they are pasted while their names load", () =>
    withTool(COMPUTER, async (tool) => {
      let release;
      const held = new Promise((resolve) => (release = resolve));
      await tool.page.route(BASE_NAMES, async (route) => {
        await held;
        await route.continue();
      });
      for (const text of [
        "not an item",
        rare("Gemini Bow"),
        rare("Fanatic Bow"),
      ])
        await tool.paste(text);
      release();
      await tool.form.getByRole("listitem").nth(1).waitFor();
      assert.deepEqual(await tool.items(), [
        "Rare · Fanatic Bow Remove",
        "Rare · Gemini Bow Remove",
      ]);
      assert.equal(await tool.itemResult.innerText(), "Fanatic Bow pasted");
    }));

  it("say when their names didn’t load, and can be pasted again", () =>
    withTool(
      COMPUTER,
      async (tool) => {
        await tool.page.route(BASE_NAMES, (route) => route.abort());
        await tool.paste(rare("Gemini Bow"));
        await tool.itemResult
          .getByText("Item names didn’t load: reload the page")
          .waitFor();
        assert.deepEqual(await tool.items(), []);
        await tool.page.unroute(BASE_NAMES);
        // Taken off as soon as another item is read.
        let release;
        const held = new Promise((resolve) => (release = resolve));
        await tool.page.route(BASE_NAMES, async (route) => {
          await held;
          await route.continue();
        });
        await tool.paste(rare("Gemini Bow"));
        assert.equal(await tool.itemResult.innerText(), "");
        release();
        await tool.form.getByRole("listitem").waitFor();
      },
      [/ERR_FAILED/, /dynamically imported module/],
    ));
});

describe("the download", () => {
  const BUILD = {
    stage: "maps-tier-11-to-14",
    weapons: ["bow"],
    defences: ["evasion"],
    theme: "grimoire",
    items: [{ bases: ["Gemini Bow"], rarity: "rare" }],
  };
  /** An item whose base a patch took away: no version of the table holds it. */
  const GONE = { bases: ["Patched Ring"], rarity: "rare" };
  const PATCHED_BELT = { bases: ["Patched Belt"], rarity: "rare" };
  /** The scripts of NeverSink's files. */
  const BASE_FILES = /\/(\d-[a-z-]+)\.[^/]*\.js$/;
  const NOW = new Date(2026, 11, 24, 12);

  const ARCHIVE = "filtersmith-filters.zip";
  const NAMES = [
    "filtersmith-1-acts-1-to-3.filter",
    "filtersmith-2-acts-4-to-6.filter",
    "filtersmith-3-maps-tier-1-to-5.filter",
    "filtersmith-4-maps-tier-6-to-10.filter",
    "filtersmith-5-maps-tier-11-to-14.filter",
    "filtersmith-6-maps-tier-15-up.filter",
  ];
  const BASES = [
    "0-soft",
    "1-regular",
    "2-semi-strict",
    "3-strict",
    "4-very-strict",
    "5-uber-strict",
  ];

  /** Gives the page NeverSink's files as `change` writes them. */
  const tamper = (page, change) =>
    page.route(BASE_FILES, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: change(await response.text()) });
    });

  /** The files the generator writes, run here on the files of the repository. */
  const generated = (answers, severities) =>
    withVite(async (vite) => {
      const load = (path) => vite.ssrLoadModule(`/src/lib/${path}.ts`);
      const { generateFilter } = await load("generate");
      const { readProfile } = await load("profile/profile");
      const { loadBaseTable } = await load("items/bases");
      const profile = readProfile(answers);
      const table = await loadBaseTable();
      const files = severities.map(async (severity) => {
        const base = new URL(
          `../src/lib/base/${severity}.filter`,
          import.meta.url,
        );
        const { text } = generateFilter({
          base: await readFile(base, "utf8"),
          // `2-semi-strict` → `semi-strict`.
          level: severity.slice(2),
          profile,
          date: NOW,
          table,
        });
        return Buffer.from(text);
      });
      return Promise.all(files);
    });

  it("gives the files of the generator, byte for byte, and loads no base before", () =>
    withTool(COMPUTER, async (tool) => {
      const asked = [];
      tool.page.on("request", (request) => {
        const [, name] = /\/([^/]+)\.[^/.]+\.js$/.exec(request.url()) ?? [];
        if (name) asked.push(name);
      });
      await tool.page.clock.setFixedTime(NOW);
      const onDemand = () =>
        asked.filter((name) => /^(\d-|bases)/.test(name)).sort();
      await tool.comeBackWith({ ...BUILD, items: [] });
      await tool.page.waitForLoadState("networkidle");
      assert.deepEqual(onDemand(), []);
      // The names of the bases, for a player who has items alone.
      await tool.comeBackWith(BUILD);
      await tool.page.waitForLoadState("networkidle");
      assert.deepEqual(onDemand(), ["bases"]);

      const files = await generated(BUILD, BASES);
      const alone = await tool.save(tool.one);
      assert.equal(alone.name, NAMES[4]);
      assert.ok(alone.bytes.equals(files[4]));
      assert.deepEqual(onDemand(), ["4-very-strict", "bases"]);

      const pack = await tool.save();
      assert.equal(pack.name, ARCHIVE);
      const entries = readZip(pack.bytes);
      assert.deepEqual(
        entries.map((entry) => entry.name),
        NAMES,
      );
      for (const [index, { name, bytes, date }] of entries.entries()) {
        assert.ok(bytes.equals(files[index]), name);
        assert.equal(date, "2026-12-24 12:00:00");
      }
      // Each file is asked for once, whatever is downloaded.
      assert.deepEqual(onDemand(), [...BASES, "bases"]);
    }));

  it("says what is done, until an answer changes", () =>
    withTool(COMPUTER, async (tool) => {
      const under = tool.page.locator("main aside");
      const offer = `${ARCHIVE} · 6 filters`;
      assert.equal(await tool.download.innerText(), "Download the filters");
      assert.equal(await under.getByText(offer).isVisible(), true);
      assert.ok((await under.innerText()).endsWith(NAMES[0]));
      assert.equal(await tool.result.innerText(), "");

      // With the keyboard, which stays on the button.
      const saved = tool.page.waitForEvent("download");
      await tool.download.press("Enter");
      assert.equal((await saved).suggestedFilename(), ARCHIVE);
      await tool.result.getByText(`✓ Downloaded · ${ARCHIVE}`).waitFor();
      await tool.result.getByText("Now install them: 4 steps").waitFor();
      assert.equal(await tool.download.innerText(), "Download again");
      assert.equal(await under.getByText(offer).count(), 0);
      const isFocused = (button) => button === document.activeElement;
      assert.equal(await tool.download.evaluate(isFocused), true);

      await tool.pick("stage", "maps-tier-1-to-5");
      assert.equal(await tool.download.innerText(), "Download the filters");
      assert.equal(await tool.result.innerText(), "");
      assert.ok((await under.innerText()).endsWith(NAMES[2]));

      // What was said of the suggested answers doesn't come back with them.
      await tool.resetButton.click();
      await tool.save();
      await tool.pick("weapons", "bow");
      await tool.resetButton.click();
      assert.equal(await tool.download.innerText(), "Download the filters");
      assert.equal(await tool.result.innerText(), "");
    }));

  it("gives the filter of the stage alone, the button still giving the pack", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.pick("stage", "maps-tier-1-to-5");
      assert.equal((await tool.save(tool.one)).name, NAMES[2]);
      await tool.result.getByText(`✓ Downloaded · ${NAMES[2]}`).waitFor();
      await tool.result.getByText("Now install it: 3 steps").waitFor();
      assert.equal(await tool.download.innerText(), "Download the filters");
      assert.equal((await tool.save()).name, ARCHIVE);
      assert.equal(await tool.download.innerText(), "Download again");
    }));

  it("outlines the link of one filter without crossing what is around it", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.save();
      const next = tool.result.getByRole("link", { name: "Now install them" });
      await next.focus();
      await tool.page.keyboard.press("Tab");
      const { name, top } = await tool.page.evaluate(() => {
        const link = document.activeElement;
        const { outlineWidth, outlineOffset } = window.getComputedStyle(link);
        const around = parseFloat(outlineWidth) + parseFloat(outlineOffset);
        return {
          name: link.innerText.replace(/\s+/g, " "),
          top: link.getBoundingClientRect().top - around,
        };
      });
      assert.equal(name, `Only the filter of this stage ${NAMES[0]}`);
      const { y, height } = await next.boundingBox();
      assert.ok(y + height <= top, `${y + height} against ${top}`);
    }));

  for (const [what, button, name] of [
    ["the pack is", "download", ARCHIVE],
    ["one filter is", "one", NAMES[2]],
  ])
    it(`waits while ${what} built, and gives an answer changed meanwhile`, () =>
      withTool(COMPUTER, async (tool) => {
        let release;
        const held = new Promise((resolve) => (release = resolve));
        await tool.page.route(BASE_FILES, async (route) => {
          await held;
          await route.continue();
        });
        const saved = [];
        tool.page.on("download", (download) => saved.push(download));
        await tool[button].click();
        assert.equal(await tool.download.innerText(), "Building the filters…");
        for (const off of [tool.download, tool.one]) {
          assert.equal(await off.getAttribute("aria-disabled"), "true");
          // A click on what is turned off: Playwright would wait for the button.
          await off.dispatchEvent("click");
        }
        await tool.pick("stage", "maps-tier-1-to-5");
        await tool.pick("weapons", "bow");
        release();
        await tool.result.getByText(`✓ Downloaded · ${name}`).waitFor();
        // One download, the one of what is on the screen.
        assert.equal(saved.length, 1);
        assert.equal(saved[0].suggestedFilename(), name);
        const bytes = await readFile(await saved[0].path());
        const texts =
          name === ARCHIVE
            ? readZip(bytes).map((entry) => entry.bytes.toString())
            : [bytes.toString()];
        for (const text of texts) assert.match(text, /^# Weapons: +bow/m);
      }));

  it("says what was left out of the file", () =>
    withTool(COMPUTER, async (tool) => {
      await tamper(tool.page, (text) =>
        text.replaceAll('"Bows"', '"Longbows"'),
      );
      await tool.comeBackWith({ ...BUILD, items: [GONE] });
      await tool.save();
      assert.deepEqual(
        await tool.result.getByRole("listitem").allInnerTexts(),
        [
          "Rule left out: Bows, gone from NeverSink’s base",
          "Items left out: Patched Ring",
        ],
      );
    }));

  it("takes off the preview what it leaves out, when the names load with it alone", () =>
    withTool(
      COMPUTER,
      async (tool) => {
        for (const button of [tool.download, tool.one]) {
          await tool.comeBackWithoutNames({ ...BUILD, items: [GONE] });
          assert.equal((await tool.drops())[0], "Patched Ring yours");
          await tool.save(button);
          await tool.result.getByText("Items left out: Patched Ring").waitFor();
          assert.doesNotMatch((await tool.drops()).join(), /yours/);
          await tool.form.getByText("no longer knows its base").waitFor();
        }
      },
      [/ERR_FAILED/],
    ));

  it("says what was left out on one line for each kind, however many there are", () =>
    withTool(COMPUTER, async (tool) => {
      // Two of one base are two items, as in the list.
      const gone = [GONE, { ...GONE, rarity: "unique" }, PATCHED_BELT];
      for (const [count, words] of [
        [2, "Patched Ring and 1 other"],
        [3, "Patched Ring and 2 others"],
      ]) {
        await tool.comeBackWith({ ...BUILD, items: gone.slice(0, count) });
        await tool.save();
        const lines = tool.result.getByRole("listitem");
        assert.deepEqual(await lines.allInnerTexts(), [
          `Items left out: ${words}`,
        ]);
        assert.deepEqual(
          await lines.locator("b").allInnerTexts(),
          words.split(" and "),
        );
      }
    }));

  /** What a line says before the names it gives. */
  const wordsOf = (line) => line.split("{")[0].trim();

  /**
   * What may come of a download: what makes it happen, what is said, the errors of the console, and
   * where the column may end on a low screen, when it is lower than the screen: a rule left out
   * goes over it, accepted by the owner (docs/technical-choices.md, The preview).
   */
  const OUTCOMES = {
    "items left out": { said: ({ leftOutItems }) => wordsOf(leftOutItems) },
    "a rule left out too": {
      end: 670,
      cause: (page) =>
        tamper(page, (text) => text.replaceAll('"Bows"', '"Longbows"')),
      said: ({ leftOutRules }) => wordsOf(leftOutRules),
    },
    "files not loaded": {
      cause: (page) => page.route(BASE_FILES, (route) => route.abort()),
      said: ({ failures }) => failures["not-loaded"],
      errors: [/ERR_FAILED/, /dynamically imported module/],
    },
    "files not built": {
      cause: (page) => tamper(page, (text) => text.replace("#", "#\\r")),
      said: ({ failures }) => failures["not-built"],
      errors: [/the file isn't given/],
    },
  };

  for (const [lang, [what, outcome]] of inEach(Object.entries(OUTCOMES)))
    it(`keeps its place on a low screen and a phone after ${what} (${lang})`, async () => {
      const { cause, said, errors, end } = outcome;
      // The least favourable: a bow, whose example is lower than the orb it leaves, counted under
      // a name too long to have the count beside it.
      const items = [
        GONE,
        PATCHED_BELT,
        { bases: ["Gemini Bow"], rarity: "rare" },
        { bases: ["Chain Vestments", "Mail Vestments"], rarity: "rare" },
        { bases: ["Omen of Chance"], rarity: "currency" },
      ];
      const after = (screen, measure) =>
        withTool(
          { lang, ...screen },
          async (tool) => {
            await cause?.(tool.page);
            await tool.comeBackWith({ ...FULL_PROFILE, items });
            await tool.download.click();
            await tool.result.getByText(said(tool.texts.download)).waitFor();
            await measure(tool);
          },
          errors,
        );
      const LOW = { width: 1280, height: 650 };
      await after({ viewport: LOW }, async (tool) => {
        // Held where it follows the page, not where it starts.
        await tool.page.evaluate(() =>
          window.scrollTo({ top: 1500, behavior: "instant" }),
        );
        await tool.page.waitForTimeout(100);
        const { y, height } = await tool.preview.boundingBox();
        assert.ok(y >= 0, `the column starts at ${y} px`);
        const last = y + height;
        assert.ok(last <= (end ?? LOW.height), `the column ends at ${last} px`);
      });
      await after(PHONE, async (tool) => {
        const { y } = await tool.download.boundingBox();
        const foot = PHONE.viewport.height - y;
        assert.ok(foot < 210, `the foot is ${foot} px high`);
      });
    });

  it("tries again when the base didn’t load, then works without a network", () =>
    withTool(
      COMPUTER,
      async (tool) => {
        const context = tool.page.context();
        await context.setOffline(true);
        await tool.download.click();
        await tool.result.getByText("then reload the page").waitFor();
        assert.equal(await tool.download.innerText(), "Try again");
        const report = tool.result.getByRole("link", {
          name: "Report a problem (opens in a new tab)",
        });
        assert.match(await report.getAttribute("href"), /\/issues$/);

        // An answer changed while the file loads: the failure is said all the same.
        let release;
        const held = new Promise((resolve) => (release = resolve));
        await context.setOffline(false);
        await tool.page.route(BASE_FILES, async (route) => {
          await held;
          await route.abort();
        });
        await tool.download.click();
        // Emptied, so that a screen reader says the same failure again.
        assert.equal(await tool.result.innerText(), "");
        await tool.pick("weapons", "bow");
        release();
        await tool.result.getByText("then reload the page").waitFor();
        await tool.page.unroute(BASE_FILES);

        // What failed is what is tried again: the pack here, one filter below.
        assert.equal((await tool.save()).name, ARCHIVE);
        await tool.result.getByText("✓ Downloaded").waitFor();

        await context.setOffline(true);
        await tool.pick("theme", "grimoire");
        for (const { bytes } of readZip((await tool.save()).bytes))
          assert.match(bytes.toString(), /Theme: +Grimoire/i);

        // A file the pack hasn't loaded.
        await tool.pick("stage", "maps-tier-15-up");
        await tool.slider.press("ArrowRight");
        await tool.one.click();
        await tool.result.getByText("then reload the page").waitFor();
        assert.equal(await tool.download.innerText(), "Try again");
        await context.setOffline(false);
        assert.equal((await tool.save()).name, NAMES[5]);
      },
      [/ERR_INTERNET_DISCONNECTED|ERR_FAILED/, /dynamically imported module/],
    ));

  it("gives no file that doesn’t read back, and says it is a bug", () =>
    withTool(
      COMPUTER,
      async (tool) => {
        let saved = 0;
        tool.page.on("download", () => saved++);
        // The end of a line for the game, not for the parser.
        await tamper(tool.page, (text) => text.replace("#", "#\\r"));
        await tool.download.click();
        await tool.result.getByText("this is a bug of Filtersmith").waitFor();
        assert.equal(await tool.download.innerText(), "Download the filters");
        assert.equal(saved, 0);
        await tool.pick("weapons", "bow");
        assert.equal(await tool.result.innerText(), "");
      },
      [/the file isn't given/],
    ));

  it("is counted once given, and never stopped by the counter", () =>
    withTool(
      COMPUTER,
      async (tool) => {
        const counted = () => tool.page.evaluate(() => window.counted);
        await tool.page.evaluate(() => {
          window.counted = [];
          window.goatcounter = { count: (visit) => window.counted.push(visit) };
        });
        // One file of the six is enough: no pack is given.
        await tool.page.route(/\/5-uber-strict\./, (route) => route.abort(), {
          times: 1,
        });
        await tool.download.click();
        await tool.result.getByText("then reload the page").waitFor();
        assert.deepEqual(await counted(), []);

        await tool.save();
        await tool.result.getByText("✓ Downloaded").waitFor();
        assert.deepEqual(await counted(), [
          { path: "filter-downloaded", event: true },
        ]);

        // As the counter does when the browser refuses its storage.
        await tool.page.evaluate(() => {
          window.goatcounter.count = () => {
            throw new Error("the storage is refused");
          };
        });
        await tool.pick("weapons", "bow");
        await tool.save(tool.one);
        await tool.result.getByText("✓ Downloaded").waitFor();
      },
      [/ERR_FAILED/, /dynamically imported module/],
    ));

  for (const lang of LANGUAGES)
    it(`follows a finger on a phone, and keeps its foot low (${lang})`, () =>
      withTool({ lang, ...PHONE }, async (tool) => {
        const { done, next } = tool.texts.download;
        const colour = () =>
          tool.download.evaluate(
            (button) => window.getComputedStyle(button).backgroundColor,
          );
        const cream = await colour();
        const saved = tool.page.waitForEvent("download");
        await tool.download.tap();
        const name = (await saved).suggestedFilename();
        assert.equal(name, ARCHIVE);
        await tool.result.getByText(done).waitFor();
        const lines = (await tool.result.innerText()).split(/\n+/);
        assert.deepEqual(lines, [done, fill(next.pack, { steps: "4" })]);
        const { y } = await tool.download.boundingBox();
        assert.ok(PHONE.viewport.height - y < 125, `the button is at ${y}`);
        // Once the colour has had the time to change.
        await tool.page.waitForTimeout(300);
        assert.equal(await colour(), cream);
        // The link has the room of a finger.
        const link = await tool.one.boundingBox();
        assert.ok(link.height >= 44, `the link is ${link.height} px high`);
        await tool.one.tap();
        await tool.result.getByText(fill(next.stage, { steps: "3" })).waitFor();
      }));

  it("stays at the foot of a phone down to the footer", () =>
    withTool(PHONE, async (tool) => {
      const { height } = PHONE.viewport;
      const scrollTo = (y) =>
        tool.page.evaluate(
          (top) => window.scrollTo({ top, behavior: "instant" }),
          y,
        );
      const bottomOf = (locator) =>
        locator.evaluate((element) => element.getBoundingClientRect().bottom);
      const topOf = (locator) =>
        locator.evaluate((element) => element.getBoundingClientRect().top);
      const footer = tool.page.locator("footer");
      const end = (await topOf(footer)) - height;
      for (const share of [0, 0.25, 0.5, 0.75, 1]) {
        await scrollTo(end * share);
        const bottom = await bottomOf(tool.download);
        assert.ok(bottom > height - 20 && bottom <= height, `at ${share}`);
      }
      // The footer pushes it off: it never covers its links.
      await scrollTo(end + 200);
      assert.ok((await bottomOf(tool.download)) <= (await topOf(footer)));
    }));

  it("holds nothing of package.json but what the header says", () =>
    withTool(COMPUTER, async (tool) => {
      const scripts = await tool.page.evaluate(async () => {
        const urls = performance
          .getEntriesByType("resource")
          .map(({ name }) => name)
          .filter(
            (name) => name.startsWith(location.origin) && name.endsWith(".js"),
          );
        const texts = urls.map(async (url) => (await fetch(url)).text());
        return (await Promise.all(texts)).join("\n");
      });
      assert.match(scripts, /Permission is hereby granted/);
      assert.doesNotMatch(scripts, /stylelint|devDependencies/);
    }));
});

describe("the install guide", () => {
  const WINDOWS_PATH = "%userprofile%\\Documents\\My Games\\Path of Exile 2";
  const LINUX_PATH =
    "steamapps/compatdata/2694490/pfx/drive_c/users/steamuser/Documents/My Games/Path of Exile 2";
  const FIRST_FILE = "filtersmith-1-acts-1-to-3";
  const ZIP = "filtersmith-filters.zip";
  const UNZIP_AGAIN = "Updating? Unzip the newest one.";
  const AGAIN = "Updating? Replace the old files when asked.";
  const ONE_AGAIN = "Updating? Delete the old file first.";

  it("shows the system of the visitor first, the others one click away", () =>
    withTool({ ...COMPUTER, userAgent: MAC }, async (tool) => {
      assert.deepEqual(await tool.chosen("system"), ["mac"]);
      assert.deepEqual(await tool.steps(), [
        `Unzip Double-click ${ZIP}. Safari may have unzipped it already ${UNZIP_AGAIN}`,
        "Open the folder In the game: Options > Game > Item Filter, then the folder button",
        `Drop the six files Into the folder that opens ${AGAIN}`,
        `Pick your filter Press reload, then choose ${FIRST_FILE} to start`,
      ]);
      await tool.pick("system", "windows");
      assert.deepEqual(await tool.steps(), [
        `Unzip Right-click ${ZIP}, then Extract All ${UNZIP_AGAIN}`,
        "Open the folder In the game: Options > Game > Item Filter, then the folder button",
        `Drop the six files Into the folder that opens. It didn’t? Paste this path in the file explorer ${WINDOWS_PATH} Copy ${AGAIN}`,
        `Pick your filter Press reload, then choose ${FIRST_FILE} to start`,
      ]);
      await tool.pick("system", "linux");
      assert.deepEqual(await tool.steps(), [
        `Unzip Right-click ${ZIP}, then Extract ${UNZIP_AGAIN}`,
        `Open the folder In your Steam library, on Steam Deck too ${LINUX_PATH} Copy`,
        `Drop the six files Into that folder, next to the settings of the game ${AGAIN}`,
        `Pick your filter In the game: Options > Game > Item Filter, press reload, then choose ${FIRST_FILE} to start`,
      ]);
    }));

  it("follows what was downloaded last, the pack or one filter", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.pick("system", "windows");
      const whole = await tool.steps();
      assert.equal(whole.length, 4);
      await tool.save(tool.one);
      await tool.result.getByText("✓ Downloaded").waitFor();
      const [open, drop, pick, ...more] = await tool.steps();
      assert.deepEqual([open, pick, more], [whole[1], whole[3], []]);
      assert.ok(drop.startsWith("Drop the file Into the folder"), drop);
      assert.ok(drop.endsWith(ONE_AGAIN), drop);
      // An answer changed says nothing of what is to install.
      await tool.pick("weapons", "bow");
      assert.equal((await tool.steps()).length, 3);
      await tool.save();
      await tool.result.getByText("✓ Downloaded").waitFor();
      assert.deepEqual(await tool.steps(), whole);
    }));

  it("keeps the system picked before the script runs", async () => {
    let release;
    const held = new Promise((resolve) => (release = resolve));
    await openPage(
      { ...COMPUTER, userAgent: MAC },
      async (tool) => {
        await tool.pick("system", "linux");
        release();
        await tool.runs();
        // Shown once the script has chosen the system.
        const button = tool.path;
        await button.getByText("Copy", { exact: true }).waitFor();
        assert.deepEqual(await tool.chosen("system"), ["linux"]);
        assert.match((await tool.steps())[1], /steamapps/);
      },
      (page) =>
        page.route(/filter-forge.*\.js$/, async (route) => {
          await held;
          await route.continue();
        }),
    );
  });

  it("numbers its steps, and draws in bold what the player looks for", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.pick("system", "linux");
      const steps = tool.guide.getByRole("listitem");
      const numbers = await steps.evaluateAll((items) =>
        items.map((item) => [
          window.getComputedStyle(item).counterIncrement,
          window.getComputedStyle(item, "::before").content,
        ]),
      );
      assert.deepEqual(numbers, Array(4).fill(["step 1", "counter(step)"]));
      assert.deepEqual(await tool.guide.locator(".linux b").allInnerTexts(), [
        ZIP,
        "Options > Game > Item Filter",
        FIRST_FILE,
      ]);
    }));

  it("names the file of the stage, as it is downloaded", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.pick("stage", "maps-tier-6-to-10");
      const { name } = await tool.save(tool.one);
      const last = (await tool.steps()).at(-1);
      assert.ok(last.includes(` ${name.replace(".filter", "")} `), last);
    }));

  it("copies each path with a click, and says so for a moment", () =>
    withTool(
      { ...COMPUTER, permissions: ["clipboard-read", "clipboard-write"] },
      async (tool) => {
        const button = tool.path;
        const said = tool.guide.locator("[aria-live]");
        for (const [system, path] of Object.entries({
          windows: WINDOWS_PATH,
          linux: LINUX_PATH,
        })) {
          await tool.pick("system", system);
          await button.click();
          await button.getByText("Copied").waitFor();
          assert.equal(await said.textContent(), "Copied");
          const copied = () => window.navigator.clipboard.readText();
          assert.equal(await tool.page.evaluate(copied), path);
          await button.getByText("Copy", { exact: true }).waitFor();
          assert.equal(await said.textContent(), "");
        }
      },
    ));

  it("says « Copied » of the path that is copied alone", () =>
    withTool(
      { ...COMPUTER, permissions: ["clipboard-read", "clipboard-write"] },
      async (tool) => {
        // The time stands still: « Copied » stays.
        await tool.page.clock.install();
        await tool.page.clock.pauseAt(Date.now() + 60_000);
        const button = tool.path;
        await tool.pick("system", "windows");
        await button.click();
        await button.getByText("Copied").waitFor();
        await tool.pick("system", "linux");
        assert.equal(await button.getByText("Copied").count(), 0);
      },
    ));

  it("selects the path when the browser refuses its clipboard", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.page.evaluate(() =>
        Object.defineProperty(window.navigator, "clipboard", {
          value: undefined,
        }),
      );
      await tool.pick("system", "windows");
      const button = tool.path;
      await button.click();
      const selected = () => window.getSelection().toString();
      assert.equal(await tool.page.evaluate(selected), WINDOWS_PATH);
      const words = "Selected: press Ctrl+C";
      assert.equal(await button.locator("span").innerText(), words);
      const said = tool.guide.locator("[aria-live]");
      assert.equal(await said.textContent(), words);
      // Pressed again, it is said again.
      await countSaid(said);
      await button.click();
      assert.deepEqual(await allSaid(tool), [words]);
    }));

  for (const [screen, options] of Object.entries({ COMPUTER, PHONE }))
    it(`is reached from the download (${screen.toLowerCase()})`, () =>
      withTool(options, async (tool) => {
        await tool.save();
        await tool.result
          .getByRole("link", { name: "Now install them" })
          .click();
        const title = tool.guide.getByRole("heading", { level: 2 });
        const { y } = await title.boundingBox();
        assert.ok(y > 0 && y < options.viewport.height / 2, `it is at ${y}`);
      }));
});

describe("the prompt for an AI agent", () => {
  const PROMPT = `Install my Path of Exile 2 loot filters.

1. In my Downloads folder, find the newest archive named filtersmith-filters.zip (its name may end in “(1)”) and unzip it: it holds six .filter files.
2. Copy the six files into the folder of the game, the one that holds poe2_production_Config.ini:
   - Windows: Documents\\My Games\\Path of Exile 2
   - Linux: steamapps/compatdata/2694490/pfx/drive_c/users/steamuser/Documents/My Games/Path of Exile 2, in my Steam library
   - Mac: look for that file, and ask me before you copy.
3. Replace the files that have the same six names. Don’t change or delete anything else.
4. If you don’t find the archive or the folder, or if you find several folders, stop and ask me. Otherwise, tell me where you put the files.`;
  const CLIPBOARD = {
    ...COMPUTER,
    permissions: ["clipboard-read", "clipboard-write"],
  };
  const buttonOf = (tool) =>
    tool.guide.getByRole("button", { name: /^Cop(y the prompt|ied)$/ });
  /** The prompt on the page, which the button covers without holding it. */
  const textOf = (tool) => tool.guide.getByText("Install my Path of Exile 2");

  it("is copied whole by a click on its first lines, which says so for a moment", () =>
    withTool(CLIPBOARD, async (tool) => {
      // The mouse clicks a point of the screen, whatever is there: the card is brought there first.
      await textOf(tool).scrollIntoViewIfNeeded();
      const { x, y } = await textOf(tool).boundingBox();
      await tool.page.mouse.click(x + 5, y + 5);
      await tool.guide.getByRole("button", { name: "Copied" }).waitFor();
      const said = tool.guide.locator("[aria-live]");
      assert.equal(await said.textContent(), "Copied");
      const copied = () => window.navigator.clipboard.readText();
      assert.equal(await tool.page.evaluate(copied), PROMPT);
      await tool.guide
        .getByRole("button", { name: "Copy the prompt" })
        .waitFor();
      assert.equal(await said.textContent(), "");
    }));

  it("says « Copied » apart from the path of the folder", () =>
    withTool(CLIPBOARD, async (tool) => {
      // The time stands still: « Copied » stays.
      await tool.page.clock.install();
      await tool.page.clock.pauseAt(Date.now() + 60_000);
      await tool.pick("system", "windows");
      await buttonOf(tool).click();
      await buttonOf(tool).getByText("Copied").waitFor();
      assert.equal(await tool.path.getByText("Copied").count(), 0);
      await tool.path.click();
      await tool.path.getByText("Copied").waitFor();
      assert.equal(await buttonOf(tool).innerText(), "Copy the prompt");
    }));

  for (const lang of LANGUAGES)
    it(`isn’t hidden by its button (${lang})`, () =>
      withTool({ lang, ...COMPUTER }, async (tool) => {
        const { agent } = tool.texts.install;
        const button = tool.guide.getByRole("button", { name: agent.copy });
        const covered = await button.evaluate((copy) => {
          const words = copy.querySelector("span").getBoundingClientRect();
          const text = document.createRange();
          text.selectNodeContents(copy.previousElementSibling);
          return [...text.getClientRects()].filter(
            ({ right, top, bottom }) =>
              right > words.left && top < words.bottom && bottom > words.top,
          ).length;
        });
        assert.equal(covered, 0);
      }));

  it("unfolds in place, for the player to read it whole", () =>
    withTool(COMPUTER, async (tool) => {
      const isCut = () =>
        textOf(tool).evaluate((text) => text.scrollHeight > text.clientHeight);
      const isFaded = () =>
        textOf(tool).evaluate(
          (text) => window.getComputedStyle(text).maskImage !== "none",
        );
      assert.equal(await textOf(tool).innerText(), PROMPT);
      assert.equal(await isCut(), true);
      assert.equal(await isFaded(), true);
      await tool.guide.getByRole("button", { name: "Read it all" }).click();
      assert.equal(await isCut(), false);
      assert.equal(await isFaded(), false);
      await tool.guide.getByRole("button", { name: "Show less" }).click();
      assert.equal(await isCut(), true);
    }));

  it("is selected when the browser refuses its clipboard, with the keys of a Mac", () =>
    withTool({ ...COMPUTER, userAgent: MAC }, async (tool) => {
      await tool.page.evaluate(() =>
        Object.defineProperty(window.navigator, "clipboard", {
          value: undefined,
        }),
      );
      await buttonOf(tool).click();
      const selected = () => window.getSelection().toString();
      assert.equal(await tool.page.evaluate(selected), PROMPT);
      await tool.guide.getByRole("button", { name: "press ⌘C" }).waitFor();
      // The words go after a while, for the button to say what it does again.
      await buttonOf(tool).waitFor();
    }));

  it("goes after the download of one filter, and comes back with the pack", () =>
    withTool(COMPUTER, async (tool) => {
      assert.equal(await buttonOf(tool).count(), 1);
      await tool.save(tool.one);
      await tool.result.getByText("Now install it: 3 steps").waitFor();
      assert.equal(await buttonOf(tool).count(), 0);
      await tool.save();
      await tool.result.getByText("Now install them: 4 steps").waitFor();
      assert.equal(await buttonOf(tool).count(), 1);
    }));

  it("isn’t shown on a phone", () =>
    withTool(PHONE, async (tool) => {
      assert.equal(await textOf(tool).count(), 1);
      assert.equal(await textOf(tool).isVisible(), false);
      assert.equal(await buttonOf(tool).count(), 0);
    }));
});

describe("the button that installs", () => {
  const OPTIONS = { ...COMPUTER, userAgent: WINDOWS };
  const GAME = "Path of Exile 2";
  const INSTALL = "Install in my game folder";
  const UPDATE = "Update in my game folder";
  /** The file of the game that tells its folder. */
  const SETTINGS = "poe2_production_Config.ini";

  /** The button, whatever it says. */
  const buttonOf = (tool) =>
    tool.guide.getByRole("button", { name: /game folder$|^Building/ });
  const says = (tool, words) => tool.guide.getByText(words).waitFor();

  /**
   * Stands for the window of the browser, which no check can click: it gives a folder of the
   * private storage of the page, a real one, with the `settings` of the game in it. It counts the
   * times it opens, and `null` is the player who closes it.
   */
  const standIn = async (tool, name, settings = SETTINGS) => {
    if (name !== null && settings) await putIn(tool, name, settings, "[UI]");
    await tool.page.evaluate((folder) => {
      window.pickings = 0;
      window.showDirectoryPicker = async (options) => {
        window.pickings += 1;
        window.asked = options;
        if (folder === null)
          throw new window.DOMException("closed", "AbortError");
        const root = await window.navigator.storage.getDirectory();
        return root.getDirectoryHandle(folder, { create: true });
      };
    }, name);
  };
  const opened = (tool) => tool.page.evaluate(() => window.pickings);

  /**
   * Stands for the question of the next visit, « may the site still write there? »: the folders of
   * the private storage are never asked. It keeps each question, and whether a click was behind it.
   */
  const answers = (tool, answer) =>
    tool.page.evaluate((given) => {
      window.questions = [];
      window.FileSystemDirectoryHandle.prototype.requestPermission =
        async function (options) {
          window.questions.push({
            ...options,
            inClick: window.navigator.userActivation.isActive,
          });
          return given;
        };
    }, answer);
  const questions = (tool) => tool.page.evaluate(() => window.questions);
  const ASKED = [{ mode: "readwrite", inClick: true }];
  /** The scripts of NeverSink's files. */
  const BASE_FILES = /\/(\d-[a-z-]+)\.[^/]*\.js$/;

  /** The files of a folder of the private storage, by their names. */
  const filesIn = (tool, name) =>
    tool.page.evaluate(async (folder) => {
      const root = await window.navigator.storage.getDirectory();
      const directory = await root.getDirectoryHandle(folder, { create: true });
      const files = {};
      for await (const [file, handle] of directory.entries())
        files[file] = await (await handle.getFile()).text();
      return files;
    }, name);
  /** The same, without the settings of the game. */
  const filtersIn = async (tool, name) => {
    const { [SETTINGS]: settings, ...filters } = await filesIn(tool, name);
    assert.equal(settings, "[UI]");
    return filters;
  };

  /** Puts a file in a folder of the private storage. */
  const putIn = (tool, name, file, text) =>
    tool.page.evaluate(
      async ([folder, fileName, content]) => {
        const root = await window.navigator.storage.getDirectory();
        const directory = await root.getDirectoryHandle(folder, {
          create: true,
        });
        const handle = await directory.getFileHandle(fileName, {
          create: true,
        });
        const stream = await handle.createWritable();
        await stream.write(content);
        await stream.close();
      },
      [name, file, text],
    );

  it("is offered to Chrome on Windows alone", async () => {
    const isOffered = async (userAgent, hasPicker = true) => {
      let offered;
      await openPage(
        { ...COMPUTER, userAgent },
        async (tool) => {
          await tool.runs();
          // The guide of Windows, whoever looks at it.
          await tool.pick("system", "windows");
          offered = (await buttonOf(tool).count()) === 1;
          assert.equal((await tool.steps()).length, offered ? 2 : 4);
        },
        (page) =>
          page.addInitScript((has) => {
            if (has) window.showDirectoryPicker = () => {};
            else delete window.showDirectoryPicker;
          }, hasPicker),
      );
      return offered;
    };
    assert.equal(await isOffered(WINDOWS), true);
    assert.equal(await isOffered(WINDOWS, false), false);
    assert.equal(await isOffered(MAC), false);
    assert.equal(await isOffered(undefined), false);
  });

  it("makes two steps, the four by hand unfolded after a download", () =>
    withTool(OPTIONS, async (tool) => {
      const [first, second, ...more] = await tool.steps();
      assert.match(first, /^Straight into the game folder In the window/);
      assert.match(second, /^Pick your filter .+ filtersmith-1-acts-1-to-3 /);
      assert.deepEqual(more, []);
      await tool.guide.getByText("Or by hand").click();
      assert.equal((await tool.steps()).length, 6);
      await tool.guide.getByText("Or by hand").click();
      await tool.save();
      await tool.result.getByText("Now install them: 4 steps").waitFor();
      assert.equal((await tool.steps()).length, 6);
      // Folded again, and unfolded by the next download, the same as the one before.
      await tool.guide.getByText("Or by hand").click();
      assert.equal((await tool.steps()).length, 2);
      await tool.save();
      await tool.guide.locator("details[open]").waitFor();
      // The guides of the two others are the ones of every browser.
      await tool.pick("system", "linux");
      assert.equal((await tool.steps()).length, 4);
      assert.equal(await tool.guide.getByText("Or by hand").isVisible(), false);
    }));

  it("writes the six filters of the answers, and nothing else", () =>
    withTool(OPTIONS, async (tool) => {
      await standIn(tool, GAME);
      // Longer than the new one: a stream that kept it would leave its end.
      await putIn(
        tool,
        GAME,
        "filtersmith-1-acts-1-to-3.filter",
        "# a former filter\n".repeat(200_000),
      );
      await tool.pick("weapons", "bow");
      await tool.page.evaluate(() => {
        window.counted = [];
        window.goatcounter = { count: (visit) => window.counted.push(visit) };
      });
      await buttonOf(tool).click();
      await says(tool, "✓ Six filters installed");
      assert.deepEqual(await tool.page.evaluate(() => window.counted), [
        { path: "filter-downloaded", event: true },
      ]);
      assert.deepEqual(await tool.page.evaluate(() => window.asked), {
        mode: "readwrite",
        startIn: "documents",
      });
      const filters = await filtersIn(tool, GAME);
      const pack = readZip((await tool.save()).bytes);
      // The date of each header is the one of its click.
      const undated = (text) => text.replace(/^# *GENERATED:.*$/m, "");
      assert.deepEqual(
        Object.entries(filters)
          .map(([name, text]) => [name, undated(text)])
          .sort(),
        pack.map(({ name, bytes }) => [name, undated(bytes.toString())]).sort(),
      );
      // An answer changed since: what was installed no longer holds it.
      await tool.pick("weapons", "wand");
      assert.equal(
        await tool.guide.getByText("✓ Six filters installed").count(),
        0,
      );
    }));

  it("says which item it left out, when the names load with it alone", () =>
    withTool(
      OPTIONS,
      async (tool) => {
        await tool.comeBackWithoutNames({
          items: [{ bases: ["Patched Ring"], rarity: "rare" }],
        });
        await standIn(tool, GAME);
        await buttonOf(tool).click();
        await says(tool, "✓ Six filters installed");
        await tool.form.getByText("no longer knows its base").waitFor();
        assert.doesNotMatch((await tool.drops()).join(), /yours/);
      },
      [/ERR_FAILED/],
    ));

  it("remembers the folder at the next visit", () =>
    withTool(OPTIONS, async (tool) => {
      await standIn(tool, GAME);
      assert.equal(await buttonOf(tool).innerText(), INSTALL);
      await buttonOf(tool).click();
      await says(tool, "✓ Six filters installed");
      await tool.reload();
      await standIn(tool, GAME);
      await tool.guide.getByRole("button", { name: UPDATE }).click();
      await says(tool, "✓ Six filters installed");
      assert.equal(await opened(tool), 0);
    }));

  it("writes nothing in another folder, and says so", () =>
    withTool(OPTIONS, async (tool) => {
      await standIn(tool, "My Games");
      await buttonOf(tool).click();
      await says(tool, "Nothing was installed");
      assert.deepEqual(await filtersIn(tool, "My Games"), {});
      // The folder where the game is installed has the same name.
      await standIn(tool, GAME, null);
      await buttonOf(tool).click();
      await tool.guide.locator('button[aria-disabled="false"]').waitFor();
      await says(tool, "Nothing was installed");
      assert.deepEqual(await filesIn(tool, GAME), {});
      // It isn't the one that is remembered.
      await standIn(tool, GAME);
      await buttonOf(tool).click();
      await says(tool, "✓ Six filters installed");
      assert.equal(await opened(tool), 1);
    }));

  it("says nothing to a player who closes the window", () =>
    withTool(OPTIONS, async (tool) => {
      const before = await tool.guide.innerText();
      await standIn(tool, null);
      await buttonOf(tool).click();
      await tool.guide.locator('button[aria-disabled="false"]').waitFor();
      assert.equal(await opened(tool), 1);
      assert.equal(await tool.guide.innerText(), before);
    }));

  it("says so when the window of the browser fails", () =>
    withTool(
      OPTIONS,
      async (tool) => {
        await tool.page.evaluate(() => {
          window.showDirectoryPicker = async () => {
            throw new window.DOMException("no click", "SecurityError");
          };
        });
        await buttonOf(tool).click();
        await says(tool, "couldn’t be written in that folder");
      },
      [/SecurityError|no click/],
    ));

  it("asks for the folder again once it is gone", () =>
    withTool(
      OPTIONS,
      async (tool) => {
        await standIn(tool, GAME);
        await buttonOf(tool).click();
        await says(tool, "✓ Six filters installed");
        await tool.page.evaluate(async (name) => {
          const root = await window.navigator.storage.getDirectory();
          await root.removeEntry(name, { recursive: true });
        }, GAME);
        await buttonOf(tool).click();
        await says(tool, "couldn’t be written in that folder");
        assert.equal(await buttonOf(tool).innerText(), INSTALL);
        await standIn(tool, GAME);
        await buttonOf(tool).click();
        await says(tool, "✓ Six filters installed");
        assert.equal(await opened(tool), 1);
      },
      [/doesn’t read its filters in Path of Exile 2/],
    ));

  it("asks the browser again at the next visit, and follows its answer", () =>
    withTool(OPTIONS, async (tool) => {
      await standIn(tool, GAME);
      await buttonOf(tool).click();
      await says(tool, "✓ Six filters installed");
      const empty = () =>
        tool.page.evaluate(async (name) => {
          const root = await window.navigator.storage.getDirectory();
          const folder = await root.getDirectoryHandle(name);
          for await (const key of folder.keys())
            if (key.endsWith(".filter")) await folder.removeEntry(key);
        }, GAME);
      const idle = () =>
        tool.guide.locator('button[aria-disabled="false"]').first().waitFor();

      // The question is closed without an answer: nothing written, nothing said, the folder stays.
      await tool.reload();
      await standIn(tool, GAME);
      await answers(tool, "prompt");
      await empty();
      const before = await tool.guide.innerText();
      await tool.guide.getByRole("button", { name: UPDATE }).click();
      await idle();
      assert.deepEqual(await questions(tool), ASKED);
      assert.deepEqual(await filtersIn(tool, GAME), {});
      assert.equal(await tool.guide.innerText(), before);

      // Granted: written, and the window never opens.
      await answers(tool, "granted");
      await buttonOf(tool).click();
      await says(tool, "✓ Six filters installed");
      assert.deepEqual(await questions(tool), ASKED);
      assert.equal(await opened(tool), 0);

      // Refused: nothing written, the folder forgotten for good.
      await tool.reload();
      await standIn(tool, GAME);
      await answers(tool, "denied");
      await empty();
      await tool.guide.getByRole("button", { name: UPDATE }).click();
      await tool.guide.getByRole("button", { name: INSTALL }).waitFor();
      assert.deepEqual(await filtersIn(tool, GAME), {});
      assert.equal(await opened(tool), 0);
      await tool.reload();
      await tool.guide.getByRole("button", { name: INSTALL }).waitFor();
    }));

  it("forgets for good a folder that is gone", () =>
    withTool(
      OPTIONS,
      async (tool) => {
        await standIn(tool, GAME);
        await buttonOf(tool).click();
        await says(tool, "✓ Six filters installed");
        await tool.page.evaluate(async (name) => {
          const root = await window.navigator.storage.getDirectory();
          await root.removeEntry(name, { recursive: true });
        }, GAME);
        await buttonOf(tool).click();
        await says(tool, "couldn’t be written in that folder");
        await tool.reload();
        // Time for the storage to answer.
        await tool.page.waitForTimeout(500);
        assert.equal(await buttonOf(tool).innerText(), INSTALL);
      },
      [/doesn’t read its filters in Path of Exile 2/],
    ));

  it("asks for the folder first, once, and writes the answers of the end", () =>
    withTool(OPTIONS, async (tool) => {
      await standIn(tool, GAME);
      let release;
      let loads = 0;
      const held = new Promise((resolve) => (release = resolve));
      await tool.page.route(BASE_FILES, async (route) => {
        loads += 1;
        await held;
        await route.continue();
      });
      await buttonOf(tool).click();
      await tool.guide.getByRole("button", { name: /^Building/ }).waitFor();
      // The window opened before anything was loaded.
      assert.equal(await opened(tool), 1);
      assert.ok(loads > 0);
      assert.equal(await buttonOf(tool).getAttribute("aria-disabled"), "true");
      // A click on what is turned off: Playwright would wait for the button.
      await buttonOf(tool).dispatchEvent("click");
      await tool.pick("weapons", "bow");
      release();
      await says(tool, "✓ Six filters installed");
      assert.equal(await opened(tool), 1);
      for (const text of Object.values(await filtersIn(tool, GAME)))
        assert.match(text, /^# Weapons: +bow/m);
    }));

  it("says nothing of an answer changed while the files are written", () =>
    withTool(OPTIONS, async (tool) => {
      await standIn(tool, GAME);
      await tool.page.evaluate(() => {
        window.counted = [];
        window.goatcounter = { count: (visit) => window.counted.push(visit) };
        const file = window.FileSystemFileHandle.prototype;
        const { createWritable } = file;
        const held = new Promise((resolve) => (window.release = resolve));
        file.createWritable = async function (options) {
          window.isWriting = true;
          await held;
          return createWritable.call(this, options);
        };
      });
      await buttonOf(tool).click();
      await tool.page.waitForFunction(() => window.isWriting);
      const counted = () => tool.page.evaluate(() => window.counted.length);
      assert.equal(await counted(), 0);
      await tool.pick("weapons", "bow");
      await tool.page.evaluate(() => window.release());
      await tool.guide.getByRole("button", { name: UPDATE }).waitFor();
      await tool.guide.locator('button[aria-disabled="false"]').waitFor();
      assert.equal(await counted(), 1);
      assert.equal(
        await tool.guide.getByText("✓ Six filters installed").count(),
        0,
      );
    }));

  it("keeps what it says while another system is looked at", () =>
    withTool(OPTIONS, async (tool) => {
      await standIn(tool, GAME);
      await buttonOf(tool).click();
      await says(tool, "✓ Six filters installed");
      await tool.pick("system", "mac");
      assert.equal(await buttonOf(tool).count(), 0);
      await tool.pick("system", "windows");
      await says(tool, "✓ Six filters installed");
    }));

  it("says when the files of NeverSink didn’t load", () =>
    withTool(
      OPTIONS,
      async (tool) => {
        await standIn(tool, GAME);
        await tool.page.route(/\/\d-[a-z-]+\.[^/]*\.js$/, (route) =>
          route.abort(),
        );
        await buttonOf(tool).click();
        await says(tool, "NeverSink’s files didn’t load");
        assert.deepEqual(await filtersIn(tool, GAME), {});
      },
      [/ERR_FAILED/, /dynamically imported module/],
    ));
});

describe("the keyboard", () => {
  const ON_WINDOWS = { ...COMPUTER, userAgent: WINDOWS };
  for (const [screen, options] of Object.entries({
    COMPUTER,
    PHONE,
    ON_WINDOWS,
  }))
    it(`reaches every question and the guide, and shows where it is (${screen.toLowerCase()})`, () =>
      withTool(options, async (tool) => {
        await tool.page.locator("main").focus();
        const reached = new Set();
        const unseen = [];
        for (let tabs = 0; tabs < MOST_TABS; tabs++) {
          await tool.page.keyboard.press("Tab");
          const { inFooter, inTool, name, label, visible, outlined } =
            await tool.page.evaluate(focused);
          if (inFooter) break;
          // The Discord link comes before the questions, the download after them.
          if (!inTool) continue;
          reached.add(name || label);
          if (visible < 0.9 || !outlined) unseen.push(label);
        }
        assert.deepEqual(
          [...reached],
          [
            ...QUESTIONS,
            "Reset to defaults",
            "system",
            ...(options === PHONE ? [] : ["Copy the prompt", "Read it all"]),
            // The short guide keeps the path folded.
            ...(options === ON_WINDOWS
              ? ["Install in my game folder", "Or by hand"]
              : ["Copy"]),
          ],
        );
        assert.deepEqual(unseen, []);
      }));
});

// The stages whose level sticks out of its card, or takes more lines than it may. Runs in the page.
function levelsOutOfPlace(mostLines) {
  return [...document.querySelectorAll("label:has(small)")]
    .filter((card) => {
      const words = document.createRange();
      words.selectNodeContents(card.querySelector("small"));
      const { left, right } = card.getBoundingClientRect();
      const lines = [...words.getClientRects()];
      return (
        lines.length > mostLines ||
        lines.some((line) => line.left < left || line.right > right)
      );
    })
    .map((card) => card.innerText);
}

/**
 * Runs in the page: what has the focus, how much of what is drawn for it is on the screen, and
 * whether an outline shows it. The field itself is hidden from the eye, its outline with it: the
 * one to see is on its card, on its words, on the bar of the slider or around the four bars of a currency.
 */
function focused() {
  const field = document.activeElement;
  const drawn = field.closest("label, .bars") ?? field;
  const tool = field.closest("form, #install");
  const { top, bottom, height } = drawn.getBoundingClientRect();
  // On a phone, the download covers the foot of the screen.
  const foot = document.querySelector("main aside > .download");
  const isHeld = window.getComputedStyle(foot).position === "sticky";
  const end = isHeld ? foot.getBoundingClientRect().top : innerHeight;
  const onScreen = Math.min(bottom, end) - Math.max(top, 0);
  const around = [drawn, ...(drawn.parentElement?.querySelectorAll("*") ?? [])];
  return {
    inFooter: field.closest("footer") !== null,
    inTool: tool !== null,
    name: field.getAttribute("name"),
    label:
      field.getAttribute("value") ??
      (field.querySelector("span") ?? field).textContent.trim(),
    visible: onScreen / height,
    outlined: around.some(
      (element) =>
        element !== tool &&
        element.checkVisibility({ opacityProperty: true }) &&
        window.getComputedStyle(element).outlineStyle === "solid",
    ),
  };
}

describe("the titles of the groups", () => {
  const MIDDLE = "Your loot";
  const LOOK = "The look";
  const ITEMS = "Add your items";
  const LAST = "Install the filters";
  /** The colours of `--color-unlit` and `--color-text`. */
  const UNLIT = [38, 35, 30];
  const WHITE = [255, 255, 255];
  /** Heights on the screen: just under it, and where the tip goes by the letters. */
  const UNDER = 1.05;
  const HALFWAY = 0.7;

  const titleOf = (tool, name) => tool.page.locator("h2", { hasText: name });

  function assertDark({ colours, shift, lineWidth, opacity }) {
    for (const colour of colours) assert.deepEqual(colour, UNLIT);
    assert.ok(shift > lineWidth, `the weapon is at ${shift}`);
    assert.equal(opacity, 0);
  }

  function assertLit({ colours, shift, opacity }) {
    for (const colour of colours) assert.deepEqual(colour, WHITE);
    assert.equal(shift, 0);
    assert.equal(opacity, 0.62);
  }

  /** The tip is by the letters: the last ones are lit more than the first, and some are warm. */
  function assertHalfway({ colours, shift, lineWidth }) {
    const [first, last] = [colours[0], colours.at(-1)];
    assert.ok(first[1] < last[1], `from ${first} to ${last}`);
    const isWarm = ([red, , blue]) => red - blue > 40;
    assert.ok(colours.some(isWarm), `no warm letter: ${colours.join(" / ")}`);
    assert.ok(shift > 0 && shift < lineWidth, `the weapon is at ${shift}`);
  }

  it("wait in the dark, are lit as the weapon comes in, and go back", () =>
    withTool(COMPUTER, async (tool) => {
      const title = titleOf(tool, MIDDLE);
      assertDark(await title.evaluate(titleAt, UNDER));
      assertHalfway(await title.evaluate(titleAt, HALFWAY));
      assertLit(await title.evaluate(titleAt, 0.59));
      assertLit(await title.evaluate(titleAt, 0.1));
      assertDark(await title.evaluate(titleAt, UNDER));
    }));

  it("are all lit at the end of the page, however tall the screen", () =>
    withTool({ viewport: { width: 1366, height: 2400 } }, async (tool) => {
      const title = titleOf(tool, LAST);
      // Too low on this screen to arrive by its place alone.
      const { y } = await title.boundingBox();
      assert.ok(y > 2400 * 0.6, `the title is at ${y}`);
      assertLit(await title.evaluate(titleAt, 0));
    }));

  it("follow an answer that moves them without a scroll", () =>
    withTool(COMPUTER, async (tool) => {
      // Chromium scrolls to hold what is on the screen in its place; Safari doesn't.
      await tool.page.addStyleTag({
        content: "html { overflow-anchor: none; }",
      });
      const title = titleOf(tool, MIDDLE);
      const { colours } = await title.evaluate(titleAt, HALFWAY);
      const top = () => title.evaluate((h2) => h2.getBoundingClientRect().top);
      const from = await top();
      // Off the screen, so that nothing scrolls to reach it.
      await tool.slider.evaluate((field) => {
        field.value = "6";
        field.dispatchEvent(new window.Event("input", { bubbles: true }));
      });
      const moved = await title.evaluate(titleAt, null);
      assert.notEqual(await top(), from);
      assert.notDeepEqual(moved.colours, colours);
    }));

  it("are lit while the keyboard is in their group", () =>
    withTool(COMPUTER, async (tool) => {
      const title = titleOf(tool, MIDDLE);
      // Its first question is on the screen already: the keyboard gets there without a scroll.
      await title.evaluate(titleAt, 0.75);
      await tool.page.locator('input[name="defences"]').last().focus();
      await tool.page.keyboard.press("Tab");
      const { y } = await title.boundingBox();
      assert.ok(y > 768 * 0.6, `the title is at ${y}`);
      assertLit(await title.evaluate(titleAt, null));
      await tool.page.keyboard.press("Shift+Tab");
      const { shift } = await title.evaluate(titleAt, null);
      assert.ok(shift > 0, "the title stays lit once the keyboard has left");
    }));

  it("are in place and lit with reduced motion", () =>
    withTool({ ...COMPUTER, reducedMotion: "reduce" }, async (tool) => {
      assertLit(await titleOf(tool, MIDDLE).evaluate(titleAt, UNDER));
    }));

  it("are measured before they are drawn", () =>
    withTool(COMPUTER, async (tool) => {
      // The sizes come late, as when a page is restored in the middle of its scroll.
      await tool.page.addInitScript(() => {
        window.ResizeObserver = class {
          observe() {}
          disconnect() {}
        };
      });
      await tool.reload();
      assertHalfway(await titleOf(tool, MIDDLE).evaluate(titleAt, HALFWAY));
    }));

  it("are measured again when the width changes", async () => {
    // Two widths where the letters have the same size: only the line of the title changes.
    const [NARROW, WIDE] = [390, 600].map((width) => ({ width, height: 700 }));
    let expected;
    await withTool({ viewport: WIDE }, async (tool) => {
      expected = await titleOf(tool, MIDDLE).evaluate(titleAt, HALFWAY);
      assertHalfway(expected);
    });
    await withTool({ viewport: NARROW }, async (tool) => {
      const title = titleOf(tool, MIDDLE);
      await title.evaluate(titleAt, HALFWAY);
      await tool.page.setViewportSize(WIDE);
      assert.deepEqual(await title.evaluate(titleAt, HALFWAY), expected);
    });
  });

  it("are measured again when their font comes", () =>
    withTool(COMPUTER, async (tool) => {
      const title = titleOf(tool, MIDDLE);
      /** The weapon is dim up to 60 px after the title, which starts 70 px after the mask. */
      const assertDimUnder = ({ mask, titleWidth }) =>
        assert.ok(mask.includes(`${70 + titleWidth + 60}px`), mask);
      const before = await title.evaluate(titleAt, HALFWAY);
      assertDimUnder(before);
      await tool.page.addStyleTag({
        content: "form h2 { font-family: monospace; }",
      });
      const after = await title.evaluate(titleAt, HALFWAY);
      assert.notEqual(after.titleWidth, before.titleWidth);
      assertDimUnder(after);
    }));

  it("ask for no frame at rest", () =>
    withTool(COMPUTER, async (tool) => {
      await titleOf(tool, MIDDLE).evaluate(titleAt, HALFWAY);
      const asked = await tool.page.evaluate(async () => {
        const ask = window.requestAnimationFrame;
        let count = 0;
        window.requestAnimationFrame = (step) => {
          count++;
          return ask(step);
        };
        await new Promise((resolve) => window.setTimeout(resolve, 500));
        return count;
      });
      assert.equal(asked, 0);
    }));

  it("are read whole by a screen reader", () =>
    withTool(COMPUTER, async (tool) => {
      const read = [];
      for (const part of [tool.form, tool.guide])
        for (const title of await part.locator("h2").all())
          read.push(await title.ariaSnapshot());
      assert.deepEqual(
        read,
        ["Your character", MIDDLE, LOOK, ITEMS, LAST].map(
          (name) => `- heading "${name}" [level=2]`,
        ),
      );
    }));
});

/**
 * Runs in the page: scrolls until the middle of the title is at `height` of the screen, from 0 (its
 * top) to 1 (its foot), or leaves the page where it is without one, waits until nothing moves, and
 * says what is drawn: the colour of each letter, and where the weapon is from its place.
 */
async function titleAt(h2, height) {
  /** More frames than the weapon needs to come to rest. */
  const MOST_FRAMES = 600;
  const host = h2.parentElement;
  const weapon = host.querySelector("img");
  const letters = [...h2.querySelectorAll("i")];
  if (height !== null) {
    const { top, height: own } = h2.getBoundingClientRect();
    window.scrollBy(0, top + own / 2 - innerHeight * height);
  }
  const read = () => ({
    colours: letters.map((letter) =>
      window
        .getComputedStyle(letter)
        .color.match(/[\d.]+/g)
        .map((channel) => Math.round(channel * 255)),
    ),
    shift: Math.round(
      weapon.getBoundingClientRect().left - host.getBoundingClientRect().left,
    ),
    opacity: Number(window.getComputedStyle(weapon).opacity),
    mask: window.getComputedStyle(weapon.parentElement).maskImage,
    lineWidth: host.clientWidth,
    titleWidth: h2.querySelector("[aria-hidden]").offsetWidth,
  });
  let still = 0;
  let before = "";
  for (let frame = 0; still < 10; frame++) {
    if (frame > MOST_FRAMES) throw new Error("The title never comes to rest.");
    await new Promise(requestAnimationFrame);
    const now = JSON.stringify(read());
    still = now === before ? still + 1 : 0;
    before = now;
  }
  return read();
}

describe("the images of the game", () => {
  it("all load as the page is scrolled", () =>
    withTool(COMPUTER, async (tool) => {
      const images = tool.page.locator("form img, #install img");
      const count = await images.count();
      assert.ok(count > 0);
      for (let index = 0; index < count; index++) {
        await images.nth(index).scrollIntoViewIfNeeded();
        await tool.page.waitForFunction(
          (rank) =>
            document.querySelectorAll("form img, #install img")[rank]
              .naturalWidth > 0,
          index,
        );
      }
    }));
});

describe("the two languages", () => {
  it("lead to each other, and keep the answers", () =>
    withTool(COMPUTER, async (tool) => {
      const { page } = tool;
      const links = page.getByRole("banner").getByRole("navigation");
      const shown = () => links.locator("[aria-current]").innerText();
      assert.equal(await shown(), "EN");
      await tool.pick("weapons", "bow");

      await links.getByRole("link", { name: "Français" }).click();
      await page.waitForURL("**/fr/");
      await tool.runs();
      assert.equal(await shown(), "FR");
      assert.deepEqual(await tool.chosen("weapons"), ["bow"]);
      const inFrench = new Tool(page, "fr");
      await inFrench.resetButton.click();
      assert.deepEqual(await tool.chosen("weapons"), []);

      await links.getByRole("link", { name: "English" }).click();
      await page.waitForURL((url) => url.pathname === "/");
      await tool.runs();
      assert.deepEqual(await tool.chosen("weapons"), []);
    }));

  it("lead to the same page of the site, not to its home page", () =>
    withTool(COMPUTER, async ({ page }) => {
      await page.goto(`${site.origin}/legal-notice/`);
      await page.getByRole("link", { name: "Français" }).click();
      await page.waitForURL("**/fr/mentions-legales/");
      // The logo leads to the home page in French, and isn't the page shown.
      const logo = page.getByRole("link", { name: "Filtersmith" }).first();
      assert.equal(await logo.getAttribute("href"), "/fr/");
      assert.equal(await logo.getAttribute("aria-current"), null);
    }));

  it("name the drops of the preview in French, without loading the table of the names", () =>
    withTool({ lang: "fr", ...COMPUTER }, async (tool) => {
      await tool.pick("weapons", "bow");
      await tool.pick("stage", "maps-tier-15-up");
      assert.deepEqual(await tool.drops(), [
        "Orbe divin",
        "Heaume impérial exceptionnel",
        "Orbe exalté",
        "Arc oblitérateur rare masqué",
        "Pierre de téléportation (Palier 15)",
        "Gemme d'aptitude brute (Niveau 18)",
        "Bague de rubis magique masqué",
        "Arc oblitérateur à craft",
        "Éclat royal masqué",
        "Brise-mailles normal masqué",
        "Parchemin de sagesse",
      ]);
      const loaded = await tool.page.evaluate(() =>
        performance.getEntriesByType("resource").map(({ name }) => name),
      );
      assert.ok(loaded.length > 0);
      assert.deepEqual(
        loaded.filter((name) => BASE_NAMES.test(name)),
        [],
      );
    }));

  it("name the items in French, whatever the client they are copied in", () =>
    withTool({ lang: "fr", ...COMPUTER }, async (tool) => {
      const { itemHint, form, preview } = tool;
      const copyOfRare = (base) => `Rarity: Rare\nThe Sentry\n${base}`;
      await tool.paste(copyOfRare("Runeforged Refined Bracers"));
      await tool.paste(copyOfRare("Mail Vestments"));
      await tool.paste(
        "Classe d'objet: Armures\nRareté: Rare\nPeau\nHabits en mailles",
      );
      await itemHint
        .getByText("Collé : Habits en mailles", { exact: true })
        .waitFor();
      await form.getByRole("listitem").nth(2).waitFor();
      // The name of two bases once, and with the English one beside it for one of them.
      assert.deepEqual(await tool.items(), [
        "Rare · Habits en mailles Retirer",
        "Rare · Habits en mailles (Mail Vestments) Retirer",
        "Rare · Brassards raffinés runeforgés (Runeforged Refined Bracers) Brassards raffinés (Refined Bracers) (rare) : chaque exemplaire ressort, runeforgé ou non Retirer",
      ]);
      assert.deepEqual((await tool.drops()).slice(0, 2), [
        "Habits en mailles à toi",
        "Habits en mailles (Mail Vestments) à toi + 1 autre objet",
      ]);
      assert.deepEqual((await tool.kept()).items[1].bases, ["Mail Vestments"]);
      const { bytes } = await tool.save(tool.one);
      assert.match(
        bytes.toString(),
        /your item \(rare Chain Vestments or Mail Vestments\)/,
      );

      // Two helmets of the game under one English name: both stand out.
      await tool.paste(copyOfRare("Runeforged Gladiatorial Helm"));
      const both = "Casque cassis runeforgé ou Casque de gladiateur runeforgé";
      await itemHint.getByText(`Collé : ${both}`, { exact: true }).waitFor();
      const remove = form.getByRole("button", { name: `Retirer ${both}` });
      await remove.click();
      await remove.waitFor({ state: "detached" });

      // Back at the next visit, in English until the names are there.
      let release;
      const held = new Promise((resolve) => (release = resolve));
      await tool.page.route(BASE_NAMES, async (route) => {
        await held;
        await route.continue();
      });
      await tool.reload();
      await preview.getByText("Chain Vestments / Mail Vestments").waitFor();
      assert.ok((await tool.drops()).includes("Brise-mailles normal"));
      release();
      await preview.getByText("Habits en mailles").first().waitFor();
      assert.match(
        (await tool.items())[0],
        /^Rare · Habits en mailles Retirer$/,
      );
    }));

  it("give the same filter, in English", async () => {
    const files = [];
    for (const lang of LANGUAGES)
      await withTool({ lang, ...COMPUTER }, async (tool) => {
        await tool.comeBackWith({
          items: [{ bases: ["Ruby Ring"], rarity: "rare" }],
        });
        await tool.pick("classes", "ranger");
        const { name, bytes } = await tool.save(tool.one);
        files.push(`${name}\n${bytes}`);
      });
    const [first, second] = files;
    assert.equal(first, second);
  });

  for (const [lang, width] of inEach([320, 360, 1000]))
    it(`hold the drops of each theme in its card, ${width} px wide (${lang})`, () =>
      withTool({ lang, viewport: { width, height: 800 } }, async ({ page }) => {
        const cards = page.locator("label", {
          has: page.locator('input[name="theme"]'),
        });
        assert.equal(await cards.count(), 3);
        const out = await cards.evaluateAll((all) =>
          all.flatMap((card) => {
            const { left, right } = card.getBoundingClientRect();
            return [...card.querySelectorAll("span")]
              .filter((label) => {
                const drawn = label.getBoundingClientRect();
                return drawn.left < left || drawn.right > right;
              })
              .map((label) => label.textContent.trim());
          }),
        );
        assert.deepEqual(out, []);
      }));
});

describe("without its script", () => {
  it("the page says so at once when JavaScript is off", () =>
    openPage({ ...COMPUTER, javaScriptEnabled: false }, async (tool) => {
      assert.equal(await tool.scriptNeeded.isVisible(), true);
      assert.equal(await tool.form.isVisible(), false);
      assert.equal(await tool.preview.isVisible(), false);
    }));

  it("the install guide stays, and shows the system one picks", () =>
    openPage({ ...COMPUTER, javaScriptEnabled: false }, async (tool) => {
      assert.match((await tool.steps())[2], /%userprofile%/);
      await tool.pick("system", "linux");
      const steps = await tool.steps();
      assert.equal(steps.length, 4);
      assert.match(steps[1], /steamapps/);
      // Nothing would be copied.
      assert.equal(await tool.guide.getByText("Copy").count(), 0);
    }));

  it("the questions wait, then the page says so when the script doesn’t load", () =>
    openPage(
      COMPUTER,
      async (tool) => {
        assert.equal(await tool.form.isVisible(), true);
        for (const part of [tool.form, tool.download, tool.one]) {
          const waits = (element) => element.closest("[inert]") !== null;
          assert.equal(await part.evaluate(waits), true);
        }
        await tool.page.clock.fastForward("00:11");
        await tool.scriptNeeded.waitFor();
        assert.equal(await tool.form.isVisible(), false);
        assert.equal(await tool.preview.isVisible(), false);
        assert.equal(await tool.guide.isVisible(), true);
      },
      async (page) => {
        await page.clock.install();
        await page.route(/filter-forge/, (route) => route.abort());
      },
    ));

  it("the page says so even while the visit counter never answers", () =>
    openPage(
      COMPUTER,
      async (tool) => {
        await tool.page.clock.fastForward("00:31");
        await tool.scriptNeeded.waitFor();
        assert.equal(await tool.form.isVisible(), false);
      },
      async (page) => {
        await page.clock.install();
        await page.route(/filter-forge/, (route) => route.abort());
        await page.route(`${COUNTER}**`, () => {});
      },
      "domcontentloaded",
    ));
});
