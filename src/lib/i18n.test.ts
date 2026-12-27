import { describe, expect, it } from "vitest";
import { LANGUAGES, langOf, ROUTES } from "./i18n";

describe("langOf", () => {
  it.each(LANGUAGES)("reads %s", (lang) => {
    expect(langOf(lang)).toBe(lang);
  });

  it.each([undefined, "", "de", "EN"])("refuses %s", (locale) => {
    expect(() => langOf(locale)).toThrow("No text in the language");
  });
});

describe("ROUTES", () => {
  it("gives an address of its own to each page in each language", () => {
    const paths = Object.values(ROUTES).flatMap((route) =>
      Object.values(route),
    );
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of paths) expect(path).toMatch(/^\/([a-z-]+\/)*$/);
  });
});
