# PR #3 foundation verification plan and merge decision

Owner requested remediation of Risk & Compliance Report v1.0 before implementation.
Scope is engineering foundation of issue #2, not activation of real accounts,
provider jobs, payment, publication, or product/P0 milestone acceptance.

| Evidence | Required check / requirement association |
|---|---|
| F-01 | architecture guard: six boundaries; CORE-01/NFR-04 partial |
| F-02 | baseline guard: 48 unique pending IDs, governance docs; not acceptance |
| F-03 | foundation fixtures: profile, route denial, duplicate insert; CORE-02/04/NFR-01/04 partial |
| F-04 | security fixtures: extra/inherited/accessor fields, scope mutation, unknown tool, out-of-scope route before probe; NFR-02 partial |
| F-05 | contract snapshot matches runtime catalog; CORE-04/NFR-04 partial; actual MCP host registration pending |
| F-06 | tracked tree secret/path heuristic and workspace SBOM; NFR-02 partial; full history/SCA/provenance pending |
| F-07 | real Bun 1.5.0, generated committed lock, frozen install, native check and tests on head |

Merge must remain blocked if F-07 is absent or failing, workflow is not observed
successful, repo enforcement is unverified, or owner has not reviewed scope and risk.
No full SRS requirement acceptance is asserted. Capture immutable commit/run and
actual logs; mark non-native execution separately. Revert remediation commit via
reviewed PR if it regresses functionality; do not force-push.

## Supplemental execution record — 2026-12-19
- Local Node 24.24.0, Linux: copied tests to temporary test files changing only
  the runner import from bun:test to node:test, linked local workspace packages,
  executed node --test: 13 passed, 0 failed. Native Bun and strict typecheck not run.
- Local Node scripts: six package boundaries, 20 baseline files / 48 pending IDs,
  catalog equality and 49 source files passed. Synthetic tracked-tree tests:
  positive scan passes; fake token and prohibited profile path rejected.
- JSON Schema: four embedded schemas checked by Python Draft202012Validator;
  valid route and two invalid routes gave expected results.
- Local workspace SBOM generated, sha256
  6fe6daebdc0271092bac6117b6a134bb6ca0a6c413f98a0ab9079c8ef8aad7fb.
  Not full transitive/native/tool inventory or independent schema certification.
- Bun executable absent; GitHub and npm downloads timed out. Do not treat local
  Node evidence as Bun acceptance. Workflow will attempt native lock generation
  if missing and emit recovery evidence, then fail until lock is committed.

## Native CI recovery record
Run 50446501732 at b476ea369918736d50def852133b742f4fd04194 on ubuntu-24.04:
native Bun 1.5.0 (revision 9749a871a) generated lock and completed frozen install;
architecture, baseline, contract, tracked scan, typecheck (7 files) and tests
(13 pass / 0 fail) passed. The final committed-lock guard failed intentionally.
Artifact 17291859304 SHA-256 6ac71471201540af054414d66c3baf9bbff2eb256d4bc7a9796c5dfb7b72e4c1;
ZIP and both entry checksums verified. Native bun.lock SHA-256
b6fe8688a24a7b2ed00a7db19a90f1276d4361211f1dc0b0f6bf1617b8dc7bde is committed
byte-for-byte from this artifact, not manually created. Updated pinned Actions
to official Node 24 releases after deprecation warnings. Rerun on new head required.
Main ruleset 29966271 active: default branch only, no force pushes/deletion, PR
and resolved conversations, strict Foundation / Bun 1.5.0 required from GitHub
Actions, no bypass. Required independent approvals = 0 (single-owner workflow);
owner review is manual. Add a separate required reviewer when available.
Run: https://github.com/Kingcoloss/GenA-Studio/actions/runs/50446501732
Ruleset: https://github.com/Kingcoloss/GenA-Studio/rules/29966271
