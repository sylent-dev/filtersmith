// The folder of the game, asked to the player by their browser (File System Access API, Chrome, Edge
// and Opera), then kept for their next visit in the storage of the browser, on this device alone
// (docs/external-services.md). TypeScript doesn't know this part of the API yet.
import { mayWriteOn } from "../lib/install";

type Permission = { mode: "readwrite" };

declare global {
  interface Window {
    showDirectoryPicker?: (
      options: Permission & { startIn: "documents" },
    ) => Promise<FileSystemDirectoryHandle>;
  }
  interface FileSystemDirectoryHandle {
    requestPermission: (options: Permission) => Promise<PermissionState>;
  }
}

/** Whether this browser can write in the folder of the game. */
export function canPickFolder(): boolean {
  return (
    typeof window.showDirectoryPicker === "function" &&
    mayWriteOn(navigator.userAgent)
  );
}

/**
 * Asks the player for a folder, and whether the site may write in it; nothing when they close the
 * window or refuse. To call at once in a click, or the browser refuses to ask.
 */
export async function pickFolder(): Promise<
  FileSystemDirectoryHandle | undefined
> {
  try {
    return await window.showDirectoryPicker!({
      mode: "readwrite",
      startIn: "documents",
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === "AbortError") return;
    throw cause;
  }
}

/** Asks whether the site may still write in a folder kept from an earlier visit, in a click too. */
export function askAgain(
  folder: FileSystemDirectoryHandle,
): Promise<PermissionState> {
  return folder.requestPermission({ mode: "readwrite" });
}

/** The storage is shared by every page of the address: the name says whose it is. */
const DATABASE = "filtersmith";
const STORE = "folders";
const KEY = "game";

/** Runs a request in the storage, the only one that keeps a folder (`localStorage` keeps texts). */
function inStorage<T>(
  mode: IDBTransactionMode,
  ask: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(DATABASE, 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
    opening.onerror = () => reject(opening.error!);
    opening.onsuccess = () => {
      const database = opening.result;
      try {
        const transaction = database.transaction(STORE, mode);
        const request = ask(transaction.objectStore(STORE));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onabort = () => reject(transaction.error!);
      } catch (cause) {
        // Thrown here, it would leave the promise waiting for ever.
        reject(cause as DOMException);
      }
      // Closed once the transaction is over.
      database.close();
    };
  });
}

/** The folder of the last visit, if there is one: a browser that refuses its storage has none. */
export async function keptFolder(): Promise<
  FileSystemDirectoryHandle | undefined
> {
  try {
    return await inStorage<FileSystemDirectoryHandle | undefined>(
      "readonly",
      (store) => store.get(KEY),
    );
  } catch {
    return undefined;
  }
}

/** Keeps the folder for the next visit; refused by the browser, it holds for this one. */
export async function keepFolder(
  folder: FileSystemDirectoryHandle,
): Promise<void> {
  await inStorage("readwrite", (store) => store.put(folder, KEY)).catch(
    () => {},
  );
}

/** Forgets the folder: the player is asked for it again. */
export async function forgetFolder(): Promise<void> {
  await inStorage("readwrite", (store) => store.delete(KEY)).catch(() => {});
}
