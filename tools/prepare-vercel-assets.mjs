import { cp, rm } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const generatedNextAssets = resolve(root, "dist/client/_next");
const publicNextAssets = resolve(root, "public/_next");

await rm(publicNextAssets, { force: true, recursive: true });
await cp(generatedNextAssets, publicNextAssets, { recursive: true });

console.log("[vercel-assets] copied dist/client/_next to public/_next");
