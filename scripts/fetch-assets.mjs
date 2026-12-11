#!/usr/bin/env node
/**
 * Downloads every /wp-content/uploads/... file referenced in src/ from the live
 * WordPress site into public/, keeping the same paths.
 *
 *   npm run fetch-assets            # download missing files only
 *   npm run fetch-assets -- --force # re-download everything
 *
 * Keeping the original paths means old image/PDF links (Google, Facebook posts,
 * brochures shared on WhatsApp) still work after the switch to Astro.
 * Run it once, check the result, and commit public/wp-content to the repo.
 */
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ORIGIN = "https://www.threesinhasolar.lk";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const PUBLIC = join(ROOT, "public");
const FORCE = process.argv.includes("--force");
const CONCURRENCY = 6;
const PATTERN = /\/wp-content\/uploads\/[^"'`)\s<>]+/g;
const SCAN_EXT = new Set([".astro", ".json", ".ts", ".js", ".mjs", ".css", ".md", ".mdx"]);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (SCAN_EXT.has(extname(entry.name))) out.push(full);
  }
  return out;
}

async function exists(path) {
  try {
    return (await stat(path)).size > 0;
  } catch {
    return false;
  }
}

async function download(path) {
  const target = join(PUBLIC, decodeURIComponent(path));
  if (!FORCE && (await exists(target))) return "skipped";
  const res = await fetch(ORIGIN + path, { headers: { "User-Agent": "threesinhasolar-astro-migration" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await res.arrayBuffer()));
  return "downloaded";
}

const files = await walk(SRC);
const paths = new Set();
for (const file of files) {
  for (const match of (await readFile(file, "utf8")).matchAll(PATTERN)) paths.add(match[0]);
}

const list = [...paths].sort();
console.log(`Found ${list.length} asset references in src/\n`);

const counts = { downloaded: 0, skipped: 0, failed: 0 };
const failures = [];
let index = 0;

async function worker() {
  while (index < list.length) {
    const path = list[index++];
    try {
      const result = await download(path);
      counts[result]++;
      if (result === "downloaded") console.log(`  ✓ ${path}`);
    } catch (err) {
      counts.failed++;
      failures.push(`${path}  (${err.message})`);
      console.log(`  ✗ ${path}  (${err.message})`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));

console.log(`\nDone: ${counts.downloaded} downloaded, ${counts.skipped} already present, ${counts.failed} failed.`);
if (failures.length) {
  console.log("\nThese could not be downloaded (check them on the live site):");
  failures.forEach((f) => console.log(`  - ${f}`));
  process.exitCode = 1;
}
