# P0 — Clean Architecture foundation evidence

Date: 2026-12-19 | Issue #2 | Proposed version 0.1.0
Status: **partial P0**, pending PR review and remaining compatibility gates.

## Historical pre-migration environment and execution

The original Clean Architecture commit was verified with Node/pnpm. These results are retained as history, **not Bun acceptance**. See [Bun migration evidence](P0_BUN_MIGRATION.md).

| Item | Observed |
|---|---|
| Runtime | Node 24.24.0 (Linux x64) |
| Workspace | pnpm 11.25.0, all 7 workspace projects |
| Baseline validator | Python 3.12.16 |
| Media binaries | FFmpeg and ffprobe 7.1.6 (version probe only) |
| TypeScript compiler | Not installed; strict tsconfig is prepared, no compiler pass claimed |
| Windows/macOS, ARM64 | Not tested |
| MCP SDK, AI host registration, Playwright, SQLite, CapCut | Not integrated or tested |
| Third-party network/provider spend | None; local fixtures only |

Executed from the source root:
- `pnpm install --offline --ignore-scripts`: success; no third-party runtime dependencies.
- `pnpm install --frozen-lockfile --offline --ignore-scripts`: success with the generated workspace lockfile.
- `pnpm run check`: success; architecture checker 6 packages, baseline 48 IDs, Node fixture tests 9 passed / 0 failed.
- Temporary negative fixture (restored): a forbidden Domain → Infrastructure import made the architecture checker fail; final clean rerun succeeded.

## Requirement traceability (partial)

| ID | Local evidence | Remaining |
|---|---|---|
| CORE-01 | Three separately composed inbound interfaces read one injected in-memory project | Persistent shared workspace, separate host registration and actual cross-plugin use |
| CORE-02 | Runtime profile validation incl. safe ID, configured scenes and portrait ratio | Full SRS profile fields, versioned schema, persisted revisions |
| CORE-04 | Explicit capability/provider/route match; unsupported route denied; no fallback | Actual probes, provider/model identity, registration and operation support |
| NFR-04 | Repository/capability ports and injection; scoped facades; inward dependency guard | Production adapter lifecycle, typed errors at MCP boundary, contract versioning |
| NFR-05 | Historical Linux x64 Node/pnpm proof; Bun migration requires new runtime evidence | Windows/macOS x64/ARM64 and host matrix, compiler, portable workspace |

Requirement matrix intentionally remains Pending; these tests do not satisfy
full product acceptance. Fixture adapters neither call real providers nor
persist a real project. Provisional validation bounds (1–100 episodes, 1–1000
scenes, 1–3600 seconds, slug IDs, portrait) are protective P0 defaults to be
reviewed against the SRS. They are not the final creative policy.

## Quality and security review

Scope inspected: no credentials, real user media/accounts, external upload,
or paid operation. Domain and Application have no infrastructure imports.
Architecture guard is a lightweight static-literal/manifest check; compiler,
AST lint, dependency scanning, protected-branch and hosted CI checks remain
open. R-04/R-05/R-06/R-07 are not closed. No production credential, persistence,
or media handling claims. Future adapters must satisfy the risk and quality
plans before release.

## Next P0 tasks

- Validate the Bun-native lockfile, strict typecheck and test suite; add hosted CI.
- Confirm host manifest/tool schema and MCP SDK/runtime with actual smoke test.
- Choose SQLite and workspace adapters, add durable revision and lease tests.
- Probe separate target OS/architecture and real CapCut capability later.
- Owner review of this changeset; no full P0 pass or ISO conformity asserted.
