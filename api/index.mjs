import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, normalize, resolve } from "node:path";
import process from "node:process";
import { Readable } from "node:stream";

const root = process.cwd();
const assetRoots = [resolve(root, "dist/client"), resolve(root, "public")];

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

const handlerPromise = import("../dist/server/index.js").then(
  (module) => module.default,
);

function safeAssetPath(pathname) {
  const decoded = decodeURIComponent(pathname);
  const normalized = normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  return normalized.replace(/^[/\\]+/, "");
}

async function fetchAsset(request) {
  const url = new URL(request.url);
  const assetPath = safeAssetPath(url.pathname);

  for (const assetRoot of assetRoots) {
    const filePath = resolve(assetRoot, assetPath);
    if (!filePath.startsWith(assetRoot)) continue;

    try {
      const fileStat = await stat(filePath);
      if (!fileStat.isFile()) continue;

      const headers = new Headers({
        "Content-Length": String(fileStat.size),
        "Content-Type":
          contentTypes[extname(filePath).toLowerCase()] ||
          "application/octet-stream",
      });

      return new Response(Readable.toWeb(createReadStream(filePath)), {
        headers,
      });
    } catch {
      // Try the next asset root.
    }
  }

  return new Response("Not found", { status: 404 });
}

async function readRequestBody(req) {
  if (req.method === "GET" || req.method === "HEAD") return undefined;

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

function createFetchRequest(req, body) {
  const protocol = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host;

  return new Request(`${protocol}://${host}${req.url}`, {
    body,
    duplex: body ? "half" : undefined,
    headers: req.headers,
    method: req.method,
  });
}

function writeHeaders(res, headers) {
  headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") {
      res.setHeader(key, value.split(/,(?=\s*[^;=]+=[^;]+)/));
      return;
    }
    res.setHeader(key, value);
  });
}

function isStaticAssetRequest(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    Object.prototype.hasOwnProperty.call(
      contentTypes,
      extname(pathname).toLowerCase(),
    )
  );
}

function sendFetchResponse(req, res, response) {
  res.statusCode = response.status;
  writeHeaders(res, response.headers);

  if (!response.body || req.method === "HEAD") {
    res.end();
    return;
  }

  Readable.fromWeb(response.body).pipe(res);
}

export default async function vercelHandler(req, res) {
  const handler = await handlerPromise;
  const body = await readRequestBody(req);
  const request = createFetchRequest(req, body);
  const url = new URL(request.url);

  if (isStaticAssetRequest(url.pathname)) {
    const assetResponse = await fetchAsset(request);
    sendFetchResponse(req, res, assetResponse);
    return;
  }

  const response = await handler.fetch(
    request,
    { ASSETS: { fetch: fetchAsset } },
    { passThroughOnException() {}, waitUntil() {} },
  );

  sendFetchResponse(req, res, response);
}
