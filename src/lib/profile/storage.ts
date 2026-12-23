// The answers kept between two visits (specs.md, Main action): in the storage of the browser, on
// this device alone, never sent. A browser may refuse its storage (private window, blocked site
// data, no room left) and throws: the answers then hold for the visit, and nothing is said.
import { DEFAULT_PROFILE, parseProfile, type Profile } from "./profile";

/** The storage is shared by every page of the address: the name says whose it is. */
const KEY = "filtersmith-profile";

/** Reached by a function, since reading `window.localStorage` alone may throw. */
type StorageOf = () => Pick<Storage, "getItem" | "setItem" | "removeItem">;

/**
 * The answers of the last visit; nothing when there are none to restore: no visit yet, answers
 * that can't be read, or that are the suggested ones.
 */
export function loadProfile(storageOf: StorageOf): Profile | null {
  try {
    const profile = parseProfile(storageOf().getItem(KEY));
    // Both hold their answers in the same order (`readProfile`).
    return JSON.stringify(profile) === JSON.stringify(DEFAULT_PROFILE)
      ? null
      : profile;
  } catch {
    return null;
  }
}

/** Keeps the answers for the next visit. */
export function saveProfile(storageOf: StorageOf, profile: Profile): void {
  try {
    storageOf().setItem(KEY, JSON.stringify(profile));
  } catch {
    // Refused by the browser: the answers hold for this visit.
  }
}

/** Forgets the answers: nothing of them stays on the device. */
export function clearProfile(storageOf: StorageOf): void {
  try {
    storageOf().removeItem(KEY);
  } catch {
    // Refused by the browser, which then kept nothing either.
  }
}
