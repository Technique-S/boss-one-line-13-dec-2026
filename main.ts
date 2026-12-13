import { writeFileSync, chmodSync, readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { LINE, MAX_CHARS } from "./boss.ts";

const text = LINE;

if (typeof text !== "string" || text.length === 0) {
  console.error("empty line");
  process.exit(1);
}
if (text.length > MAX_CHARS) {
  console.error(`line too long: ${text.length} > ${MAX_CHARS}`);
  process.exit(1);
}
if (/[\r\n]/.test(text)) {
  console.error("line must be a single line");
  process.exit(1);
}
if (text.trim().length === 0) {
  console.error("line is whitespace only");
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, text, "utf8");
chmodSync(outPath, 0o644);

const readBack = readFileSync(outPath, "utf8");
if (readBack !== text) {
  console.error("read-back mismatch");
  process.exit(1);
}

const digest = createHash("sha256").update(text, "utf8").digest("hex");
console.log(`wrote ${outPath} (${text.length} chars, sha256 ${digest})`);
