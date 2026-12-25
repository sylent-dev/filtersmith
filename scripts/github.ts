// What the update commands share to read a repository of GitHub at a commit: its API to resolve
// a version to its commit, raw.githubusercontent.com to download a file, and the writing of a file
// only when its bytes change (scripts/update-neversink.ts, scripts/update-bases.ts).

import { readFile, writeFile } from "node:fs/promises";

const HEADERS = { "User-Agent": "filtersmith-update" };
/** A request that hangs fails after a minute instead of blocking the run. */
const TIMEOUT_MS = 60_000;

/** An answer of GitHub other than 2xx, with its status for the callers that explain it. */
export class HttpError extends Error {
  readonly status: number;
  constructor(url: string, response: Response) {
    super(`${url}: HTTP ${response.status} ${response.statusText}`);
    this.status = response.status;
  }
}

/** Why a request got no answer: `fetch` says « fetch failed » and keeps the reason in its cause. */
function reasonOf(error: unknown): string {
  const { message, cause } = error as Error;
  const { message: detail, code } = (cause ?? {}) as NodeJS.ErrnoException;
  // The cause has no message of its own when several addresses of the host were tried.
  return detail || code || message;
}

/** The answer of an address, read whole: a connection cut on the way fails here too. */
async function request(url: string, accept?: string): Promise<Response> {
  try {
    const response = await fetch(url, {
      headers: accept ? { ...HEADERS, Accept: accept } : HEADERS,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return new Response(await response.arrayBuffer(), response);
  } catch (error) {
    throw new Error(`${url}: no answer (${reasonOf(error)})`, { cause: error });
  }
}

export async function get(url: string, accept?: string): Promise<Response> {
  const response = await request(url, accept);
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

/** The full commit a tag, a branch or a short commit of the repository points to. */
export async function resolveCommit(
  repository: string,
  ref: string,
): Promise<string> {
  const url = `https://api.github.com/repos/${repository}/commits/${encodeURIComponent(ref)}`;
  const response = await get(url, "application/vnd.github.sha").catch(
    (error: unknown) => {
      // GitHub answers 404 or 422 for a name that is no tag, branch or commit.
      if (error instanceof HttpError && [404, 422].includes(error.status)) {
        throw new Error(
          `${ref} is not a tag, a branch or a commit of ${repository}.`,
        );
      }
      throw error;
    },
  );
  const sha = (await response.text()).trim();
  if (!/^[0-9a-f]{40}$/.test(sha)) {
    throw new Error(
      `${ref} doesn't resolve to a commit of ${repository} (got "${sha}").`,
    );
  }
  return sha;
}

/** A file of the repository at a commit; an empty file fails. */
export async function download(
  repository: string,
  commit: string,
  path: string,
): Promise<Buffer> {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  const url = `https://raw.githubusercontent.com/${repository}/${commit}/${encoded}`;
  const bytes = Buffer.from(await (await get(url)).arrayBuffer());
  if (bytes.length === 0) {
    throw new Error(`${path} is empty at ${commit}.`);
  }
  return bytes;
}

/** Writes the file unless it already holds these bytes; says whether it changed. */
export async function writeIfChanged(
  url: URL,
  bytes: Buffer,
): Promise<boolean> {
  const current = await readFile(url).catch(() => undefined);
  if (current?.equals(bytes)) {
    return false;
  }
  await writeFile(url, bytes);
  return true;
}
