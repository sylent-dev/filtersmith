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

import { mkdir, readFile, writeFile } from "node:fs/promises";

const REPOSITORY = "NeverSinkDev/NeverSink-Filter-for-PoE2";
const BASE_DIRECTORY = new URL("../src/lib/base/", import.meta.url);
const HEADERS = { "User-Agent": "filtersmith-update-neversink" };
/** A request that hangs fails after a minute instead of blocking the run. */
const TIMEOUT_MS = 60_000;

/** An answer of GitHub other than 2xx, with its status for the callers that explain it. */
class HttpError extends Error {
  readonly status: number;
  constructor(url: string, response: Response) {
    super(`${url}: HTTP ${response.status} ${response.statusText}`);
    this.status = response.status;
  }
}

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

async function get(url: string, accept?: string): Promise<Response> {
  const response = await fetch(url, {
    headers: accept ? { ...HEADERS, Accept: accept } : HEADERS,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (
    (response.status === 403 || response.status === 429) &&
    response.headers.get("x-ratelimit-remaining") === "0"
  ) {
    const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
    const time = new Date(reset).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    throw new Error(
      `The GitHub API rate limit is reached: try again after ${time}.`,
    );
  }
  if (!response.ok) {
    throw new HttpError(url, response);
  }
  return response;
}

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

/** The full commit a tag, a branch or a short commit points to. */
async function resolveCommit(ref: string): Promise<string> {
  const url = `https://api.github.com/repos/${REPOSITORY}/commits/${encodeURIComponent(ref)}`;
  const response = await get(url, "application/vnd.github.sha").catch(
    (error: unknown) => {
      // GitHub answers 404 or 422 for a name that is no tag, branch or commit.
      if (error instanceof HttpError && [404, 422].includes(error.status)) {
        throw new Error(
          `${ref} is not a tag, a branch or a commit of ${REPOSITORY}.`,
        );
      }
      throw error;
    },
  );
  const sha = (await response.text()).trim();
  if (!/^[0-9a-f]{40}$/.test(sha)) {
    throw new Error(
      `${ref} doesn't resolve to a commit of ${REPOSITORY} (got "${sha}").`,
    );
  }
  return sha;
}

async function download(commit: string, path: string): Promise<Buffer> {
  const url = `https://raw.githubusercontent.com/${REPOSITORY}/${commit}/${encodeURIComponent(path)}`;
  const bytes = Buffer.from(await (await get(url)).arrayBuffer());
  if (bytes.length === 0) {
    throw new Error(`${path} is empty at ${commit}.`);
  }
  return bytes;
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

/** Writes the file unless it already holds these bytes; says whether it changed. */
async function writeIfChanged(name: string, bytes: Buffer): Promise<boolean> {
  const url = new URL(name, BASE_DIRECTORY);
  const current = await readFile(url).catch(() => undefined);
  if (current?.equals(bytes)) {
    return false;
  }
  await writeFile(url, bytes);
  return true;
}

async function main(): Promise<void> {
  const argument = process.argv[2];
  if (!argument || argument.startsWith("-")) {
    console.error("Usage: npm run update:neversink -- <tag | commit | latest>");
    process.exit(2);
  }

  const ref = argument === "latest" ? await latestTag() : argument;
  const commit = await resolveCommit(ref);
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
    const written = await writeIfChanged(name, bytes);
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
