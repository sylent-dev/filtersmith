// A ZIP archive written in the browser, which compresses by itself (`CompressionStream`): only the
// envelope of the format is written here (docs/technical-choices.md, The download).
//
// The format is the one of PKWARE's APPNOTE.TXT, in its oldest form, which every system opens:
// each file behind its header, then the directory that lists them, then the end of the archive.

/** A text to put in the archive, under a name in plain ASCII. */
export interface ZipEntry {
  readonly name: string;
  readonly text: string;
}

/**
 * The version of the format that reads a compressed file, 2.0. Its high byte names the system the
 * archive comes from: 0, since a file from a Unix would come out with the rights written here, none.
 */
const VERSION = 20;
const DEFLATED = 8;

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, byte) => {
  let crc = byte;
  for (let bit = 0; bit < 8; bit++)
    crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  return crc;
});

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  return ~crc >>> 0;
}

async function deflate(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  const compressed = new Blob([bytes])
    .stream()
    .pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(compressed).arrayBuffer());
}

/** Numbers one after the other, each with its size in bytes, the lowest byte first. */
function record(...fields: readonly (readonly [number, 2 | 4])[]): Uint8Array {
  const bytes = fields.flatMap(([value, size]) =>
    Array.from({ length: size }, (_, index) => (value >>> (8 * index)) & 0xff),
  );
  return Uint8Array.from(bytes);
}

/** A moment on the clock of the player, as the format writes it: to two seconds, from 1980. */
function dosDate(date: Date): { readonly time: number; readonly day: number } {
  return {
    time:
      (date.getHours() << 11) |
      (date.getMinutes() << 5) |
      (date.getSeconds() >> 1),
    day:
      ((date.getFullYear() - 1980) << 9) |
      ((date.getMonth() + 1) << 5) |
      date.getDate(),
  };
}

/** The archive of the texts, in UTF-8, each dated `date`. */
export async function zip(
  entries: readonly ZipEntry[],
  date: Date,
): Promise<Uint8Array<ArrayBuffer>> {
  const { time, day } = dosDate(date);
  const encoder = new TextEncoder();
  const files: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = encoder.encode(entry.name);
    const bytes = encoder.encode(entry.text);
    const data = await deflate(bytes);
    /** What the header of the file and its line in the directory both say. */
    const facts = [
      [VERSION, 2],
      [0, 2], // No option.
      [DEFLATED, 2],
      [time, 2],
      [day, 2],
      [crc32(bytes), 4],
      [data.length, 4],
      [bytes.length, 4],
      [name.length, 2],
      [0, 2], // Nothing more on the file.
    ] as const;
    const header = record([0x04034b50, 4], ...facts);
    directory.push(
      record(
        [0x02014b50, 4],
        [VERSION, 2],
        ...facts,
        [0, 2], // No comment.
        [0, 2], // On the first disk.
        [0, 2],
        [0, 4], // No right of its own: the system that opens it gives them.
        [offset, 4],
      ),
      name,
    );
    files.push(header, name, data);
    offset += header.length + name.length + data.length;
  }
  const end = record(
    [0x06054b50, 4],
    [0, 2],
    [0, 2],
    [entries.length, 2],
    [entries.length, 2],
    [lengthOf(directory), 4],
    [offset, 4],
    [0, 2], // No comment.
  );
  return join([...files, ...directory, end]);
}

function lengthOf(parts: readonly Uint8Array[]): number {
  return parts.reduce((length, part) => length + part.length, 0);
}

function join(parts: readonly Uint8Array[]): Uint8Array<ArrayBuffer> {
  const whole = new Uint8Array(lengthOf(parts));
  let offset = 0;
  for (const part of parts) {
    whole.set(part, offset);
    offset += part.length;
  }
  return whole;
}
