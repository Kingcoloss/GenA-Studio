/** Design baseline guard; not runtime authorization, provider driver, or risk acceptance. */
import { readFileSync } from "node:fs";
import path from "node:path";
const expected = new Set(Array.from({length:20}, (_,i) => `R-${String(i+1).padStart(2,"0")}`));
const text = v => typeof v === "string" && !!v.trim();
const severity = n => n>=16?"Critical":n>=10?"High":n>=5?"Medium":"Low";
export function validatePlan(p, ids, register) {
 const errors=[];
 if(p?.schemaVersion!==1||p.baseline!=="4.2.1"||p.scope!=="DESIGN_BASELINE_ONLY"||p.ownerApproval!=="PENDING_EXACT_HEAD"||p.productionRelease!=="BLOCKED") errors.push("Invalid design scope, baseline, owner approval or release state");
 if(!Array.isArray(p?.risks)) return [...errors,"Missing risk array"];
 const seen=new Set();
 for(const r of p.risks){
  if(!r||typeof r!=="object"){errors.push("Invalid risk row");continue;}
  if(!expected.has(r.id)||seen.has(r.id))errors.push("Unknown/duplicate risk "+r.id);
  seen.add(r.id);
  if(!Number.isInteger(r.likelihood)||!Number.isInteger(r.impact)||r.likelihood<1||r.likelihood>5||r.impact<1||r.impact>5||r.score!==r.likelihood*r.impact||r.severity!==severity(r.score))errors.push("Invalid rating "+r.id);
  const actual=register.get(r.id);
  if(!actual||actual[0]!==r.likelihood||actual[1]!==r.impact||actual[2]!==r.score)errors.push("Risk register mismatch "+r.id);
  if(!["Merge","P0/P2","P0/P3","P0/P4","P0/P1","P1","P1/P2","P1/P2/P4","P2","P2/P4","P3/P4","P4"].includes(r.gate)||!text(r.ownerRole)||!text(r.blockedUntilVerified)||!text(r.treatment)||!text(r.evidenceRequired))errors.push("Missing treatment, block, owner or gate "+r.id);
  if(!Array.isArray(r.requirements)||!r.requirements.length||r.requirements.some(id=>!ids.has(id))||new Set(r.requirements).size!==r.requirements.length)errors.push("Invalid requirement mapping "+r.id);
  if(r.runtimeTreatmentStatus!=="PENDING"||r.residual!=="TBD"||r.riskAcceptance!=="NOT_ACCEPTED")errors.push("Unsupported treatment/acceptance claim "+r.id);
 }
 if(seen.size!==20||[...expected].some(id=>!seen.has(id))||register.size!==20) errors.push("Risk register coverage incomplete");
 return errors;
}
// Illustrative fail-closed design model: synthetic inputs only, no I/O or trust source.
// A real implementation must independently authenticate actor/consent, persist transaction and enforce reservation.
export function designDispatchDecision(x) {
 if(!x||x.trustedConfirmation!==true||x.currentDependencies!==true||x.correctProject!==true||x.correctRevision!==true||x.correctScope!==true||x.capabilityVerified!==true||x.activeConsent!==true||x.externalConsent!==true||x.revoked!==false||x.expired!==false||x.precedingGateApproved!==true) return "DENY";
 if(x.previousSubmission!=="NOT_SUBMITTED")return "RECONCILE";
 if(x.operationKind==="VERIFIED_FREE")return x.verifiedZeroCost===true?"ALLOW_TEST_ONLY":"WAITING_FOR_BUDGET";
 if(x.operationKind!=="PAID"||x.enforceableUpperBound!==true||x.currencyMatches!==true||!Number.isSafeInteger(x.maxMinor)||x.maxMinor<=0||!Number.isSafeInteger(x.remainingMinor)||x.remainingMinor<x.maxMinor) return "WAITING_FOR_BUDGET";
 return x.atomicReservation===true?"ALLOW_TEST_ONLY":"WAITING_FOR_BUDGET";
}
function assert(ok,msg){if(!ok)throw new Error(msg);}
export function verifyRiskControls(root, ids) {
 const p=JSON.parse(readFileSync(path.join(root,"docs/engineering/RISK_TREATMENT_PLAN.json"),"utf8"));
 const content=readFileSync(path.join(root,"docs/engineering/RISK_REGISTER.md"),"utf8");
 const register=new Map();
 for(const m of content.matchAll(/^\| (R-\d\d) [^\n]*?\|\s*(\d)x(\d)=(\d+)\s*\|/gm)){
  if(register.has(m[1]))throw new Error("Duplicate registered risk "+m[1]);
  register.set(m[1],[+m[2],+m[3],+m[4]]);
 }
 const errors=validatePlan(p,ids,register);
 if(errors.length)throw new Error(errors.join("\n"));
 const mutations=[
  q=>q.risks.pop(),q=>q.risks.push(q.risks[0]),q=>q.risks[0].score=0,q=>q.risks[0].requirements=["CORE-99"],
  q=>q.risks[0].evidenceRequired="",q=>q.risks[0].runtimeTreatmentStatus="VERIFIED",q=>q.risks[0].residual="LOW",
  q=>q.risks[0].riskAcceptance="ACCEPTED",q=>q.ownerApproval="APPROVED",q=>q.productionRelease="ALLOWED",q=>q.risks[0].blockedUntilVerified=""
 ];
 for(const mutate of mutations){const q=structuredClone(p);mutate(q);assert(validatePlan(q,ids,register).length>0,"Risk mutation was not denied");}
 const base={trustedConfirmation:true,currentDependencies:true,correctProject:true,correctRevision:true,correctScope:true,capabilityVerified:true,activeConsent:true,externalConsent:true,revoked:false,expired:false,precedingGateApproved:true,previousSubmission:"NOT_SUBMITTED",operationKind:"PAID",enforceableUpperBound:true,currencyMatches:true,maxMinor:500,remainingMinor:500,atomicReservation:true};
 const cases=[
  ["valid bounded illustrative paid",{ },"ALLOW_TEST_ONLY"],["untrusted actor",{trustedConfirmation:false},"DENY"],["stale dependencies",{currentDependencies:false},"DENY"],["cross project",{correctProject:false},"DENY"],["wrong revision",{correctRevision:false},"DENY"],["scope mismatch",{correctScope:false},"DENY"],["unsupported capability",{capabilityVerified:false},"DENY"],["no consent",{activeConsent:false},"DENY"],["creative only",{externalConsent:false},"DENY"],["revoked",{revoked:true},"DENY"],["expired",{expired:true},"DENY"],["previous gate not approved",{precedingGateApproved:false},"DENY"],["unknown prior submission",{previousSubmission:"UNKNOWN_SUBMISSION"},"RECONCILE"],["already submitted",{previousSubmission:"SUBMITTED"},"RECONCILE"],["unknown unbounded price",{enforceableUpperBound:false},"WAITING_FOR_BUDGET"],["zero cap",{maxMinor:0},"WAITING_FOR_BUDGET"],["wrong currency",{currencyMatches:false},"WAITING_FOR_BUDGET"],["insufficient budget",{remainingMinor:499},"WAITING_FOR_BUDGET"],["invalid money",{maxMinor:1.5},"WAITING_FOR_BUDGET"],["non atomic reservation",{atomicReservation:false},"WAITING_FOR_BUDGET"],["verified free external",{operationKind:"VERIFIED_FREE",verifiedZeroCost:true},"ALLOW_TEST_ONLY"],["free unknown cost",{operationKind:"VERIFIED_FREE",verifiedZeroCost:false},"WAITING_FOR_BUDGET"],["free no consent",{operationKind:"VERIFIED_FREE",verifiedZeroCost:true,externalConsent:false},"DENY"],["unknown operation",{operationKind:"UNKNOWN"},"WAITING_FOR_BUDGET"]
 ];
 for(const [name,change,want] of cases)assert(designDispatchDecision({...base,...change})===want,"Design scenario failed: "+name);
 console.log(`OK: ${p.risks.length} risk treatments, ${mutations.length} negative plan mutations, ${cases.length} synthetic dispatch design scenarios; no runtime control or residual risk claim.`);
}
