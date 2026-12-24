// Reads a ZIP archive, for the tests of the pack (src/lib/zip.test.ts, scripts/check-island.mjs):
// written apart from what writes it, with the zlib of Node.js, from the directory at its end, as
// the systems do. It throws for an archive whose parts don't agree, and for anything the oldest form
// of the format doesn't have, which one tool or another refuses.
import assert from "node:assert/strict";
import { crc32, inflateRawSync } from "node:zlib";

export interface ReadEntry {
  readonly name: string;
  readonly bytes: Buffer;
  /** `2026-12-24 21:30:08`, as the archive writes it. */
  readonly date: string;
}

export function readZip(archive: Uint8Array): ReadEntry[] {
  const zip = Buffer.from(archive);
  const end = zip.length - 22;
  assert.equal(zip.readUInt32LE(end), 0x06054b50, "the end of the archive");
  const count = zip.readUInt16LE(end + 10);
  assert.equal(zip.readUInt16LE(end + 8), count);
  const start = zip.readUInt32LE(end + 16);
  assert.equal(start + zip.readUInt32LE(end + 12), end, "the directory");
  assert.equal(zip.readUInt16LE(end + 4), 0, "one disk");
  assert.equal(zip.readUInt16LE(end + 6), 0, "the directory on that disk");
  assert.equal(zip.readUInt16LE(end + 20), 0, "no comment on the archive");

  const entries: ReadEntry[] = [];
  let line = start;
  let next = 0;
  for (let index = 0; index < count; index++) {
    assert.equal(zip.readUInt32LE(line), 0x02014b50, "a line of the directory");
    const file = zip.readUInt32LE(line + 42);
    assert.equal(file, next, "a file right after the one before");
    assert.equal(zip.readUInt32LE(file), 0x04034b50, "the header of a file");
    // From the version needed to the length of what is said more: the same in both.
    assert.deepEqual(
      zip.subarray(file + 4, file + 30),
      zip.subarray(line + 6, line + 32),
    );
    // Its high byte is the system it comes from: a Unix would give the files its own rights, none.
    assert.equal(zip.readUInt16LE(line + 4), 20, "written by the version 2.0");
    assert.equal(zip.readUInt16LE(line + 6), 20, "read by the version 2.0");
    assert.equal(zip.readUInt16LE(line + 8), 0, "no option");
    assert.equal(zip.readUInt16LE(line + 10), 8, "compressed");
    assert.equal(zip.readUInt16LE(line + 30), 0, "nothing more on the file");
    assert.equal(zip.readUInt16LE(line + 32), 0, "no comment on the file");
    assert.equal(zip.readUInt16LE(line + 34), 0, "on the first disk");
    assert.equal(zip.readUInt16LE(line + 36), 0, "nothing said of its content");
    assert.equal(zip.readUInt32LE(line + 38), 0, "no right of its own");
    const nameLength = zip.readUInt16LE(line + 28);
    const name = zip.toString("utf8", line + 46, line + 46 + nameLength);
    const data = file + 30 + nameLength;
    assert.equal(zip.toString("utf8", file + 30, data), name);
    next = data + zip.readUInt32LE(line + 20);
    const bytes = inflateRawSync(zip.subarray(data, next));
    assert.equal(bytes.length, zip.readUInt32LE(line + 24), "the size");
    assert.equal(crc32(bytes), zip.readUInt32LE(line + 16), "the checksum");
    entries.push({
      name,
      bytes,
      date: dateOf(zip.readUInt16LE(line + 14), zip.readUInt16LE(line + 12)),
    });
    line += 46 + nameLength;
  }
  assert.equal(next, start, "nothing between the files and the directory");
  assert.equal(line, end, "nothing between the directory and the end");
  return entries;
}

function dateOf(day: number, time: number): string {
  const two = (value: number) => String(value).padStart(2, "0");
  const date = [1980 + (day >> 9), two((day >> 5) & 15), two(day & 31)];
  const clock = [two(time >> 11), two((time >> 5) & 63), two((time & 31) * 2)];
  return `${date.join("-")} ${clock.join(":")}`;
}
