// Checks what the tool of the home page does in a real browser (specs.md, Home page: its states and
// its acceptance criteria): the answers and what they change, the ones kept between two visits,
// the keyboard, the finger, and the page without its script. The logic has its own tests, in
// src/lib/; here, only what needs the page.
// Run after `npm run build`: `node scripts/check-island.mjs [dist]`, with the test runner of
// Node.js and the Chromium of Playwright (`npx playwright install --only-shell chromium`, once).
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { chromium } from "playwright";
import { serveSite } from "./static-server.mjs";

const [dist = "dist"] = process.argv.slice(2);

const COMPUTER = { viewport: { width: 1366, height: 768 } };
const PHONE = {
  viewport: { width: 390, height: 700 },
  isMobile: true,
  hasTouch: true,
};

/** How long a check waits for what the page must show, in milliseconds. */
const PATIENCE = 10_000;
/** More Tabs than the page has fields and links before the footer. */
const MOST_TABS = 100;

const SLIDER = "loot-level";
/** The questions, in the order of the page, by the name of their fields. */
const QUESTIONS = [
  "place",
  "stage",
  "classes",
  "weapons",
  "defences",
  "economy",
  "craft",
  "scrolls",
  SLIDER,
  "theme",
];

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
  constructor(page) {
    this.page = page;
    this.form = page.locator("form");
    this.slider = page.locator(`input[name="${SLIDER}"]`);
    this.levelCard = page.locator("[aria-live]", { hasText: "Hides" });
    this.resetButton = page.getByRole("button", {
      name: /^(Reset to defaults|Undo)$/,
    });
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

  /** The answers ticked, in the order of the page. */
  chosen(question) {
    return this.page
      .locator(`input[name="${question}"]:checked`)
      .evaluateAll((fields) => fields.map(({ value }) => value));
  }

  /** The loot level the slider stands on, as a screen reader says it. */
  level() {
    return this.slider.getAttribute("aria-valuetext");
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
}

/**
 * Opens the home page as a new visitor and gives its tool to `visit`, once `prepare` has changed
 * what the browser answers, if need be.
 */
async function openPage(options, visit, prepare = async () => {}) {
  const context = await browser.newContext(options);
  context.setDefaultTimeout(PATIENCE);
  try {
    const page = await context.newPage();
    await prepare(page);
    await page.goto(`${site.origin}/`);
    await visit(new Tool(page));
  } finally {
    await context.close();
  }
}

/**
 * Opens the home page and waits for the tool to run. A script that throws, a file that is missing
 * or an error in the console fails the check.
 */
async function withTool(options, visit) {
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
        if (message.type() === "error") problems.push(message.text());
      });
    },
  );
  assert.deepEqual(problems, []);
}

/* The functions given to `evaluate` run in the page, with the globals of the browser. */
/* global document, window, innerHeight, requestAnimationFrame */

describe("the answers", () => {
  it("are the suggested ones at the first visit, with nothing kept", () =>
    withTool(COMPUTER, async (tool) => {
      const answers = {};
      for (const question of QUESTIONS.filter((name) => name !== SLIDER))
        answers[question] = await tool.chosen(question);
      assert.deepEqual(answers, {
        place: ["campaign"],
        stage: ["acts-1-to-3"],
        classes: [],
        weapons: [],
        defences: [],
        economy: ["trade"],
        craft: ["yes"],
        scrolls: ["discreet"],
        theme: ["dark-fantasy"],
      });
      assert.equal(await tool.level(), "Soft");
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

  it("come back at the next visit, are reset, and undone until another is given", () =>
    withTool(COMPUTER, async (tool) => {
      const welcome = tool.page.getByText("Welcome back");
      await tool.pick("place", "maps");
      await tool.pick("weapons", "bow");
      await tool.pick("theme", "grimoire");
      const kept = await tool.kept();
      await tool.reload();
      await welcome.waitFor();
      assert.deepEqual(await tool.chosen("stage"), ["maps-tier-1-to-5"]);
      assert.deepEqual(await tool.chosen("weapons"), ["bow"]);
      assert.deepEqual(await tool.chosen("theme"), ["grimoire"]);

      // With the keyboard, which stays on the button.
      await tool.resetButton.press("Enter");
      assert.equal(await tool.resetButton.innerText(), "Undo");
      assert.deepEqual(await tool.chosen("weapons"), []);
      assert.equal(await tool.kept(), null);
      assert.equal(await welcome.isVisible(), false);
      await tool.page.keyboard.press("Enter");
      assert.deepEqual(await tool.chosen("weapons"), ["bow"]);
      assert.deepEqual(await tool.kept(), kept);

      await tool.resetButton.click();
      await tool.pick("scrolls", "hide");
      assert.equal(await tool.resetButton.innerText(), "Reset to defaults");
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

describe("the slider of the loot level", () => {
  it("follows the keyboard, keeps its shift from a stage to another, and comes back", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.slider.press("ArrowRight");
      await tool.slider.press("ArrowRight");
      assert.equal(await tool.level(), "Semi-Strict");
      assert.match(await tool.levelCard.innerText(), /changed by you/);

      // Two notches over Uber Strict: held at the end of the scale.
      await tool.pick("place", "maps");
      await tool.pick("stage", "maps-tier-15-up");
      assert.equal(await tool.level(), "Uber Plus Strict");
      assert.equal((await tool.kept()).lootShift, 2);

      await tool.page.getByRole("button", { name: /^Back to the/ }).click();
      assert.equal(await tool.level(), "Uber Strict");
      assert.match(await tool.levelCard.innerText(), /suggested for Tier 15\+/);
      const isFocused = (field) => field === document.activeElement;
      assert.equal(await tool.slider.evaluate(isFocused), true);
    }));

  it("follows the mouse", () =>
    withTool(COMPUTER, async (tool) => {
      await tool.slider.scrollIntoViewIfNeeded();
      const { x, y, width, height } = await tool.slider.boundingBox();
      const { mouse } = tool.page;
      await mouse.move(x + 2, y + height / 2);
      await mouse.down();
      await mouse.move(x + width / 2, y + height / 2, { steps: 5 });
      await mouse.up();
      assert.equal(await tool.level(), "Strict");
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
      assert.equal(await tool.level(), "Regular");
      assert.equal((await tool.kept()).lootShift, 1);
    }));
});

describe("the keyboard", () => {
  for (const [screen, options] of Object.entries({ COMPUTER, PHONE }))
    it(`reaches every question, and shows where it is (${screen.toLowerCase()})`, () =>
      withTool(options, async (tool) => {
        await tool.page.locator("main").focus();
        const reached = new Set();
        const unseen = [];
        for (let tabs = 0; tabs < MOST_TABS; tabs++) {
          await tool.page.keyboard.press("Tab");
          const { inForm, name, label, visible, outlined } =
            await tool.page.evaluate(focused);
          if (!inForm) {
            // The Discord link comes before the questions, the footer after them.
            if (reached.size > 0) break;
            continue;
          }
          reached.add(name || "reset");
          if (visible < 0.9 || !outlined) unseen.push(label);
        }
        assert.deepEqual([...reached], [...QUESTIONS, "reset"]);
        assert.deepEqual(unseen, []);
      }));
});

/**
 * Runs in the page: what has the focus, how much of what is drawn for it is on the screen, and
 * whether an outline shows it. The field itself is hidden from the eye, its outline with it: the
 * one to see is on its card, on its words or on the bar of the slider.
 */
function focused() {
  const field = document.activeElement;
  const drawn = field.closest("label") ?? field;
  const { top, bottom, height } = drawn.getBoundingClientRect();
  const onScreen = Math.min(bottom, innerHeight) - Math.max(top, 0);
  const around = [drawn, ...(drawn.parentElement?.querySelectorAll("*") ?? [])];
  return {
    inForm: field.closest("form") !== null,
    name: field.getAttribute("name"),
    label: `${field.getAttribute("name")} ${field.getAttribute("value")}`,
    visible: onScreen / height,
    outlined: around.some(
      (element) =>
        element !== field.closest("form") &&
        element.checkVisibility({ opacityProperty: true }) &&
        window.getComputedStyle(element).outlineStyle === "solid",
    ),
  };
}

describe("the titles of the groups", () => {
  const MIDDLE = "Your loot";
  const LAST = "The look";
  const DARK = { lit: 0, shift: "right", opacity: 0 };
  const LIT = { lit: 1, shift: "none", opacity: 0.62 };
  /** Heights on the screen: just under it, and where the tip goes by the letters. */
  const UNDER = 1.05;
  const HALFWAY = 0.7;

  it("wait in the dark, are lit as the weapon comes in, and go back", () =>
    withTool(COMPUTER, async (tool) => {
      const title = tool.page.locator("h2", { hasText: MIDDLE });
      assert.deepEqual(await title.evaluate(titleAt, UNDER), DARK);
      const between = await title.evaluate(titleAt, HALFWAY);
      assert.ok(between.lit > 0 && between.lit < 1, `half lit: ${between.lit}`);
      assert.equal(between.shift, "right");
      assert.deepEqual(await title.evaluate(titleAt, 0.59), LIT);
      assert.deepEqual(await title.evaluate(titleAt, 0.1), LIT);
      assert.deepEqual(await title.evaluate(titleAt, UNDER), DARK);
    }));

  it("are all lit at the end of the page, however tall the screen", () =>
    withTool({ viewport: { width: 1366, height: 2400 } }, async (tool) => {
      const title = tool.page.locator("h2", { hasText: LAST });
      // Too low on this screen to arrive by its place alone.
      const { y } = await title.boundingBox();
      assert.ok(y > 2400 * 0.6, `the title is at ${y}`);
      assert.deepEqual(await title.evaluate(titleAt, 0), LIT);
    }));

  it("follow an answer that moves them without a scroll", () =>
    withTool(COMPUTER, async (tool) => {
      // Chromium scrolls to hold what is on the screen in its place; Safari doesn't.
      await tool.page.addStyleTag({
        content: "html { overflow-anchor: none; }",
      });
      const title = tool.page.locator("h2", { hasText: MIDDLE });
      const { lit } = await title.evaluate(titleAt, HALFWAY);
      const top = () => title.evaluate((h2) => h2.getBoundingClientRect().top);
      const from = await top();
      // Off the screen, so that nothing scrolls to reach it.
      await tool.field("place", "maps").evaluate((field) => field.click());
      const moved = await title.evaluate(titleAt, null);
      assert.notEqual(await top(), from);
      assert.notEqual(moved.lit, lit);
    }));

  it("are in place and lit with reduced motion", () =>
    withTool({ ...COMPUTER, reducedMotion: "reduce" }, async (tool) => {
      const title = tool.page.locator("h2", { hasText: MIDDLE });
      assert.deepEqual(await title.evaluate(titleAt, UNDER), LIT);
    }));

  it("are read whole by a screen reader", () =>
    withTool(COMPUTER, async (tool) => {
      const names = tool.form.getByRole("heading", { level: 2 });
      assert.equal(
        await names.first().ariaSnapshot(),
        '- heading "Your character" [level=2]',
      );
      for (const [index, name] of [MIDDLE, LAST].entries())
        assert.equal(
          await names.nth(index + 1).ariaSnapshot(),
          `- heading "${name}" [level=2]`,
        );
    }));
});

/**
 * Runs in the page: scrolls until the middle of the title is at `height` of the screen, from 0 (its
 * top) to 1 (its foot), or leaves the page where it is without one, waits until nothing moves, and
 * says how lit the letters are on the whole and where the weapon is.
 */
async function titleAt(h2, height) {
  const weapon = h2.parentElement.querySelector("img");
  const letters = [...h2.querySelectorAll("i")];
  if (height !== null) {
    const { top, height: own } = h2.getBoundingClientRect();
    window.scrollBy(0, top + own / 2 - innerHeight * height);
  }
  const read = () => {
    const lights = letters.map((letter) =>
      Number(letter.style.getPropertyValue("--lit")),
    );
    return {
      lit: lights.reduce((sum, light) => sum + light, 0) / lights.length,
      shift: parseFloat(weapon.style.translate) > 0 ? "right" : "none",
      opacity: Number(window.getComputedStyle(weapon).opacity),
    };
  };
  const frame = () => new Promise(requestAnimationFrame);
  let still = 0;
  let before = "";
  while (still < 10) {
    await frame();
    const now = `${weapon.style.translate} ${JSON.stringify(read())}`;
    still = now === before ? still + 1 : 0;
    before = now;
  }
  return read();
}

describe("the images of the game", () => {
  it("all load as the page is scrolled", () =>
    withTool(COMPUTER, async (tool) => {
      const images = tool.form.locator("img");
      const count = await images.count();
      assert.ok(count > 0);
      for (let index = 0; index < count; index++) {
        await images.nth(index).scrollIntoViewIfNeeded();
        await tool.page.waitForFunction(
          (rank) =>
            document.querySelectorAll("form img")[rank].naturalWidth > 0,
          index,
        );
      }
    }));
});

describe("without its script", () => {
  it("the page says so at once when JavaScript is off", () =>
    openPage({ ...COMPUTER, javaScriptEnabled: false }, async (tool) => {
      assert.equal(await tool.scriptNeeded.isVisible(), true);
      assert.equal(await tool.form.isVisible(), false);
    }));

  it("the questions wait, then the page says so when the script doesn’t load", () =>
    openPage(
      COMPUTER,
      async (tool) => {
        assert.equal(await tool.form.isVisible(), true);
        assert.notEqual(await tool.form.getAttribute("inert"), null);
        await tool.page.clock.fastForward("00:11");
        await tool.scriptNeeded.waitFor();
        assert.equal(await tool.form.isVisible(), false);
      },
      async (page) => {
        await page.clock.install();
        await page.route(/filter-forge/, (route) => route.abort());
      },
    ));
});
