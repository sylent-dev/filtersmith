// Serves the built site to the checks that open it in a browser (check-overflow.mjs,
// check-island.mjs), as GitHub Pages serves dist/: a folder serves its index.html.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";

const TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

/**
 * Starts the server on a free port of this computer.
 * @param {string} dist The folder of the built site.
 * @returns {Promise<{ origin: string, close: () => void }>} Its address, and what stops it.
 */
export async function serveSite(dist) {
  const server = createServer((request, response) => {
    let path = join(dist, decodeURIComponent(request.url.split("?")[0]));
    if (existsSync(path) && statSync(path).isDirectory()) {
      path = join(path, "index.html");
    }
    if (!existsSync(path)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      "content-type": TYPES[extname(path)] ?? "application/octet-stream",
    });
    createReadStream(path).pipe(response);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => server.close(),
  };
}
