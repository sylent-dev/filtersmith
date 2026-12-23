// The answers kept in the browser between two visits.
import { describe, expect, it } from "vitest";
import { DEFAULT_PROFILE, type Profile } from "./profile";
import { clearProfile, loadProfile, saveProfile } from "./storage";

const ANSWERS: Profile = {
  ...DEFAULT_PROFILE,
  stage: "maps-tier-1-to-5",
  classes: ["ranger"],
  weapons: ["bow"],
  lootShift: 1,
  items: [{ bases: ["Gothic Quarterstaff"], rarity: "rare" }],
};

/** A storage as the one of a browser, with what it holds. */
function storage(held: Record<string, string> = {}) {
  const store = {
    getItem: (key: string) => held[key] ?? null,
    setItem: (key: string, value: string) => void (held[key] = value),
    removeItem: (key: string) => void delete held[key],
  };
  return { held, storageOf: () => store };
}

describe("the answers kept in the browser", () => {
  it("come back as they were given", () => {
    const { storageOf } = storage();
    saveProfile(storageOf, ANSWERS);
    expect(loadProfile(storageOf)).toEqual(ANSWERS);
  });

  // The answers of every former visit are under this name: another one would lose them.
  it("are kept under a name that never changes", () => {
    const { held, storageOf } = storage();
    saveProfile(storageOf, ANSWERS);
    expect(Object.keys(held)).toEqual(["filtersmith-profile"]);
  });

  it("are none at the first visit, nor once cleared", () => {
    const { held, storageOf } = storage({ other: "kept" });
    expect(loadProfile(storageOf)).toBeNull();
    saveProfile(storageOf, ANSWERS);
    clearProfile(storageOf);
    expect(loadProfile(storageOf)).toBeNull();
    expect(held).toEqual({ other: "kept" });
  });

  it("are none to restore when they are the suggested ones, or can't be read", () => {
    const { held, storageOf } = storage();
    saveProfile(storageOf, DEFAULT_PROFILE);
    const [key] = Object.keys(held);
    expect(loadProfile(storageOf)).toBeNull();
    held[key!] = "{";
    expect(loadProfile(storageOf)).toBeNull();
  });

  it("are read as far as they can be", () => {
    const { held, storageOf } = storage();
    saveProfile(storageOf, ANSWERS);
    const [key] = Object.keys(held);
    held[key!] = JSON.stringify({ stage: "acts-7", weapons: ["bow", "axe"] });
    expect(loadProfile(storageOf)).toEqual({
      ...DEFAULT_PROFILE,
      weapons: ["bow"],
    });
  });

  it("never stop the page when the browser refuses its storage", () => {
    const refused = () => {
      throw new DOMException("The operation is insecure.", "SecurityError");
    };
    const full = () => ({
      getItem: () => null,
      setItem: refused,
      removeItem: refused,
    });
    for (const storageOf of [refused, full]) {
      expect(loadProfile(storageOf)).toBeNull();
      expect(() => saveProfile(storageOf, ANSWERS)).not.toThrow();
      expect(() => clearProfile(storageOf)).not.toThrow();
    }
  });
});
