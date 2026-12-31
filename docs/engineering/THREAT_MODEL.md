# Threat model / scoped control applicability (P0 Foundation)

Draft; owner to approve. No actual external provider action or private data tested.

Host/model (untrusted inputs) -> plugin read-only tool boundary -> Application
ports -> Domain -> injected fixture Infrastructure. Future external boundary:
private workspace -> explicitly approved transfer -> provider -> untrusted output ->
quarantine/verify -> immutable artifact -> Editor; credentials stay in platform
secure storage or private browser profile, never in tool arguments or model context.

| Threat / risk | Present control and evidence | Residual / future gate |
|---|---|---|
| R-01 credential disclosure | exclusions, tracked-tree heuristic scan, no auth adapter | dedicated OS-private profile and rotation/restore drill (P2) |
| R-02 duplicate paid submit | no submission exposed | durable ledger, cap, reserve/settle, reconcile unknown (P1/P2) |
| R-03/R-15 injection/confused deputy | exact own object keys, no getter evaluation, explicit read-only tool dispatch and per-plugin allowlist | authenticated host identity, scoped approval/egress, MCP negotiation and tests |
| R-04/R-06 provider/platform changes | static fixtures only; explicit deny unsupported | capability matrix with version/OS/arch and authorized live pilot |
| R-05/R-09 corruption | atomic fixture insert, frozen profiles | SQLite/crash/reopen, hash/backup/restore |
| R-07/R-13 supply chain | dependency boundary guard, workspace-only SBOM, pinned CI actions | native lock, SCA/history scan, complete licenses, verified provenance |
| R-11 unchecked merge | PR/quality gate workflow proposal | verify branch rules & native checks, owner review |
| R-14 data/voice rights | no upload or voice operations | owner record of asset origin, allowed use, retention and voice approval before transfer |
| R-16 vulnerability reporting | SECURITY.md and response policy | owner enable/report channel, tabletop exercise and evidence |

Use trust boundaries and least privilege; content cannot select an arbitrary tool,
shell command, URL, path or spend. Data outside this diagram is untrusted and may
not be repurposed as instructions. Never log raw payload or provider response.
For all risks actual residual is TBD; no treatment closure from absence of a feature
unless that feature is explicitly outside the signed-off release scope.

## Planned G1–G6 / storyboard boundary (issue #4)
Host presentation and QC/provider output are untrusted projections, never approval authority. A creator's explicit scoped decision changes persisted gate state; the application validates actor, inputs/revisions, eligible transition, and separate external/paid consent. Reject stale/replayed approvals and model-supplied changes to scope. Master IDs and hashes must resolve to project files; untrusted storyboard/scene labels cannot select paths or arbitrary operations. R-17/18/19/20 require seed drift, renderer containment, replay, consent, fallbacks and selective retry tests. Actual residual risks remain TBD.

v4.2.1 refinement: F-01/F-02/F-03 specify trusted decision boundary, separate scoped permission, bounded integer minor-unit reserve, replay, stale dependency and UNKNOWN_SUBMISSION reconciliation. Design scenarios in scripts/check-risk-controls.mjs are synthetic only; actual identity propagation, transactional outbox/ledger and provider behavior must be tested before exposure.


## Issue #6 — development-only compatibility boundary
The synthetic stdio fixture exposes exactly two read-only application tools and
only fixed canonical records; unlisted capabilities and malformed/bounded input
fail closed. Its SQLite file is created in a dedicated private temp directory and
reopened with read-only access in separate processes. No model can set the launch
path, subprocess command, environment, browser profile, network target or paid
route. Fixed synthetic data only; no cookie/API token, external upload or real
workspace. It is not an authorized production server. Local malicious filesystem
races, process crashes, OS isolation, real host authorization and safe durable data
remain unverified. See P0_COMPATIBILITY.md; F01–F05 remain open.

## Issue #10 — plugin command surface (planned)

A host-specific skill/command accepts untrusted text and resolves only a registered stage with validated project/EP/revision inputs. Skill content, model output or invocation does not grant authorization. Shared application validates permissions, prerequisites, gate state, capability, scoped external/paid consent and safe workspace paths; unsupported host/route fails closed or explicit approved manual fallback. Do not execute a model-selected executable, arbitrary shell or path. Package manifests/skill contents are versioned and verified, not a privileged trust boundary. Actual trusted host identity, package provenance, permission and cross-host tests are pending. No production control or risk acceptance from this plan. Keep R-03/04/05/06/07/11/12/13/15/18/20 open.

## v4.3.0 package boundary clarification
Canonical skill and host mapping data are untrusted as authority; trusted runtime must validate registry version, bundle, stage ID and exact fixture request. Package build rejects path escapes, symlinks, unexpected files, auth configuration, hooks and real data; no arbitrary script or egress. PA-02/04 test denied package/request; PB-01 tests missing capability on an actual host. No trusted actor/approval or production data boundary claimed until P1 controls implemented.

## Issue #13 P0-A fixture boundary
Bundled runner takes one literal stage argument; package name comes from reviewed verified local package metadata, all project IDs fixed, application rejects wrong owner/unimplemented stage. Trusted source is required; hashed package receipt prevents undetected accidental content change but is not a signature or hostile-code sandbox. CLI records synthetic evidence with hostActivationVerified=false; no host identity, account/provider, database or egress. Tests reject invalid explicit input and changed/archive/extra/symlink payload; actual PB-01/02 and mandatory P1 authorization controls still open.
