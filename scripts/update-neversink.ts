// Downloads NeverSink's filter for PoE2 at a given version into src/lib/base/: the 7 severities,
// the LICENSE and version.json (docs/technical-choices.md, NeverSink's base).
//
//   npm run update:neversink -- 1.0.1a    a tag of NeverSink's repository
//   npm run update:neversink -- 8d52bb0   a commit
//   npm run update:neversink -- latest    the latest release
//
// Every file is downloaded and checked before any is written: a run that fails to download or
// check a file changes nothing (`git restore src/lib/base/` undoes a run interrupted while
// writing). Run again on the same version, it rewrites nothing.

import { mkdir } from "node:fs/promises";
import {
  download as downloadFile,
  get,
  resolveCommit,
  writeIfChanged,
} from "./github.ts";

const REPOSITORY = "NeverSinkDev/NeverSink-Filter-for-PoE2";
const BASE_DIRECTORY = new URL("../src/lib/base/", import.meta.url);

/** The 7 severities: the name of the file in NeverSink's repository, and its name here. */
const SEVERITIES = [
  { type: "0-SOFT", file: "0-soft.filter" },
  { type: "1-REGULAR", file: "1-regular.filter" },
  { type: "2-SEMI-STRICT", file: "2-semi-strict.filter" },
  { type: "3-STRICT", file: "3-strict.filter" },
  { type: "4-VERY-STRICT", file: "4-very-strict.filter" },
  { type: "5-UBER-STRICT", file: "5-uber-strict.filter" },
  { type: "6-UBER-PLUS-STRICT", file: "6-uber-plus-strict.filter" },
].map((severity) => ({
  ...severity,
  source: `NeverSink's filter 2 - ${severity.type}.filter`,
}));

/** The tag of the latest release, for `latest`. */
async function latestTag(): Promise<string> {
  const response = await get(
    `https://api.github.com/repos/${REPOSITORY}/releases/latest`,
  );
  const release = (await response.json()) as { tag_name?: unknown };
  if (typeof release.tag_name !== "string") {
    throw new Error("The latest release of NeverSink's repository has no tag.");
  }
  return release.tag_name;
}

function download(commit: string, path: string): Promise<Buffer> {
  return downloadFile(REPOSITORY, commit, path);
}

/** A field of the header NeverSink writes at the top of each filter, e.g. `# VERSION:  1.0.1a`. */
function headerField(bytes: Buffer, field: string, path: string): string {
  const head = bytes.subarray(0, 2048).toString("utf8");
  const match = new RegExp(`^# ${field}:[ \\t]*(\\S+)`, "m").exec(head);
  if (!match) {
    throw new Error(`${path} has no "# ${field}:" line in its header.`);
  }
  return match[1];
}

async function main(): Promise<void> {
  const argument = process.argv[2];
  if (!argument || argument.startsWith("-")) {
    console.error("Usage: npm run update:neversink -- <tag | commit | latest>");
    process.exit(2);
  }

  const ref = argument === "latest" ? await latestTag() : argument;
  const commit = await resolveCommit(REPOSITORY, ref);
  console.log(`NeverSink's filter at ${ref} (commit ${commit})`);

  const files = new Map<string, Buffer>();
  let version: string | undefined;
  for (const severity of SEVERITIES) {
    const bytes = await download(commit, severity.source);
    // The header names the severity and the version: a file renamed or swapped upstream fails
    // here, before anything is written.
    const type = headerField(bytes, "TYPE", severity.source);
    if (type !== severity.type) {
      throw new Error(
        `${severity.source} says it is ${type}, not ${severity.type}.`,
      );
    }
    const fileVersion = headerField(bytes, "VERSION", severity.source);
    if (version !== undefined && fileVersion !== version) {
      throw new Error(
        `${severity.source} is version ${fileVersion}, the others ${version}.`,
      );
    }
    version = fileVersion;
    files.set(severity.file, bytes);
  }
  // The base is redistributed under NeverSink's MIT license, which version.json and the header
  // of every generated filter state: a LICENSE that changed stops the update.
  const license = await download(commit, "LICENSE");
  const licenseText = license.toString("utf8");
  if (
    !licenseText.startsWith("MIT License") ||
    !licenseText.includes("Permission is hereby granted, free of charge")
  ) {
    throw new Error(
      "NeverSink's LICENSE is no longer the MIT license: read it before updating the base.",
    );
  }
  files.set("LICENSE", license);

  const description = {
    version,
    commit,
    repository: `https://github.com/${REPOSITORY}`,
    license: "MIT",
    files: Object.fromEntries(
      SEVERITIES.map((severity) => [severity.file, severity.source]),
    ),
  };
  files.set(
    "version.json",
    Buffer.from(`${JSON.stringify(description, null, 2)}\n`),
  );

  await mkdir(BASE_DIRECTORY, { recursive: true });
  let changed = 0;
  for (const [name, bytes] of files) {
    const written = await writeIfChanged(new URL(name, BASE_DIRECTORY), bytes);
    changed += written ? 1 : 0;
    console.log(
      `  ${written ? "updated  " : "unchanged"} src/lib/base/${name}`,
    );
  }
  console.log(
    changed
      ? `Version ${version}: ${changed} file(s) updated.`
      : `Version ${version}: nothing changed.`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
