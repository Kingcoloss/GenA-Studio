/** Scoped tree scan, not a general secret scanner or vulnerability database. */
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const deny = /(^|\/)(\.env(?:\.[^/]+)?|(?:cookie|cookies|storage[-_]?state|auth[-_]?state)\.json|\.auth|browser-profiles|playwright-profiles|profiles|credentials|secrets|workspace|workspaces|project-data|generated|downloads|staging|exports|logs|render-cache)(\/|$)|\.(?:pem|key|pfx|p12|kdbx|sqlite(?:-.*)?|db(?:-.*)?|mp4|mov|wav|mp3|zip|log)$/i;
const patterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{40,}\b/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  /\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b/,
];
const errors = [];
const skip = new Set([".git", "node_modules", "dist", "build", "coverage", ".bun"]);
function walk(dir) {
  return readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(e => {
    const rel = path.posix.join(dir, e.name);
    if (skip.has(e.name)) return [];
    return e.isDirectory() ? walk(rel) : [rel];
  });
}
const tracked = process.argv.includes("--tracked");
const entries = tracked ? execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean) : walk("");
for (const rel of [...new Set(entries)]) {
  if (deny.test(rel)) { errors.push("Restricted path: " + rel); continue; }
  const file = path.join(root, rel);
  const st = lstatSync(file);
  if (!st.isFile() || st.isSymbolicLink() || st.size > 2_000_000) { errors.push("Unreviewed file type/size: " + rel); continue; }
  const bytes = readFileSync(file);
  if (bytes.includes(0)) { errors.push("Unreviewed binary: " + rel); continue; }
  if (patterns.some(p => p.test(bytes.toString("utf8")))) errors.push("Potential secret: " + rel);
}
if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
else console.log("OK: " + entries.length + " files passed scoped " + (tracked ? "tracked tree" : "local tree") + " path/secret heuristic scan (no history/SCA claim).");
