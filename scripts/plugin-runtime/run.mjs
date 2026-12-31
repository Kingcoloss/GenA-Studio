/** Standalone, reviewed synthetic runner copied into every independent bundle. */
import { fileURLToPath } from "node:url";
import path from "node:path";
import { readContained, verifyReceipt, sha256, jsonBytes } from "./integrity.mjs";
import { validateRegistry, dispatchStage, stageError, FIXTURE_PROJECT } from "./stage-contract.ts";
import { fixtureReadPort } from "./p0-stage-fixture.ts";
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let output;
try {
  if(process.versions.bun!=="1.5.0") output=stageError("UNSUPPORTED_HOST");
  else if(process.argv.length!==3 || process.argv[2].length>64)output=stageError("INVALID_SCHEMA");
  else {
    const registry=validateRegistry(JSON.parse(readContained(root,"runtime/stages.json").toString("utf8")));
    const receipt=verifyReceipt(root,registry);
    const request={contractVersion:1,stageId:process.argv[2],pluginId:receipt.packageName,projectId:FIXTURE_PROJECT,mode:"fixture"};
    output=dispatchStage(request,receipt.packageName,registry,fixtureReadPort);
    if(output.status==="FIXTURE_OK"){
      const evidence={kind:"fixture-runtime",registryVersion:1,sourceSha:receipt.sourceSha,payloadSha256:receipt.payloadSha256,
        packageName:receipt.packageName,packagingTarget:receipt.host,acceptedRequest:request,
        runtime:"bun",runtimeVersion:process.versions.bun,platform:process.platform,architecture:process.arch,
        invocation:"runtime/run.mjs",hostActivationVerified:false,expectedExitCode:0};
      const body={...output,evidence};
      output={...body,evidenceHash:sha256(jsonBytes(body))};
    }
  }
}catch{output=stageError("ARTIFACT_MISSING");}
console.log(JSON.stringify(output));
process.exitCode=output.status==="FIXTURE_OK"?0:2;
