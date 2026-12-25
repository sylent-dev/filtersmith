import { describe, expect, it, vi } from "vitest";
import { loadOnce } from "./load-once";

describe("a load run once", () => {
  it("waits for the first call, then gives the same thing to every caller", async () => {
    const load = vi.fn(async () => ({}));
    const once = loadOnce(load);
    expect(load).not.toHaveBeenCalled();
    const [one, other] = await Promise.all([once(), once()]);
    expect(other).toBe(one);
    expect(await once()).toBe(one);
    expect(load).toHaveBeenCalledOnce();
  });

  it("answers the callers in the order they asked", async () => {
    const answered: string[] = [];
    const once = loadOnce(async () => "loaded");
    await Promise.all(
      ["first", "second", "third"].map((caller) =>
        once().then(() => answered.push(caller)),
      ),
    );
    expect(answered).toEqual(["first", "second", "third"]);
  });

  it("fails for every caller who waits, then is run again", async () => {
    const cause = new TypeError("Failed to fetch");
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(cause)
      .mockResolvedValue("loaded");
    const once = loadOnce(load);
    const both = await Promise.allSettled([once(), once()]);
    expect(both).toEqual([
      { status: "rejected", reason: cause },
      { status: "rejected", reason: cause },
    ]);
    expect(load).toHaveBeenCalledOnce();
    expect(await once()).toBe("loaded");
  });
});
