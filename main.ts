import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const parsed = JSON.parse(readFileSync(source, "utf8")) as { posts?: unknown };

if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must contain a posts array");
}

// The house scores the posts named in the repository, not this copy.
// Keep the program deliberately boring: validate the shape once, then
// copy the file byte for byte so both sandbox runs produce identical
// output. An empty list is a local scaffold, not a submittable entry.
const seen = new Set<string>();
for (const item of parsed.posts) {
  if (typeof item !== "string") {
    throw new Error("every post must be a URL string");
  }
  const match = item.match(/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/(\d+)$/);
  if (!match) {
    throw new Error(`not a canonical X post URL: ${item}`);
  }
  if (seen.has(match[1])) {
    throw new Error(`duplicate post id: ${match[1]}`);
  }
  seen.add(match[1]);
}
if (parsed.posts.length > 4) {
  throw new Error("at most four posts may be named");
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
