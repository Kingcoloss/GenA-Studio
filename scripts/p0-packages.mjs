/** Deterministic local P0-A packaging. Explicit allowlist; no install or publication. */
import { mkdirSync, writeFileSync, lstatSync, existsSync, realpathSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateRegistry, PLUGINS } from "../packages/application/src/stage-contract.ts";
import { sha256, jsonBytes, canonicalFiles, readContained, listedFiles, payloadDigest,
  expectedPaths, expectedManifestPath, verifyReceipt, safeRelative } from "./plugin-runtime/integrity.mjs";
const ROOT=path.resolve(fileURLToPath(new URL("../",import.meta.url)));
export const HOSTS=["openai","claude","gemini"];
const fail=()=>{throw new Error("Invalid P0-A build input or output.");};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const content=(root,rel)=>readContained(root,rel);
const text=(root,rel)=>content(root,rel).toString("utf8");
const registryFrom=root=>validateRegistry(JSON.parse(text(root,"contracts/v1/stages.json")));
const description=plugin=> "GenA Studio "+plugin.slice(5)[0].toUpperCase()+plugin.slice(6)+" — P0-A synthetic pilot; no provider actions.";
function manifest(root,host,plugin) {
  const actual=JSON.parse(text(root,"plugins/"+plugin.slice(5)+"/distribution/"+host+".json"));
  const base={name:plugin,version:"0.1.0",description:description(plugin)};
  const expected=host==="openai"?{$schema:"https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",...base}:base;
  if(!equal(actual,expected))return fail();
  return jsonBytes(expected);
}
function skill(root,stage,plugin){
  const prefix="plugins/"+plugin.slice(5)+"/skills/"+stage.canonicalSkill;
  if(!equal(listedFiles(path.join(root,prefix)),["SKILL.md"]))return fail();
  const raw=text(root,prefix+"/SKILL.md");
  const head="---\nname: "+stage.canonicalSkill+"\ndescription: ";
  if(!raw.startsWith(head)||!/^---\nname: [a-z0-9-]+\ndescription: "[^"\n]+"\n---\n/.test(raw)||
    !raw.includes("Stage: `"+stage.id+"`. Bundle: `"+plugin+"`."))return fail();
  return Buffer.from(raw.replace(head,"---\nname: "+stage.aliases[plugin].skill+"\ndescription: "));
}
function command(stage,plugin){
  // No shell execution or dynamic argument substitutions in Gemini TOML.
  const folder=stage.aliases[plugin].skill;
  const prompt="Activate the installed "+folder+" skill in "+plugin+
    ". Follow its P0-A limits. Do not accept additional arguments or fabricate runtime output.";
  return Buffer.from("description = "+JSON.stringify("GenA "+stage.id+" (P0-A)")+"\nprompt = "+JSON.stringify(prompt)+"\n");
}
function packageFiles(root,registry,host,plugin){
  const files=new Map([
    [expectedManifestPath(host),manifest(root,host,plugin)],
    ["runtime/run.mjs",content(root,"scripts/plugin-runtime/run.mjs")],
    ["runtime/integrity.mjs",content(root,"scripts/plugin-runtime/integrity.mjs")],
    ["runtime/stage-contract.ts",content(root,"packages/application/src/stage-contract.ts")],
    ["runtime/p0-stage-fixture.ts",content(root,"packages/infrastructure/src/p0-stage-fixture.ts")],
    ["runtime/stages.json",content(root,"contracts/v1/stages.json")]
  ]);
  for(const stage of registry.stages.filter(s=>s.owners.includes(plugin))){
    files.set("skills/"+stage.aliases[plugin].skill+"/SKILL.md",skill(root,stage,plugin));
    if(host==="gemini")files.set("commands/"+plugin+"/"+stage.canonicalSkill.slice(5)+".toml",command(stage,plugin));
  }
  if(!equal([...files.keys()].sort(),expectedPaths(registry,plugin,host)))return fail();
  return files;
}
// Small deterministic ZIP (stored entries, UTF-8, fixed DOS date, no extra fields).
// Internal fixed file list only; no archive extraction or arbitrary paths.
function crc32(bytes) {
  let crc=0xffffffff;for(const n of bytes){crc^=n;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  return (crc^0xffffffff)>>>0;
}
export function zipFiles(files){
  const local=[],central=[];let offset=0,centralSize=0;
  for(const [name,bytes] of [...files.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0)){
    if(!safeRelative(name)||!Buffer.isBuffer(bytes)||bytes.length>256*1024)return fail();
    const n=Buffer.from(name),crc=crc32(bytes),l=Buffer.alloc(30),c=Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50,0);l.writeUInt16LE(20,4);l.writeUInt16LE(0x800,6);l.writeUInt16LE(0x21,12);
    l.writeUInt32LE(crc,14);l.writeUInt32LE(bytes.length,18);l.writeUInt32LE(bytes.length,22);l.writeUInt16LE(n.length,26);
    c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt16LE(0x21,14);
    c.writeUInt32LE(crc,16);c.writeUInt32LE(bytes.length,20);c.writeUInt32LE(bytes.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
    local.push(l,n,bytes);central.push(c,n);offset+=l.length+n.length+bytes.length;centralSize+=c.length+n.length;
  }
  const e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(files.size,8);e.writeUInt16LE(files.size,10);e.writeUInt32LE(centralSize,12);e.writeUInt32LE(offset,16);
  return Buffer.concat([...local,...central,e]);
}
function ensureFresh(root) {
  if(existsSync(root))return fail();
  const parent=path.dirname(root);
  if(!lstatSync(parent).isDirectory()||realpathSync(parent)!==parent)return fail();
  mkdirSync(root);
}
function put(root,rel,bytes){
  // Internal derived paths only. Output is a newly created private candidate dir.
  const target=path.join(root,...rel.split("/"));mkdirSync(path.dirname(target),{recursive:true});writeFileSync(target,bytes,{flag:"wx"});
}
export function marketplace(prefix="./"){
  return {name:"gena-p0-a-local",interface:{displayName:"GenA Studio P0-A (Local)"},plugins:PLUGINS.map(name=>({
    name,source:{source:"local",path:prefix+name},policy:{installation:"AVAILABLE",authentication:"ON_INSTALL"},category:"Productivity"
  }))};
}
export function buildPackages({sourceRoot=ROOT,outRoot,sourceSha}){
  if(!/^[a-f0-9]{40}$/.test(sourceSha))return fail();
  const registry=registryFrom(sourceRoot);
  if(!path.isAbsolute(outRoot)||path.resolve(outRoot)!==outRoot)return fail();
  // Reject unexpected component files; source skills/manifest folders must be exact.
  for(const plugin of PLUGINS){
    const base=path.join(sourceRoot,"plugins",plugin.slice(5));
    const expected=registry.stages.filter(s=>s.owners.includes(plugin)).map(s=>s.canonicalSkill+"/SKILL.md").sort();
    if(!equal(listedFiles(path.join(base,"skills")),expected)||
       !equal(listedFiles(path.join(base,"distribution")),["claude.json","gemini.json","openai.json"]))return fail();
  }
  // Read/validate all package sources before writing any artifact.
  const candidates=[];
  for(const host of HOSTS)for(const plugin of PLUGINS){
    const files=packageFiles(sourceRoot,registry,host,plugin);
    const entries=canonicalFiles([...files.entries()].map(([p,b])=>({path:p,size:b.length,sha256:sha256(b)})));
    const receipt={receiptVersion:1,registryVersion:1,packageName:plugin,packageVersion:"0.1.0",host,
      sourceSha,payloadSha256:payloadDigest(entries),files:entries};
    files.set("package-receipt.json",jsonBytes(receipt));
    const zip=zipFiles(files);
    candidates.push({host,plugin,files,receipt,zip});
  }
  ensureFresh(outRoot);
  const packages=[];
  for(const c of candidates){
    const sub=c.host+"/"+c.plugin,bundle=path.join(outRoot,sub);
    for(const [p,b] of c.files)put(outRoot,sub+"/"+p,b);
    verifyReceipt(bundle,registry,{strict:true});
    const archive="archives/"+c.host+"-"+c.plugin+".zip";
    put(outRoot,archive,c.zip);
    packages.push({host:c.host,packageName:c.plugin,packageVersion:"0.1.0",directory:sub,
      payloadSha256:c.receipt.payloadSha256,archive,archiveSha256:sha256(c.zip)});
  }
  const local="openai/.agents/plugins/marketplace.json",repo="openai-repo-marketplace.json";
  put(outRoot,local,jsonBytes(marketplace()));
  put(outRoot,repo,jsonBytes(marketplace("./dist/p0-a/openai/")));
  const index={schemaVersion:1,registryVersion:1,sourceSha,packages,
    marketplaces:[{path:local,sha256:sha256(jsonBytes(marketplace()))},{path:repo,sha256:sha256(jsonBytes(marketplace("./dist/p0-a/openai/")))}]};
  put(outRoot,"index.json",jsonBytes(index));return index;
}
export function verifyPackages(outRoot,sourceRoot=ROOT){
  const registry=registryFrom(sourceRoot);
  const index=JSON.parse(readContained(outRoot,"index.json").toString("utf8"));
  if(index.schemaVersion!==1||index.registryVersion!==1||!/^[a-f0-9]{40}$/.test(index.sourceSha)||
    !Array.isArray(index.packages)||index.packages.length!==9)return fail();
  const seen=new Set();
  for(const p of index.packages){
    if(!HOSTS.includes(p.host)||!PLUGINS.includes(p.packageName)||p.packageVersion!=="0.1.0"||
      p.directory!==p.host+"/"+p.packageName||p.archive!=="archives/"+p.host+"-"+p.packageName+".zip"||seen.has(p.directory))return fail();
    seen.add(p.directory);
    const bundle=path.join(outRoot,p.directory),r=verifyReceipt(bundle,registry,{strict:true});
    if(r.sourceSha!==index.sourceSha||r.packageName!==p.packageName||r.host!==p.host||r.payloadSha256!==p.payloadSha256)return fail();
    const files=packageFiles(sourceRoot,registry,p.host,p.packageName);
    for(const [name,bytes] of files)if(!bytes.equals(readContained(bundle,name)))return fail();
    files.set("package-receipt.json",readContained(bundle,"package-receipt.json"));
    const zip=readContained(outRoot,p.archive,4*1024*1024);
    if(!zip.equals(zipFiles(files))||sha256(zip)!==p.archiveSha256)return fail();
  }
  // Marketplace catalog is generated deployment data, never auto-installed.
  for(const [rel,value] of [["openai/.agents/plugins/marketplace.json",marketplace()],["openai-repo-marketplace.json",marketplace("./dist/p0-a/openai/")]]){
    const bytes=readContained(outRoot,rel);
    if(!bytes.equals(jsonBytes(value))||!index.marketplaces?.some(m=>m.path===rel&&m.sha256===sha256(bytes)))return fail();
  }
  return index;
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    if(process.versions.bun!=="1.5.0"||process.argv.length!==2)throw Error("Use the pinned Bun 1.5.0 runtime.");
    const sourceSha=execFileSync("git",["rev-parse","HEAD"],{cwd:ROOT,encoding:"utf8"}).trim();
    if(execFileSync("git",["status","--porcelain","--untracked-files=normal"],{cwd:ROOT,encoding:"utf8"}).trim())throw Error("Build from a clean reviewed checkout.");
    const dist=path.join(ROOT,"dist");if(!existsSync(dist))mkdirSync(dist);
    if(!lstatSync(dist).isDirectory()||realpathSync(dist)!==dist)fail();
    const outRoot=path.join(dist,"p0-a");
    if(existsSync(outRoot)){
      const existing=verifyPackages(outRoot);if(existing.sourceSha!==sourceSha)throw Error("Existing candidate belongs to a different commit. Move it aside manually.");
    }else buildPackages({outRoot,sourceSha});
    const verified=verifyPackages(outRoot);
    console.log(JSON.stringify(verified,null,2));
  }catch(e){console.error("P0-A package build/verification failed. Use a clean checkout and fresh dist/p0-a; do not overwrite unrelated files.");process.exitCode=1;}
}
