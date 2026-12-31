# Initial risk register
Status: draft assessments; evidence pending. Scoring method: SECURITY_PLAN.md. Residual risk unassessed until treatment verified.

| Risk | L x I | Proposed treatment | Evidence needed | Owner |
|---|---|---|---|---|
| R-01 secrets or browser sessions exposed via public Git/ZIP/log | 4x5=20 | private profile storage, denylist, redaction, secret scanning, access review | path/redaction/secret scan tests | Security |
| R-02 paid duplicate generation due to ambiguous UI or crash | 4x4=16 | submission ledger, reservation, UNKNOWN_SUBMISSION, explicit reconciliation | crash fixture and reconciliation test | Core |
| R-03 unapproved private upload or injection from provider content | 3x5=15 | scoped approval, canonical paths and provider origin allowlist, untrusted data | upload denial and prompt injection fixtures | Security |
| R-04 provider UI, quota or capabilities change | 5x3=15 | probes, typed error, pause/recover, user-approved fallback | real capability pilot, mock UI changes | Assets |
| R-05 wrong scene revision / project corruption | 3x5=15 | immutable revisions, hashes, journal, leases, backups | concurrency/crash/restore tests | Core |
| R-06 incompatible host/OS/architecture or CapCut handoff | 4x3=12 | P0 matrix, test real target versions, manual handoff fallback | compatibility / reopen proof | Editor |
| R-07 insecure dependencies or media parser input | 3x5=15 | pin reviewed deps, scan, validate media, size limits, isolated processing | dependency report and malformed media tests | Developer |
| R-08 portrait render, incomplete assets, narration timing defects | 4x3=12 | exact coverage, frame timeline, ffprobe, human QC | end-to-end synthetic and actual acceptance | QA |
| R-09 local disk loss / incomplete backup | 3x5=15 | disk preflight, consistent backup, periodic restore test | restore and disk failure test | Owner |
| R-10 uncertain cost/latency/quality assumptions | 4x3=12 | sample pilot; cost and accepted asset metrics; explicit budget approval | observed benchmark with limitations | Project lead |

## P0 foundation update (issue #2)
- R-04/R-05/R-06/R-07: dependency inversion and synthetic route/repository tests provide partial evidence only. Actual capability, persistent recovery, cross-platform tests and tool/dependency security checks remain pending. No residual risk acceptance or treatment closure.
- Compiler and CI are not yet enabled; strict config and local runtime checks do not replace static typing and release security checks.

## Bun migration update (ADR-0002)
R-06/R-07 remain open. The target toolchain changed to Bun 1.5.0. Runtime
availability, generated lockfile, strict typecheck and Bun-native tests are
mandatory before acceptance; verify each OS/architecture, host and provider SDK.
No inherited Node/pnpm evidence is a Bun compatibility claim.

## Standards remediation extension (PR #3)
| Risk | Inherent | Treatment | Owner / gate |
|---|---|---|---|
| R-11 unchecked merge | 4x4=16 | pinned CI, mandatory status, PR review, no force/deletion | Repo admin / merge |
| R-12 Bun lock/build unavailable | 5x4=20 | native pinned runtime, actual committed bun.lock, frozen install/check/test | Developer / merge |
| R-13 component licenses/provenance absent | 3x4=12 | workspace SBOM and hashes, external dependency review/verified provenance | Developer / release |
| R-14 content/voice rights unclear | 3x4=12 | record permissions and intended use; owner approval before upload | Owner / P2 |
| R-15 unversioned MCP/confused authority | 4x4=16 | exact schemas, fail-closed local dispatch, host negotiation/authorization | Architect / P0/P1 |
| R-16 vulnerability intake absent | 3x3=9 | SECURITY.md, private channel, response exercise | Security owner / release |

Inherent ratings unchanged; residual TBD until respective evidence and owner sign-off.
See THREAT_MODEL.md and ENGINEERING_STANDARDS.md.

## Creator workflow change (issue #4; provisional)
| Risk | Inherent | Proposed treatment | Evidence / owner |
|---|---|---|---|
| R-17 master drift across scenes/providers | 4x4=16 | master revision binding, capability probe, six-panel pilot, human QC and selective repair | seeded drift and actual QC / Assets |
| R-18 confusing or stale approval causing wrong output or unapproved spend | 3x5=15 | explicit revision-bound decisions; separate consent, invalidate dependencies, plain-language context | negative approval/replay and usability tests / Core |
| R-19 host review UI not accessible or supported | 3x3=9 | ordered text/file fallback, plain-language status and recovery, host-specific testing | usability and compatibility evidence / QA |
| R-20 paid preview or unnecessary regeneration | 4x4=16 | disclose preview cost, scoped permission and reserve budget, selective retry/reconcile | cost and rejection fixtures / Assets |
Residual risk unassessed; no treatment claimed complete.

## Pre-merge remediation v4.2.1
All 20 inherent ratings retained. RISK_TREATMENT_PLAN.json tracks owner role, gate, block, requirement and evidence per risk. PREMERGE_RISK_TREATMENT.md closes design-spec gaps F-01–F-05; runtime treatments remain pending and residual TBD/not accepted. F-06 exact head/required CI and human owner approval is a separate merge blocker; design-only merge does not close residual risk.


### Issue #6 compatibility spike
R-04/05/06/07/13/15 remain open; the synthetic, read-only, bounded stdio
and temporary SQLite probe covers only fixture negative paths. It does not
validate durable recovery, host registration, provider identity, browser profile,
external submission reconciliation, costs or real editing. No residual risk
accepted and no formal compliance claim. See P0_COMPATIBILITY.md.

## Issue #10 — plugin-first replan

R-04/06/07/13: host-specific package/skill compatibility and provenance need per-version actual install/invocation/removal, manifest/lock/dependency validation and denied-capability tests. R-05/18/20: stage command is not authority; actual revision-bound gate, identity/consent and atomic budget/recovery evidence still required. R-11/12: develop -> main promotion requires reviewed exact head, CI on both base branches and owner decision; hosting branch rule enforcement not verified. R-03/15: model/skill content cannot select arbitrary shell/path or approve external data use; negative tests required. No change to 20 recorded risk treatments, scores, residual acceptance or production release status.

## v4.3.0 reconciliation
COMPLIANCE_DELTA.md and SYSTEM_DESIGN.md expand the evidence plan with PA-01–05 and PB-01/02. R-01/03/15 require bundle containment, allowlisted stage invocations and no secrets or fake authority; R-04/06/07/13 require versioned packaging and actual host/rollback evidence; R-11/12 verify exact-head CI and actual branch rules. R-05/18/20 production controls unchanged. No score change or risk closure; P0-A has synthetic-only scope.

## Issue #13 package candidate
PA-01–05 exercise strict stage allowlists, in-memory fixture semantics, manifest/path/receipt restrictions and deterministic builds; actual Bun evidence belongs to feature PR. No provider operation or production workspace. R-01/03/04/05/06/07/11/12/13/15/18/20 remain open; package checks are not a sandbox, signature, trusted host identity or authorization. Current branch rules not verified. No residual-risk acceptance.
