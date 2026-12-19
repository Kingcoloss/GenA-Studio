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
