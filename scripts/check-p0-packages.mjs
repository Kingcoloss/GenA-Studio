/** PA-01–05 executable acceptance checks. Node is supplementary; native Bun runs children. */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdtempSync, realpathSync, rmSync, readFileSync, writeFileSync, cpSync, mkdirSync, symlinkSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { validateRegistry, dispatchStage, PLUGINS, STAGE_IDS, FIXTURE_PROJECT } from "../packages/application/src/stage-contract.ts";
import { fixtureReadPort } from "../packages/infrastructure/src/p0-stage-fixture.ts";
import { buildPackages, verifyPackages, zipFiles } from "./p0-packages.mjs";
import { readContained, safeRelative, sha256, jsonBytes } from "./plugin-runtime/integrity.mjs";
const ROOT=path.resolve(fileURLToPath(new URL("../",import.meta.url)));
const read=(p)=>readFileSync(path.join(ROOT,p),"utf8");
const raw=JSON.parse(read("contracts/v1/stages.json")),r=validateRegistry(raw);
const temp=realpathSync(mkdtempSync(path.join(tmpdir(),"gena-p0-a-test-")));
const a=path.join(temp,"a"),b=path.join(temp,"b"),sourceSha="a".repeat(40);
let count=0,native=0;
const check=(name,fn)=>{fn();count++;console.log("PASS:",name);};
const request=(pluginId,stageId,extra={})=>({contractVersion:1,stageId,pluginId,projectId:FIXTURE_PROJECT,mode:"fixture",...extra});
const err=(input,plugin,code)=>{
  const result=dispatchStage(input,plugin,r,fixtureReadPort);
  assert.equal(result.status,"ERROR");assert.equal(result.error.code,code);
  assert.equal(result.error.retryable,false);
};
const mutate=(f)=>{const c=structuredClone(raw);f(c);assert.throws(()=>validateRegistry(c));};
try{
  check("PA-01: exact 13 IDs map to approved SRS, 17 bundle skills and unique aliases",()=>{
    const rows=[...read("docs/engineering/SRS.md").matchAll(/^\| ((?:project|writer|assets|editor)\.[a-z]+) \| (gena-[a-z]+) \|/gm)].map(m=>[m[1],m[2]]);
    assert.deepEqual(r.stages.map(s=>[s.id,s.canonicalSkill]),rows);
    assert.deepEqual(r.stages.map(s=>s.id),STAGE_IDS);
    assert.equal(r.stages.reduce((n,s)=>n+s.owners.length,0),17);
    assert.equal(r.stages.filter(s=>s.fixtureEnabled).length,3);
  });
  check("PA-01: reject duplicate/missing registry entries and wrong version",()=>{
    mutate(c=>c.stages.push(c.stages[0]));mutate(c=>c.stages.pop());mutate(c=>c.registryVersion=2);
    mutate(c=>c.stages[1]=structuredClone(c.stages[0]));
  });
  check("PA-01: reject alias collision, unsafe alias, owner or fixture exposure changes",()=>{
    mutate(c=>c.stages[1].aliases["gena-writer"].openai="gena-init");
    mutate(c=>c.stages[0].aliases["gena-writer"].skill="../run");
    mutate(c=>c.stages[0].owners.push("gena-assets"));mutate(c=>c.stages[2].fixtureEnabled=true);
  });
  check("PA-01: reject invalid prerequisite/cyclic dependency and extra keys",()=>{
    mutate(c=>c.stages[2].prerequisites=["writer.bible"]);
    mutate(c=>c.stages[2].prerequisites=["fake.stage"]);mutate(c=>c.stages[2].extra=1);
  });
  check("PA-03: status and resume semantic results equivalent across three bundles",()=>{
    for(const stage of ["project.status","project.resume"]){
      const results=PLUGINS.map(p=>dispatchStage(request(p,stage),p,r,fixtureReadPort));
      assert.deepEqual(results[0],results[1]);assert.deepEqual(results[0],results[2]);
      for(const x of results){assert.equal(x.status,"FIXTURE_OK");assert.equal(x.result.persisted,false);
        assert.equal(x.result.executedNextStage,false);assert.equal(x.result.productionActions,0);}
    }
  });
  check("PA-03: Writer preview is in-memory only; denied in Assets/Editor",()=>{
    const x=dispatchStage(request("gena-writer","project.init"),"gena-writer",r,fixtureReadPort);
    assert.equal(x.status,"FIXTURE_OK");assert.equal(x.result.previewOnly,true);assert.equal(x.result.persisted,false);
    for(const p of ["gena-assets","gena-editor"])err(request(p,"project.init"),p,"WRONG_PLUGIN");
  });
  check("PA-04: every future stage blocked before read-port access",()=>{
    for(const s of r.stages.filter(s=>!s.fixtureEnabled))for(const p of s.owners){
      const x=dispatchStage(request(p,s.id),p,r,{readProfile(){throw Error("must not be called");}});
      assert.equal(x.error.code,"STAGE_NOT_IMPLEMENTED");
    }
  });
  check("PA-04: unknown, wrong owner, spoofed bundle, real project and nonfixture denied",()=>{
    err(request("gena-writer","fake.stage"),"gena-writer","UNKNOWN_STAGE");
    err(request("gena-writer","assets.video"),"gena-writer","WRONG_PLUGIN");
    err(request("gena-writer","project.status"),"gena-assets","WRONG_PLUGIN");
    err(request("gena-writer","project.status",{projectId:"real-story"}),"gena-writer","UNSUPPORTED_CAPABILITY");
    err(request("gena-writer","project.status",{mode:"production"}),"gena-writer","UNSUPPORTED_CAPABILITY");
  });
  check("PA-04: reject malformed type/version, fields, prototype and accessor without evaluation",()=>{
    for(const x of [null,[],{},request("gena-writer","project.status",{contractVersion:2}),request("gena-writer","project.status",{extra:1}),request("other","project.status")])
      err(x,"gena-writer","INVALID_SCHEMA");
    const getter=request("gena-writer","project.status");
    Object.defineProperty(getter,"stageId",{enumerable:true,get(){throw Error("getter evaluated");}});
    err(getter,"gena-writer","INVALID_SCHEMA");err(Object.assign(Object.create({inherited:true}),request("gena-writer","project.status")),"gena-writer","INVALID_SCHEMA");
  });
  check("PA-04: path, executable, arbitrary shell and URL shaped inputs denied",()=>{
    for(const s of ["../runtime/run.mjs","C:\\Windows\\cmd.exe","project.status;whoami","https://invalid.example","$(whoami)"])
      err(request("gena-writer",s),"gena-writer","UNKNOWN_STAGE");
    for(const p of ["../../real","C:\\private","file:///private"])
      err(request("gena-writer","project.status",{projectId:p}),"gena-writer","UNSUPPORTED_CAPABILITY");
  });
  check("PA-02/05: 9 independent package builds, exact validation and byte-identical second build",()=>{
    const x=buildPackages({outRoot:a,sourceSha}),y=buildPackages({outRoot:b,sourceSha});
    assert.equal(x.packages.length,9);assert.deepEqual(x,y);
    assert.deepEqual(verifyPackages(a),x);assert.deepEqual(verifyPackages(b),y);
    for(const p of x.packages)assert(readContained(a,p.archive,4*1024*1024).equals(readContained(b,p.archive,4*1024*1024)));
    assert.throws(()=>buildPackages({outRoot:a,sourceSha})); // never overwrite
  });
  check("PA-02: malformed manifest, unexpected file, path escape and tampered payload denied",()=>{
    const x=verifyPackages(a).packages[0],dir=path.join(a,x.directory),manifest=path.join(dir,"plugin.json");
    const original=readFileSync(manifest);
    writeFileSync(manifest,JSON.stringify({name:"gena-writer",hooks:{}}));
    assert.throws(()=>verifyPackages(a));writeFileSync(manifest,original);
    const unexpected=path.join(dir,"extra.json");writeFileSync(unexpected,"{}");
    assert.throws(()=>verifyPackages(a));rmSync(unexpected);
    for(const p of ["../outside","C:/x","/etc/passwd","a\\b","a/../../x","NUL.txt"])assert.equal(safeRelative(p),false);
    assert.throws(()=>zipFiles(new Map([["../bad",Buffer.from("x")]])));
    const archive=path.join(a,x.archive),zip=readFileSync(archive);writeFileSync(archive,Buffer.concat([zip,Buffer.from("x")]));
    assert.throws(()=>verifyPackages(a));writeFileSync(archive,zip);assert.equal(verifyPackages(a).packages.length,9);
  });
  check("PA-02: symlink rejected (CI Linux); source manifest/extra component denied",()=>{
    const x=verifyPackages(a).packages[0],dir=path.join(a,x.directory);
    const link=path.join(dir,"link.json");
    try{symlinkSync(path.join(dir,"plugin.json"),link);assert.throws(()=>verifyPackages(a));rmSync(link);}
    catch(e){if(process.platform!=="win32"||(e.code!=="EPERM"&&e.code!=="EACCES"))throw e;
      console.log("LIMITATION: Windows symlink fixture not permitted; Linux CI required.");}
    const source=path.join(temp,"source");mkdirSync(source);
    for(const name of ["plugins","contracts","scripts","packages"])cpSync(path.join(ROOT,name),path.join(source,name),{recursive:true});
    const m=path.join(source,"plugins/writer/distribution/openai.json"),old=readFileSync(m);
    writeFileSync(m,JSON.stringify({...JSON.parse(old),mcpServers:{}}));
    assert.throws(()=>buildPackages({sourceRoot:source,outRoot:path.join(temp,"bad"),sourceSha}));
    writeFileSync(m,old);
    writeFileSync(path.join(source,"plugins/writer/skills/gena-init/extra.md"),"unreviewed");
    assert.throws(()=>buildPackages({sourceRoot:source,outRoot:path.join(temp,"bad"),sourceSha}));
  });
  // Real child execution of fixed bundled code. No host is installed by this check.
  if(process.versions.bun==="1.5.0"){
    const x=verifyPackages(a);
    function run(p,args,expectedCode){
      const q=spawnSync(process.execPath,[path.join(a,p.directory,"runtime/run.mjs"),...args],
        {cwd:temp,encoding:"utf8",timeout:10000,windowsHide:true,env:{PATH:process.env.PATH??""}});
      assert.equal(q.status,expectedCode);assert.equal(q.stderr,"");assert(!q.error);
      const result=JSON.parse(q.stdout);
      native++;
      if(expectedCode===0){
        const {evidenceHash,...body}=result;
        assert.equal(result.status,"FIXTURE_OK");assert.equal(evidenceHash,sha256(jsonBytes(body)));
        assert.equal(result.evidence.payloadSha256,p.payloadSha256);
        assert.equal(result.evidence.sourceSha,sourceSha);assert.equal(result.evidence.hostActivationVerified,false);
        assert.equal(result.evidence.acceptedRequest.pluginId,p.packageName);
        assert.equal(result.result.persisted,false);assert.equal(result.result.productionActions,0);
      }else assert.equal(result.status,"ERROR");
      return result;
    }
    check("PA-03/04: real Bun runner, status/resume for all 9, Writer-only init, denied unimplemented/unsafe args",()=>{
      const before=readdirSync(temp).sort();
      for(const p of x.packages){
        run(p,["project.status"],0);run(p,["project.resume"],0);
        const writer=p.packageName==="gena-writer";
        const init=run(p,["project.init"],writer?0:2);
        if(!writer)assert.equal(init.error.code,"WRONG_PLUGIN");
        const stage=r.stages.find(s=>s.owners.includes(p.packageName)&&!s.fixtureEnabled);
        assert.equal(run(p,[stage.id],2).error.code,"STAGE_NOT_IMPLEMENTED");
        assert.equal(run(p,["../file"],2).error.code,"UNKNOWN_STAGE");
        assert.equal(run(p,["project.status","extra"],2).error.code,"INVALID_SCHEMA");
      }
      assert.deepEqual(readdirSync(temp).sort(),before);
      // A modification of bundle content after build is observable and fails closed.
      const p=x.packages[0],m=path.join(a,p.directory,"plugin.json"),bytes=readFileSync(m);
      writeFileSync(m,Buffer.concat([bytes,Buffer.from(" ")]));
      assert.equal(run(p,["project.status"],2).error.code,"ARTIFACT_MISSING");writeFileSync(m,bytes);
    });
  }else console.log("LIMITATION: supplemental Node checks only; native Bun child execution pending.");
  console.log("P0-A candidate checks:",count,"passed;",native,"actual Bun child invocations; PB-01/02 host activation unverified.");
}finally{rmSync(temp,{recursive:true,force:true});}
