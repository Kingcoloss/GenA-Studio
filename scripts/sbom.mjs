/** CycloneDX 1.7 workspace inventory. Fail on unsupported third-party package graph. */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const dirs = ["", ...["packages", "plugins"].flatMap(d => readdirSync(path.join(root, d)).map(n => d + "/" + n)), "tests"].sort();
const manifests = dirs.map(d => JSON.parse(readFileSync(path.join(root, d, "package.json"), "utf8")));
const byName = new Map(manifests.map(p => [p.name,p]));
if (byName.size !== manifests.length) throw Error("Duplicate workspace packages");
const component = p => ({ type: p.name === "gena-studio" ? "application" : "library", "bom-ref": p.name + "@" + p.version, name:p.name, version:p.version, purl:"pkg:npm/" + p.name.replace("@","%40") + "@" + p.version });
const dependencies = manifests.map(p => {
  const deps = { ...p.dependencies, ...p.devDependencies, ...p.optionalDependencies, ...p.peerDependencies };
  const dependsOn = Object.entries(deps).map(([name, spec]) => {
    if (spec !== "workspace:*" || !byName.has(name)) throw Error("External dependency requires reviewed lock-resolved SBOM: " + name);
    return component(byName.get(name))["bom-ref"];
  });
  if (p.name === "gena-studio") dependsOn.push(...manifests.filter(x => x !== p).map(x => component(x)["bom-ref"]));
  return { ref: component(p)["bom-ref"], dependsOn:[...new Set(dependsOn)].sort() };
});
const bom = { bomFormat:"CycloneDX", specVersion:"1.7", version:1, metadata:{component:component(manifests[0])}, components:manifests.slice(1).map(component), dependencies };
console.log(JSON.stringify(bom,null,2));
