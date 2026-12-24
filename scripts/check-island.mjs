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

/** The longest names a build gives the preview, the word « hidden » beside them. */
const LONG_NAMES = {
  stage: "maps-tier-15-up",
  weapons: ["shield"],
  defences: ["armour"],
  craft: false,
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
      name: "Reset to defaults",
    });
    this.preview = page.locator("aside", { hasText: "Preview" });
    this.status = page.getByRole("status");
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

  /** The drops of the preview, as they are read: `Gemini Bow rare hidden`. */
  async drops() {
    const lines = await this.preview.getByRole("listitem").allInnerTexts();
    return lines.map((line) => line.replace(/\s+/g, " ").trim());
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

  it("come back at the next visit, until they are reset", () =>
    withTool(COMPUTER, async (tool) => {
      const welcome = tool.page.getByText("Welcome back");
      await tool.pick("place", "maps");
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

describe("the preview", () => {
  it("follows every answer at once", () =>
    withTool(COMPUTER, async (tool) => {
      const title = tool.preview.getByRole("heading");
      assert.match(await title.innerText(), /Dark fantasy · Soft/);
      assert.ok((await tool.drops()).includes("Mail Breaker normal"));
      assert.equal((await tool.drops()).join().includes("hidden"), false);

      await tool.pick("weapons", "bow");
      await tool.pick("defences", "evasion");
      let drops = await tool.drops();
      assert.ok(drops.includes("Gemini Bow rare"));
      assert.ok(drops.includes("Slipstrike Vest rare"));
      assert.ok(drops.includes("Mail Breaker normal hidden"));

      await tool.pick("place", "maps");
      await tool.pick("stage", "maps-tier-15-up");
      assert.match(await title.innerText(), /Dark fantasy · Uber Strict/);
      drops = await tool.drops();
      assert.ok(drops.includes("Gemini Bow rare hidden"));
      assert.ok(drops.includes("Regal Shard hidden"));
      assert.ok(drops.includes("Gemini Bow to craft"));

      assert.ok(drops.includes("Uncut Skill Gem (Level 18)"));
      await tool.slider.press("ArrowRight");
      assert.match(await title.innerText(), /Uber Plus Strict/);
      drops = await tool.drops();
      assert.ok(drops.includes("Uncut Skill Gem (Level 18) hidden"));
      await tool.slider.press("ArrowLeft");

      await tool.pick("craft", "no");
      assert.ok((await tool.drops()).includes("Gemini Bow to craft hidden"));
      await tool.pick("economy", "ssf");
      drops = await tool.drops();
      for (const kept of ["Gemini Bow rare", "Regal Shard"])
        assert.ok(drops.includes(kept), kept);
      await tool.pick("scrolls", "hide");
      assert.ok((await tool.drops()).includes("Scroll of Wisdom hidden"));

      const colour = () =>
        tool.preview
          .getByText("Divine Orb")
          .evaluate((label) => window.getComputedStyle(label).color);
      const before = await colour();
      await tool.pick("theme", "grimoire");
      assert.match(await title.innerText(), /Grimoire/);
      assert.notEqual(await colour(), before);

      await tool.resetButton.click();
      assert.match(await title.innerText(), /Dark fantasy · Soft/);
    }));

  for (const width of [320, 1000])
    it(`holds the longest names in its frame, ${width} px wide`, () =>
      withTool({ viewport: { width, height: 800 } }, async (tool) => {
        for (const profile of [LONG_NAMES, FULL_PROFILE]) {
          await tool.comeBackWith(profile);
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
      }));

  for (const [screen, viewport] of Object.entries({
    "a laptop": { width: 1280, height: 720 },
    "a large screen": { width: 1440, height: 900 },
  }))
    it(`stays whole on ${screen} while the page scrolls`, () =>
      withTool({ viewport }, async (tool) => {
        await tool.comeBackWith(FULL_PROFILE);
        const drops = await tool.drops();
        assert.deepEqual(drops.slice(0, 3), [
          "Chain Vestments / Mail Vestments yours",
          "Omen of Chance yours",
          "+ 1 more of yours",
        ]);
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
      await tool.field("place", "maps").evaluate((field) => field.click());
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
      const titles = tool.form.getByRole("heading", { level: 2 });
      const read = [];
      for (const title of await titles.all())
        read.push(await title.ariaSnapshot());
      assert.deepEqual(
        read,
        ["Your character", MIDDLE, LAST].map(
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
      assert.equal(await tool.preview.isVisible(), false);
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
        assert.equal(await tool.preview.isVisible(), false);
      },
      async (page) => {
        await page.clock.install();
        await page.route(/filter-forge/, (route) => route.abort());
      },
    ));
});
