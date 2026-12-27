// The links of the site, built at the root (the base of Vitest is "/").
import { describe, expect, it } from "vitest";
import { currentOf, href, translationsOf } from "./url";

describe("href", () => {
  it("keeps a path as it is at the root", () => {
    expect(href("/legal-notice/")).toBe("/legal-notice/");
  });
});

describe("currentOf", () => {
  it("marks the page itself, a page of its section, and nothing elsewhere", () => {
    expect(currentOf("/", "/")).toBe("page");
    expect(currentOf("/fr/", "/fr/")).toBe("page");
    expect(currentOf("/guides/", "/guides/install/")).toBe("true");
    expect(currentOf("/guides/", "/legal-notice/")).toBeUndefined();
  });

  it("takes no home page for the section of the pages of its language", () => {
    expect(currentOf("/", "/legal-notice/")).toBeUndefined();
    expect(currentOf("/fr/", "/fr/mentions-legales/")).toBeUndefined();
  });
});

describe("translationsOf", () => {
  it.each(["/legal-notice/", "/fr/mentions-legales/"])(
    "gives the page of %s in each language",
    (current) => {
      expect(translationsOf(current)).toEqual([
        { lang: "en", path: "/legal-notice/" },
        { lang: "fr", path: "/fr/mentions-legales/" },
      ]);
    },
  );

  it.each(["/404/", "/404.html", "/fr/legal-notice/"])(
    "gives none for %s, which has no translation",
    (current) => {
      expect(translationsOf(current)).toEqual([]);
    },
  );
});
