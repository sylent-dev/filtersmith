// What the types can't hold of the texts of the island: a name no theme has, the order of the
// names, and the names in braces, which only throw once the page replaces them.
import { describe, expect, it } from "vitest";
import { THEMES } from "../lib/themes/themes";
import home from "./en/home.json";

/** The names in braces of every text, by its place: `items.pasted` → `["name"]`. */
function namesIn(texts: object, place = ""): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(texts).flatMap(([key, value]: [string, unknown]) => {
      const path = place ? `${place}.${key}` : key;
      if (typeof value === "object" && value !== null)
        return Object.entries(namesIn(value, path));
      const names = [...String(value).matchAll(/\{(.*?)\}/g)].map(
        ([, name]) => name!,
      );
      return names.length > 0 ? [[path, names]] : [];
    }),
  );
}

describe("the texts of the island", () => {
  it("name every theme, and no other", () => {
    expect(Object.keys(home.forge.theme.answers)).toEqual(
      THEMES.map(({ id }) => id),
    );
  });

  it("hold in braces the names the page replaces, and no other", () => {
    expect(namesIn(home.forge)).toEqual({
      "currencies.back": ["level", "currency"],
      "currencies.changed": ["count"],
      "preview.moreItems": ["count"],
      "download.pack": ["archive", "count"],
      "download.next.pack": ["steps"],
      "download.next.stage": ["steps"],
      "download.leftOutRules": ["names"],
      "download.leftOutItems": ["names"],
      "download.andOthers": ["first", "others"],
      "download.others": ["count"],
      "install.folder.pick": ["folder"],
      "install.folder.known": ["name"],
      "install.folder.next": ["menu", "file"],
      "install.folder.wrong": ["folder"],
      "install.agent.prompt.2": ["archive"],
      "install.agent.prompt.3": ["settings"],
      "install.agent.prompt.5": ["linux"],
      "install.selected": ["keys"],
      "install.guides.windows.unzip": ["archive"],
      "items.hint": ["keys"],
      "items.paste": ["keys"],
      "items.pasted": ["name"],
      "items.runeforged": ["rarity", "base"],
      "items.twoBases": ["one", "other"],
      "install.guides.windows.open": ["menu"],
      "install.guides.windows.pick": ["file"],
      "install.guides.linux.unzip": ["archive"],
      "install.guides.linux.pick": ["menu", "file"],
      "install.guides.mac.unzip": ["archive"],
      "install.guides.mac.open": ["menu"],
      "install.guides.mac.pick": ["file"],
    });
  });
});
