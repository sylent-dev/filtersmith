// The filters written straight in the folder of the game (specs.md, Player install text), which the
// player picked in the window of their browser. Only the files given are written: nothing else of
// the folder is opened, changed or deleted.
import type { NamedFilter } from "./download";

/** The name of the folder, the last of its path on every system (`FOLDERS`, install.ts). */
const NAME = "Path of Exile 2";

/**
 * The settings of the game, beside which it reads its filters. The folder where the game itself is
 * installed has the same name, and not this file.
 */
export const SETTINGS = "poe2_production_Config.ini";

/** What is asked of a folder: the handle of the browser, or the one of a test. */
export type Folder = Pick<FileSystemDirectoryHandle, "name" | "getFileHandle">;

/** Whether the game reads its filters in a folder: its name, and its settings, never opened. */
export async function isGameFolder(folder: Folder): Promise<boolean> {
  if (folder.name !== NAME) return false;
  try {
    await folder.getFileHandle(SETTINGS);
    return true;
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === "NotFoundError")
      return false;
    throw cause;
  }
}

/**
 * Writes the filters in the folder of the game, each over the one of the same name, and rejects for
 * another folder. A file is replaced once it is whole: a filter that fails rejects and leaves the
 * former one as it was, or an empty file when there was none.
 */
export async function writeFilters(
  folder: Folder,
  filters: readonly NamedFilter[],
): Promise<void> {
  if (!(await isGameFolder(folder)))
    throw new Error(`The game doesn’t read its filters in ${folder.name}.`);
  for (const { name, text } of filters) {
    const file = await folder.getFileHandle(name, { create: true });
    const stream = await file.createWritable();
    try {
      await stream.write(text);
    } catch (cause) {
      // Nothing of it is kept; what was thrown first is what is said.
      await stream.abort().catch(() => {});
      throw cause;
    }
    await stream.close();
  }
}
