#!/usr/bin/env node
/**
 * Validates README assets, SVG XML integrity, and cross-file data consistency.
 * Exits non-zero on any error so CI catches regressions automatically.
 */

import fs from "node:fs";
import path from "node:path";

const errors = [];
const assert = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// 1. Validate profile.json
const profile = JSON.parse(fs.readFileSync(path.resolve("site/data/profile.json"), "utf8"));
assert(profile.education?.length >= 3, "profile.json must include education entries");
assert(profile.certifications?.length >= 10, `expected >= 10 certifications, got ${profile.certifications?.length}`);

// 2. Validate README asset references & zero orphans
const readme = fs.readFileSync(path.resolve("README.md"), "utf8");
const refs = new Set([
  ...[...readme.matchAll(/src="(assets\/[^"]+)"/g)].map((m) => m[1]),
  ...[...readme.matchAll(/srcset="(assets\/[^"]+)"/g)].map((m) => m[1]),
]);
const diskFiles = fs.readdirSync(path.resolve("assets")).map((f) => `assets/${f}`);

for (const r of refs) {
  assert(fs.existsSync(path.resolve(r)), `README references missing asset: ${r}`);
}
for (const f of diskFiles) {
  assert(refs.has(f), `Orphan asset not referenced in README.md: ${f}`);
}

// 3. Validate SVG structure & duplicate attributes
for (const f of diskFiles) {
  if (!f.endsWith(".svg")) continue;
  const raw = fs.readFileSync(path.resolve(f), "utf8").trim();
  assert(raw.startsWith("<svg") && raw.endsWith("</svg>"), `Malformed SVG wrapper: ${f}`);
  const dup = raw.match(/<[^>]+(\s[a-zA-Z_:][-a-zA-Z0-9_:.]*="[^"]*")[^>]*\1/);
  assert(!dup, `Duplicate attribute in ${f}: ${dup?.[1]?.trim()}`);
  const unescapedAmp = raw.match(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/);
  assert(!unescapedAmp, `Unescaped ampersand in ${f}`);
}

// 4. Cross-file sanity checks (resume + portfolio)
const resume = fs.readFileSync(path.resolve("site/resume.html"), "utf8");
const indexHtml = fs.readFileSync(path.resolve("site/index.html"), "utf8");
assert(!/Public Public/.test(resume), "Duplicate 'Public Public' typo found in site/resume.html");
assert(
  resume.includes(profile.links.portfolio.replace(/\/$/, "") + "/resume.html"),
  "site/resume.html canonical URL does not match profile.json portfolio domain"
);
assert(!indexHtml.includes("2024 – 2028"), "Outdated '2024 – 2028' LPU date found in site/index.html");
assert(indexHtml.includes("Swami Sant Dass Public School"), "School name missing from site/index.html");

if (errors.length) {
  console.error("Profile validation FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`Profile validation passed: ${refs.size} README asset refs, ${diskFiles.length} valid SVGs, cross-file checks OK.`);
