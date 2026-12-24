// The filters written straight in the folder of the game (specs.md, Player install text), which the
// player picked in the window of their browser. Only the files given are written: nothing else of
// the folder is read, changed or deleted.
import type { ZipEntry } from "./zip";

/** The name of the folder, the last of its path on every system (`FOLDERS`, install.ts). */
const NAME = "Path of Exile 2";

/** What is asked of a folder: the handle of the browser, or the one of a test. */
export type Folder = Pick<FileSystemDirectoryHandle, "name" | "getFileHandle">;

/** Whether a folder is the one of the game, by its name: the site reads nothing in it. */
export function isGameFolder({ name }: Pick<Folder, "name">): boolean {
  return name === NAME;
}

/**
 * Writes the filters in the folder, each over the one of the same name. A file is replaced once it
 * is whole: a filter that fails leaves the former one as it was, and rejects.
 */
export async function writeFilters(
  folder: Folder,
  filters: readonly ZipEntry[],
): Promise<void> {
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
