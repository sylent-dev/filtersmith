// NeverSink's seven files, as the page loads them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadBaseFile } from "./base-files";
import { baseFileOf, SEVERITIES, type Severity } from "./severity";

describe("the files of the base", () => {
  it.each(SEVERITIES)("%s is loaded byte for byte", async (severity) => {
    const file = readFileSync(
      new URL(`base/${baseFileOf(severity)}`, import.meta.url),
    );
    const text = await loadBaseFile(severity);
    expect(Buffer.from(text).equals(file)).toBe(true);
  });

  it("reject for a severity that has no file", async () => {
    await expect(loadBaseFile("none" as Severity)).rejects.toThrow("none");
  });
});
