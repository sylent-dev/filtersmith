// The links of the site, built at the root (the base of Vitest is "/"): the trivial test that
// proves the setup of Vitest, until the parser brings the real ones (roadmap.md).
import { describe, expect, it } from "vitest";
import { currentOf, href } from "./url";

describe("href", () => {
  it("keeps a path as it is at the root", () => {
    expect(href("/mentions-legales/")).toBe("/mentions-legales/");
  });
});

describe("currentOf", () => {
  it("marks the page itself, a page of its section, and nothing elsewhere", () => {
    expect(currentOf("/", "/")).toBe("page");
    expect(currentOf("/guides/", "/guides/filtre/")).toBe("true");
    expect(currentOf("/", "/mentions-legales/")).toBeUndefined();
  });
});
