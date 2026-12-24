// The filters written in the folder the player picked: over the former ones, nothing else touched,
// and a filter that fails leaves the former one whole. The browser itself is the work of
// scripts/check-island.mjs.
import { describe, expect, it } from "vitest";
import { isGameFolder, writeFilters, type Folder } from "./game-folder";
import { FOLDERS } from "./install";

/** The file of the game that tells its folder, written a second time. */
const SETTINGS = "poe2_production_Config.ini";
const GAME = { [SETTINGS]: "[UI]" };

interface Given {
  folderName?: string;
  /** The file the browser refuses, by what is asked of it. */
  refuses?: { open?: string; write?: string; close?: string };
}

/**
 * A folder in memory, whose files change once their stream is closed, as in a browser: a stream
 * that keeps the former data writes over its start alone, and one that is closed may refuse.
 */
function folderOf(
  files: Record<string, string>,
  { folderName = "Path of Exile 2", refuses = {} }: Given = {},
) {
  const asked: string[] = [];
  const aborted: string[] = [];
  const folder = {
    name: folderName,
    getFileHandle: async (name: string, options?: { create?: boolean }) => {
      asked.push(name);
      if (name === refuses.open)
        throw new DOMException("refused", "NotAllowedError");
      if (!(name in files) && !options?.create)
        throw new DOMException("not there", "NotFoundError");
      files[name] ??= "";
      return {
        createWritable: async (kept?: { keepExistingData?: boolean }) => {
          let written = kept?.keepExistingData ? files[name]! : "";
          let isOver = false;
          return {
            write: async (text: string) => {
              if (name === refuses.write) throw new Error("QuotaExceeded");
              written = text + written.slice(text.length);
            },
            close: async () => {
              if (isOver) throw new TypeError("closed twice");
              isOver = true;
              if (name === refuses.close)
                throw new Error("NoModificationAllowed");
              files[name] = written;
            },
            abort: async () => {
              isOver = true;
              aborted.push(name);
            },
          };
        },
      };
    },
  };
  return { folder: folder as unknown as Folder, files, asked, aborted };
}

const FILTERS = [
  { name: "filtersmith-1.filter", text: "Show\n" },
  { name: "filtersmith-2.filter", text: "Hide\n" },
];

describe("the folder of the game", () => {
  it("is the last of the path the guide gives, with the settings of the game", async () => {
    for (const { path } of [FOLDERS.windows!, FOLDERS.linux!]) {
      const folderName = path.split(/[\\/]/).at(-1)!;
      const { folder, files } = folderOf({ ...GAME }, { folderName });
      expect(await isGameFolder(folder)).toBe(true);
      expect(files).toEqual(GAME);
    }
  });

  it.each([
    "My Games",
    "Documents",
    "Path of Exile",
    "path of exile 2",
    "Path of Exile 2 (1)",
    "Path of Exile 2 backup",
    " Path of Exile 2",
    "",
  ])("isn’t « %s »", async (folderName) => {
    const { folder } = folderOf({ ...GAME }, { folderName });
    expect(await isGameFolder(folder)).toBe(false);
  });

  it("isn’t the one where the game is installed, of the same name", async () => {
    const installed = { "PathOfExileSteam.exe": "MZ" };
    const { folder, files } = folderOf({ ...installed });
    expect(await isGameFolder(folder)).toBe(false);
    expect(files).toEqual(installed);
  });

  it("isn’t told by a browser that refuses to look", async () => {
    const { folder } = folderOf({ ...GAME }, { refuses: { open: SETTINGS } });
    await expect(isGameFolder(folder)).rejects.toThrow("refused");
  });
});

describe("the filters written in a folder", () => {
  it("go over the former ones, and nothing else is opened", async () => {
    const { folder, files, asked } = folderOf({
      ...GAME,
      "filtersmith-1.filter": "a former filter, longer than the new one",
      "other.filter": "Show",
    });
    await writeFilters(folder, FILTERS);
    expect(files).toEqual({
      ...GAME,
      "filtersmith-1.filter": "Show\n",
      "filtersmith-2.filter": "Hide\n",
      "other.filter": "Show",
    });
    // The settings are looked for, to know the folder.
    expect(asked).toEqual([SETTINGS, ...FILTERS.map(({ name }) => name)]);
  });

  it("never go in another folder", async () => {
    for (const [held, folderName] of [
      [GAME, "My Games"],
      [{}, "Path of Exile 2"],
    ] as const) {
      const { folder, files } = folderOf({ ...held }, { folderName });
      await expect(writeFilters(folder, FILTERS)).rejects.toThrow(folderName);
      expect(files).toEqual(held);
    }
  });

  it("leave the former one whole when the folder refuses, and say why", async () => {
    const { folder, files, aborted } = folderOf(
      { ...GAME, "filtersmith-2.filter": "a former filter" },
      { refuses: { write: "filtersmith-2.filter" } },
    );
    await expect(writeFilters(folder, FILTERS)).rejects.toThrow(
      "QuotaExceeded",
    );
    expect(files["filtersmith-2.filter"]).toBe("a former filter");
    // What was written of it is given up, not left beside the filters.
    expect(aborted).toEqual(["filtersmith-2.filter"]);
  });

  it("say so when the file isn’t replaced at the end", async () => {
    const { folder, files } = folderOf(
      { ...GAME, "filtersmith-1.filter": "a former filter" },
      { refuses: { close: "filtersmith-1.filter" } },
    );
    await expect(writeFilters(folder, FILTERS)).rejects.toThrow(
      "NoModificationAllowed",
    );
    expect(files["filtersmith-1.filter"]).toBe("a former filter");
  });
});
