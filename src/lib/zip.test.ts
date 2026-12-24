import { describe, expect, it } from "vitest";
import { readZip } from "../../scripts/read-zip";
import { zip } from "./zip";

// The clock of a player far from Greenwich, whose time is the one of the CI.
process.env.TZ = "Asia/Tokyo";

const date = new Date(2026, 11, 24, 21, 30, 9);

describe("the archive", () => {
  const LONG = "Show\r\n\tBaseType == “Mjölner”\n".repeat(20_000);

  it("gives back its texts under their names, in their order", async () => {
    const texts = {
      "b.filter": LONG,
      "a.filter": "Hide\n",
      "empty.filter": "",
    };
    const entries = Object.entries(texts).map(([name, text]) => ({
      name,
      text,
    }));
    const archive = await zip(entries, date);
    expect(
      readZip(archive).map(({ name, bytes }) => [name, bytes.toString()]),
    ).toEqual(Object.entries(texts));
    expect(archive.length).toBeLessThan(LONG.length / 20);
  });

  it.each([
    [date, "2026-12-24 21:30:08"],
    [new Date(2027, 0, 1, 0, 0, 0), "2027-01-01 00:00:00"],
    [new Date(2031, 9, 31, 23, 59, 59), "2031-10-31 23:59:58"],
  ])("dates its files on the clock of the player: %s", async (moment, said) => {
    const [file] = readZip(await zip([{ name: "a", text: "a" }], moment));
    expect(file?.date).toBe(said);
  });
});
