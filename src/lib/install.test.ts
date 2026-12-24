import { describe, expect, it } from "vitest";
import {
  FOLDERS,
  foldersIn,
  mayWriteOn,
  stepsOf,
  SYSTEMS,
  systemOf,
} from "./install";

describe("systemOf", () => {
  const BROWSERS = [
    [
      "windows",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
    ],
    [
      "mac",
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15",
    ],
    [
      "linux",
      "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0",
    ],
    [
      "windows",
      "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
    ],
    [
      "windows",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1",
    ],
    ["windows", ""],
  ] as const;

  it.each(BROWSERS)("shows the guide of %s for « %s »", (system, agent) => {
    expect(systemOf(agent)).toBe(system);
  });

  // The phones and an unknown browser get the guide of Windows, not its folder.
  it("lets the site write in the folder of the game on Windows alone", () => {
    const allowed = BROWSERS.filter(([, agent]) => mayWriteOn(agent));
    expect(allowed).toEqual([BROWSERS[0]]);
  });
});

describe("the steps of the guide", () => {
  it("unzip the pack first, and one filter alone never", () => {
    expect(stepsOf("pack")).toEqual(["unzip", "open", "drop", "pick"]);
    expect(stepsOf("stage")).toEqual(["open", "drop", "pick"]);
  });
});

describe("the folders of the filters", () => {
  // Written a second time, not read from the module.
  it("are the ones of the game", () => {
    expect(FOLDERS.windows?.path).toBe(
      "%userprofile%\\Documents\\My Games\\Path of Exile 2",
    );
    expect(FOLDERS.linux?.path).toBe(
      "steamapps/compatdata/2694490/pfx/drive_c/users/steamuser/Documents/My Games/Path of Exile 2",
    );
    expect(FOLDERS.mac).toBeUndefined();
  });

  it("are cut after each folder, with nothing lost", () => {
    expect(foldersIn("a/b c/d")).toEqual(["a/", "b c/", "d"]);
    for (const system of SYSTEMS) {
      const path = FOLDERS[system]?.path ?? "";
      expect(foldersIn(path).join("")).toBe(path);
    }
  });
});
