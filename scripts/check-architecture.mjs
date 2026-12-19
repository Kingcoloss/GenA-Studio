/**
 * Dependency rule guard for this workspace. Checks manifests and static/dynamic
 * literal imports in TS source. Not a general AST linter or secret scanner.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const prefix = "@short-media-studio/";
const rules = {
  "packages/domain": [],
  "packages/application": ["domain"],
  "packages/infrastructure": ["domain", "application"],
  "plugins/writer": ["domain", "application"],
  "plugins/assets": ["domain", "application"],
  "plugins/editor": ["domain", "application"]
};
const violations = [];
function files(dir) {
  return readdirSync(dir).flatMap(entry => {
    const p = path.join(dir, entry);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}
for (const [dir, allowed] of Object.entries(rules)) {
  const packageDir = path.join(root, dir);
  const manifest = JSON.parse(readFileSync(path.join(packageDir, "package.json"), "utf8"));
  const declared = { ...manifest.dependencies, ...manifest.devDependencies, ...manifest.optionalDependencies, ...manifest.peerDependencies };
  const allowedNames = allowed.map(dep => prefix + dep);
  for (const dep of Object.keys(declared)) {
    if (!allowedNames.includes(dep)) violations.push(dir + " forbidden dependency " + dep);
  }
  for (const source of files(path.join(packageDir, "src")).filter(f => f.endsWith(".ts"))) {
    const content = readFileSync(source, "utf8");
    const imports = [...content.matchAll(/(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*)["']([^"']+)["']/g)];
    for (const [, name] of imports) {
      if (name.startsWith(".")) {
        const target = path.resolve(path.dirname(source), name);
        const relative = path.relative(path.join(packageDir, "src"), target);
        if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative))
          violations.push(dir + " cross-package relative import " + name);
      } else if (!allowedNames.includes(name) || !(name in declared)) {
        violations.push(dir + " forbidden or undeclared import " + name);
      }
    }
  }
}
if (violations.length) {
  console.error(violations.join("\n"));
  process.exitCode = 1;
} else {
  console.log("OK: 6 package dependency boundaries obey the inward dependency rule.");
}
