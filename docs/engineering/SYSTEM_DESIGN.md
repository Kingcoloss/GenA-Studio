# GenA Studio — system design v4.3.0 (public-safe, proposed)
2026-12-26. Companion [SRS](SRS.md), [ADR-0004](adr/0004-plugin-first-host-agnostic.md),
[TRACEABILITY](TRACEABILITY.md) and [risk gate](PREMERGE_RISK_TREATMENT.md).
Reconciles v4.2.1 with owner-approved Plugin-first direction. This is a
contract/design proposal, not installed packages or implemented controls.

## HLD: layers and composition
```mermaid
flowchart TD
  U[Creator] --> H[Chosen AI host]
  H --> P[Host manifest + stage alias adapter]
  P --> W[Writer skills]
  P --> A[Assets skills]
  P --> E[Editor skills]
  W --> X[Stage dispatch adapter]
  A --> X
  E --> X
  X --> APP[Application use cases and outbound ports]
  APP --> D[Domain policies / IDs / revisions]
  I[Infrastructure adapters] --> APP
  I --> D
  I --> S[(Local workspace and ledger)]
  I --> R[Provider/media adapters]
  R --> K[Verified CapCut handoff]
```
Arrows to Application/Domain mean inward source dependencies. Host can perform
its native tool/model action only with actual capability and eligible plan;
the adapter receives a verified result to ingest, not a simulated LLM call
from local MCP. Outer composition root chooses trusted local port
implementations; no shared core imports host SDK, browser or media libraries
in Domain/Application; no cross-plugin imports. Keep Bun 1.5.0 and existing
six package dependency checks. No daemon, HTTP endpoint, cloud state or custom UI.
A host without trusted workspace access can draft text or explicitly accept
manual safe imports; it cannot create/inspect real workspace state or approve
a paid/external action by pretending to have executed local code.

## Proposed repository/package layout (P0-A; no files created here)
```text
packages/domain/                 # existing pure rules
packages/application/            # use cases, stage contract and outbound ports
packages/infrastructure/         # fixture / later real adapters
plugins/{writer,assets,editor}/ # existing independent inbound facades
  skills/<skill-name>/SKILL.md   # canonical workflows, references and assets
  distribution/                 # reviewed manifest templates and host mappings
contracts/v1/                    # existing read-only tool contracts retained
  stages.json                    # proposed: versioned registry, not a host protocol
scripts/                         # build/validate packages; fixed synthetic runner
tests/                           # contract, package and fixture negatives
dist/                            # generated, ignored, reviewed per-host bundles
```
Build from canonical skills into host package roots (not the workspace package
manifest). No copying actual user assets or local profile paths. Staged artifacts
carry package name / version / source SHA / manifest type / canonical stage
registry version / SHA-256 per allowed distributable file and overall archive
digest. Deterministic build (stable file order, normalized metadata); exclude
unexpected files, absolute or escaping paths, symlinks, credentials, hidden
state, executable hooks and network callbacks. No new runtime dependencies in
P0-A unless separately approved (provenance, license, SBOM and lock review).
Publish only a private/local pilot package after owner approval, not a public
marketplace release. Each host build independently declares installation/
uninstallation, prerequisites, version, safe rollback and validation.

## Host package adapters (targets, not support claims)
Documentation rechecked 2026-12-26. Candidate schema/version must be rechecked
against installed host before implementation; no guarantee of entitlement.

| Target surface | Candidate package mapping | Pilot evidence |
|---|---|---|
| ChatGPT Desktop / eligible Codex | Prefer portable root plugin.json with Agent Plugins schema, optional OpenAI overlay; skills/ at root; local repo or personal marketplace using documented .agents/plugins/marketplace.json (legacy .codex-plugin manifest only as compatibility candidate). MCP config absent for skills-only pilot. | Actual app/product, version, installation scope, listing, enabled skills, named invocation or ordinary-language activation and runtime event; ChatGPT and Codex recorded separately, do not infer one from the other. |
| Claude Code | Host-specific .claude-plugin/plugin.json and skills/; approved local install/marketplace. Namespaced /<plugin>:<skill> is documented. | Actual Claude Code session, installation and activation, equivalent fixture result and denied operation. Claude chat/Cowork separate. |
| Gemini CLI | gemini-extension.json root; skills/ and optional commands/*.toml mapping. Custom command path controls alias (e.g. commands/gena-writer/status.toml -> /gena-writer:status); no MCP server settings in pilot. | Actual installed extension, skill/custom-command activation, trusted runner and result. |
| Other hosts | Separate adapter after verifying extension/skill format and execution capabilities. | Unsupported / unverified until observed. |

Agent Skills canonical format uses SKILL.md metadata and instructions plus
optional references/assets. Keep independent package identities
gena-writer, gena-assets, gena-editor. The stage registry is the sole mapping
authority. For hosts with global command namespaces use deterministic
bundle-qualified aliases for shared status/resume (e.g. gena-writer-status),
while preserving the stable IDs project.status/project.resume. If a host offers
plugin-scoped skills use its native namespacing; prevent alias collisions and
reject unknown versions. User-facing exact activation syntax is recorded per
verified host, never assumed universal slash syntax.

Official design sources (not live acceptance):
- https://agentskills.io/home
- https://developers.openai.com/plugins/build/plugins
- https://developers.openai.com/plugins/build/skills
- https://code.claude.com/docs/en/plugins/install
- https://geminicli.com/docs/extensions/reference/

## Stage registry and request/result contract (LLD proposal)
Registry: exactly 13 stable stage IDs matching SRS table, owner bundle(s),
canonical skill name, allowed host alias, minimum milestone, operation kind
(read/preview/draft/prepare/execute), prerequisites, schema version,
fixtureEnabled boolean. A runtime maps fixed ID through an allowlist, not
through eval, arbitrary shell/argv, provider-supplied tool choice or free-form
file paths. Shared stages resolve to the same semantic handler, not one plugin
calling another. Enabled P0-A: project.status and project.resume in all 3, project.init preview
in Writer only. project.resume returns only a read-only next-step/blocked
fixture; all other stages blocked until later milestones. No real persistence.

Proposed request (illustrative, not schema implemented yet):
```json
{"contractVersion":1,"stageId":"project.status","pluginId":"gena-writer","projectId":"synthetic-story","mode":"fixture"}
```
Only fixed fixture project and allowed fields accepted during P0. Trusted
runtime/host supplies environment and event metadata, not model attribution.
A local trusted execution path can invoke one reviewed Bun runner with fixed
argv and selected registered ID; no shell expansion or credentials, no network
submission, no provisioned MCP. If host cannot execute the runner or provide
trusted evidence, status is UNSUPPORTED_HOST; text-only preview must be clearly
marked text-only and is not P0-B success. P0 init returns a validated in-memory
profile preview; no create/write of the user's real files. Status reads fixture
data; resume reports blockers without taking the next action. Production schema
later adds validated selectors, expected input revision, work/receipt references
and independent trusted approval. Unknown extra fields are rejected.

Result envelope, illustrative only:
```json
{"contractVersion":1,"stageId":"project.status","projectId":"synthetic-story","status":"FIXTURE_OK","fixture":true,"result":{"profileState":"DRAFT","nextStage":"writer.plot"},"evidence":{"kind":"fixture-runtime","registryVersion":1},"nextAction":"STAGE_NOT_IMPLEMENTED"}
```
Actual runtime evidence includes source/build digest, accepted request,
actual invocation/exit or host tool event, safe output and evidence hash.
Model cannot construct or claim a runtime receipt. Errors are typed and
redacted: INVALID_SCHEMA, UNKNOWN_STAGE, STAGE_NOT_IMPLEMENTED,
WRONG_PLUGIN, UNSUPPORTED_HOST, UNSUPPORTED_CAPABILITY, ARTIFACT_MISSING,
STALE_REVISION, APPROVAL_REQUIRED, BUDGET_EXCEEDED, UNKNOWN_SUBMISSION.
No fabricated project status. Error result has code, Thai-first safe message,
retryability, optional next eligible action; unknown submission is not retryable.

```mermaid
sequenceDiagram
  actor C as Creator
  participant H as Chosen host skill
  participant A as Inbound adapter
  participant F as Trusted fixture runner
  C->>H: invoke selected status skill
  H->>A: canonical stage + fixed project selector
  A->>A: validate bundle/schema/capability
  alt trusted local runner available
    A->>F: fixed allowlisted argv
    F-->>A: actual synthetic result/event
    A-->>H: validated structured fixture result
    H-->>C: Thai summary, next action
  else unsupported or unverified
    A-->>H: typed error; no claimed execution
    H-->>C: explain limitation
  end
```

## Production boundaries (P1+)
Keep v4.2.1 workspace/project/revision/SQLite WAL/atomic staging/lease/intent
ledger design, not implemented by P0. Approved revisions immutable with
stable project/EP/scene/master IDs and input hashes; external paid operation
consent distinct from creative G1–G6. Application validates trusted actor,
operation, inputs/revisions, scope/currency/expiry and finite budget
reservation before effect; unknown submit retains reservation for reconciliation.
Invalidation follows dependencies only; retain unaffected approved files.
No external host/provider output or skill content can be an approval or
select unrestricted path, origin, executable or tool. Profiles for chosen
Playwright sessions are local/private; owner login, no copied cookies exposed.
Optional MCP/API adapter is scoped to a chosen capability; versioned port,
verified current protocol/SDK and real authorization only if separately
approved. Existing read-only legacy fixture remains diagnostic, not runtime.
No HTTP endpoint, so OpenAPI remains conditional.
Manga board is a projection of independent 9:16 source shots; lock approved
3:4 master revisions, submit on capability, QC and selective reject/resume.
Narration timing actual, stage scene count and raw clip duration separate
from timeline. FFmpeg/ffprobe primary deterministic local render proposal,
image finishing non-destructive, CapCut manual handoff default until official
route and actual editable reopen verified. No guessed proprietary draft,
no publishing. G1–G6 and F-01–F-05 requirements retain full strength.

## P0-A acceptance test plan (planned tests, not measured)
| Test ID | Required observable result | Trace / risk |
|---|---|---|
| PA-01 | portable skill metadata and exactly 13 unique registered stages; all owner/shared mappings complete, no alias collisions; out-of-scope stages denied | CORE-01/04, NFR-04, R-04/15 |
| PA-02 | three independent packages, manifests/paths validated for targeted adapters; deterministic hashes, no credentials, hooks, MCP config, real assets, absolute/escape/symlink paths; malformed package rejected | CORE-01, NFR-02/05, R-01/06/07/13 |
| PA-03 | same synthetic status and read-only resume for three bundles, stage ID and structured result; Writer init preview without write; no real workspace or external effects | CORE-01/02/04, NFR-05, R-05/18 |
| PA-04 | unknown stage, wrong owning plugin, malformed/extra key, traversal/path/executable-shaped input, unsupported capability, non-fixture and attempts to run unimplemented stages denied | CORE-03/04/08/11, NFR-02/08, R-03/15/18/20 |
| PA-05 | artifact contents and hashes identical on repeated builds; dependency graph/lock/CI checks; document install/remove/rollback by host; no acquisition of auth or external spend | NFR-05, R-06/07/11/12/13 |
| PB-01 | actual Windows x64 primary host install/list/enable, invocation and actual fixture runtime event; local permission/capability denied path; uninstall/reinstall, unrelated settings unchanged | CORE-01/04, NFR-05, R-06/15 |
| PB-02 | equivalent second-host contract and actual invocation; or owner-approved explicitly limited scope without portability claim; macOS ARM64 only after tested | CORE-01, NFR-05, R-06 |

Record exact OS/arch, host/product version, installed hash, alias, permission,
invocation, source SHA, actual result/events, denied result, package/remove
evidence, date/tester and known limits. Actual host test does not prove
production persistence/gate authority or provider/media support. Missing
runner cannot be substituted by a model answer. Stage-specific real tests
remain in the existing traceability and risk plan (F-01–F-06).
Preconditions: approved v4.3.0 baseline and separate P0-A issue/branch, design
review and native CI; actual host installation only at P0-B with owner.
