// The filters written in the folder the player picked: over the former ones, nothing else touched,
// and a filter that fails leaves the former one whole. The browser itself is the work of
// scripts/check-island.mjs.
import { describe, expect, it } from "vitest";
import { isGameFolder, writeFilters, type Folder } from "./game-folder";
import { FOLDERS } from "./install";

/** A folder in memory, whose files change once their stream is closed, as in a browser. */
function folderOf(files: Record<string, string>, refuses?: string) {
  const asked: string[] = [];
  const folder = {
    name: "Path of Exile 2",
    getFileHandle: async (name: string, options?: { create?: boolean }) => {
      asked.push(name);
      if (!(name in files) && !options?.create) throw new Error("NotFound");
      files[name] ??= "";
      let written = "";
      let isOver = false;
      return {
        createWritable: async () => ({
          write: async (text: string) => {
            if (name === refuses) throw new Error("QuotaExceeded");
            written += text;
          },
          close: async () => {
            if (isOver) throw new TypeError("closed twice");
            isOver = true;
            files[name] = written;
          },
          abort: async () => {
            isOver = true;
          },
        }),
      };
    },
  };
  return { folder: folder as unknown as Folder, files, asked };
}

const FILTERS = [
  { name: "filtersmith-1.filter", text: "Show\n" },
  { name: "filtersmith-2.filter", text: "Hide\n" },
];

describe("the folder of the game", () => {
  it("is told by its name, the last of the path the guide gives", () => {
    for (const { path } of [FOLDERS.windows!, FOLDERS.linux!])
      expect(isGameFolder({ name: path.split(/[\\/]/).at(-1)! })).toBe(true);
  });

  it.each(["My Games", "Documents", "Path of Exile", "path of exile 2", ""])(
    "isn’t « %s »",
    (name) => expect(isGameFolder({ name })).toBe(false),
  );
});

describe("the filters written in a folder", () => {
  it("go over the former ones, and nothing else is asked for", async () => {
    const { folder, files, asked } = folderOf({
      "filtersmith-1.filter": "a former filter, longer than the new one",
      "other.filter": "Show",
      "poe2_production_Config.ini": "[UI]",
    });
    await writeFilters(folder, FILTERS);
    expect(files).toEqual({
      "filtersmith-1.filter": "Show\n",
      "filtersmith-2.filter": "Hide\n",
      "other.filter": "Show",
      "poe2_production_Config.ini": "[UI]",
    });
    expect(asked).toEqual(FILTERS.map(({ name }) => name));
  });

  it("leave the former one whole when the folder refuses, and say why", async () => {
    const { folder, files } = folderOf(
      { "filtersmith-2.filter": "a former filter" },
      "filtersmith-2.filter",
    );
    await expect(writeFilters(folder, FILTERS)).rejects.toThrow(
      "QuotaExceeded",
    );
    expect(files["filtersmith-2.filter"]).toBe("a former filter");
  });
});
