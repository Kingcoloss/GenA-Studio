/** Shared reviewed package integrity helpers; no network, auth, or project I/O. */
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, realpathSync, readdirSync } from "node:fs";
import path from "node:path";
export const sha256 = (data) => createHash("sha256").update(data).digest("hex");
export const jsonBytes = (value) => Buffer.from(JSON.stringify(value, null, 2) + "\n");
export const canonicalFiles = (files) => [...files].sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
const fail = () => { throw new Error("Invalid P0-A package."); };
export const safeRelative = (p) => typeof p==="string" && p.length<=200 &&
  p.split("/").every(s=>/^(?:[a-zA-Z0-9_-][a-zA-Z0-9_.-]*|\.claude-plugin|\.agents)$/.test(s) &&
    s !== "." && s !== ".." && !s.endsWith(".") && !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(s));
export function readContained(root, rel, limit=256*1024) {
  if (!safeRelative(rel)) return fail();
  const absRoot=path.resolve(root);
  const rootStat=lstatSync(absRoot);
  if (!rootStat.isDirectory() || rootStat.isSymbolicLink() || realpathSync(absRoot)!==absRoot) return fail();
  let cur=absRoot;
  const parts=rel.split("/");
  for(let i=0;i<parts.length;i++){
    cur=path.join(cur,parts[i]); const st=lstatSync(cur);
    if(st.isSymbolicLink() || realpathSync(cur)!==cur ||
      (i===parts.length-1?(!st.isFile()||st.nlink!==1||st.size>limit):!st.isDirectory())) return fail();
  }
  return readFileSync(cur);
}
export function listedFiles(root) {
  const abs=path.resolve(root);
  if(!lstatSync(abs).isDirectory()||realpathSync(abs)!==abs)return fail();
  const files=[];
  function walk(rel) {
    for (const name of readdirSync(path.join(root,rel)).sort()) {
      const item=rel ? rel+"/"+name:name;
      if(!safeRelative(item)) return fail();
      const st=lstatSync(path.join(root,item));
      if(st.isSymbolicLink()) return fail();
      if(st.isDirectory()) walk(item);
      else if(st.isFile() && st.nlink===1) files.push(item);
      else return fail();
    }
  }
  walk(""); return files.sort();
}
export function payloadDigest(entries) { return sha256(jsonBytes(canonicalFiles(entries))); }
export const expectedManifestPath = (host) => ({openai:"plugin.json",claude:".claude-plugin/plugin.json",gemini:"gemini-extension.json"})[host];
export const expectedPaths = (registry, pluginId, host) => {
  const manifest=expectedManifestPath(host);
  if(typeof manifest!=="string"||!["openai","claude","gemini"].includes(host))return fail();
  const paths=[manifest,"runtime/run.mjs","runtime/integrity.mjs","runtime/stage-contract.ts",
    "runtime/p0-stage-fixture.ts","runtime/stages.json"];
  for(const stage of registry.stages.filter(s=>s.owners.includes(pluginId))){
    paths.push("skills/"+stage.aliases[pluginId].skill+"/SKILL.md");
    if(host==="gemini")paths.push("commands/"+pluginId+"/"+stage.canonicalSkill.slice(5)+".toml");
  }
  return paths.sort();
};
export function verifyReceipt(root, registry, {strict=false}={}) {
  const receipt=JSON.parse(readContained(root,"package-receipt.json").toString("utf8"));
  if(!receipt||Object.keys(receipt).sort().join(",")!=="files,host,packageName,packageVersion,payloadSha256,receiptVersion,registryVersion,sourceSha"
    || receipt.receiptVersion!==1||receipt.registryVersion!==1||receipt.packageVersion!=="0.1.0"
    ||!["gena-writer","gena-assets","gena-editor"].includes(receipt.packageName)
    ||!["openai","claude","gemini"].includes(receipt.host)||!/^[a-f0-9]{40}$/.test(receipt.sourceSha)
    ||!Array.isArray(receipt.files)||!Array.isArray(registry.stages)) return fail();
  const expected=expectedPaths(registry,receipt.packageName,receipt.host);
  if(receipt.files.length!==expected.length)return fail();
  const seen=new Set();
  for(const file of receipt.files){
    if(!file||Object.keys(file).sort().join(",")!=="path,sha256,size"||
       !safeRelative(file.path)||seen.has(file.path)||!expected.includes(file.path)||
       !Number.isSafeInteger(file.size)||file.size<0||file.size>256*1024||
       !/^[a-f0-9]{64}$/.test(file.sha256))return fail();
    seen.add(file.path);
    const bytes=readContained(root,file.path);
    if(bytes.length!==file.size||sha256(bytes)!==file.sha256)return fail();
  }
  if(payloadDigest(receipt.files)!==receipt.payloadSha256)return fail();
  if(strict&&JSON.stringify(listedFiles(root))!==JSON.stringify([...expected,"package-receipt.json"].sort()))return fail();
  return receipt;
}
