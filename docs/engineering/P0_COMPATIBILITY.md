# P0 compatibility validation — dev-only fixture (issue #6)

Status: **partial, not a milestone acceptance or production release**. The merge of
PR #5 established the risk-treated design baseline. This spike tests a small local
boundary using only canonical synthetic data. Owner approval for this separate
PR is required; the requirements and risk treatment plan remain pending.

## Compatibility matrix

| Area | Target / test | Evidence and limitation |
|---|---|---|
| Bun | 1.5.0, Linux x64 CI | Existing merged foundation CI used Bun 1.5.0; this revision adds a native probe to the same workflow. Verify the exact PR SHA and logs before approval. |
| MCP | Legacy 2025-11-25 JSON-RPC stdio subset | Three separate subprocesses, initialize/initialized, list/call tools, ping, denied inputs and bounded framing. No SDK, actual host registration, current protocol conformance, network listener or authentication. |
| SQLite | Bun native SQLite, WAL, temporary data | Create and close one synthetic DB; reopen read-only in each plugin subprocess; application ports unchanged. No production workspace, schema migration, recovery, locking or durable approval ledger. |
| Media | FFmpeg + ffprobe | Safe version discovery; optional explicit synthetic H.264 360 x 640 / 30fps test. No CapCut integration, timeline or editing claim. |
| Playwright | Package discovery only | No browser launch, installation, cookie profile, authentication, upload or provider calls. |
| Host-native | ChatGPT / Codex / other AI hosts | Actual local host registration, tool exposure and account eligibility pending. |
| OS architecture | Windows x64/ARM64; macOS Apple Silicon; Linux CI | Linux runner only in this PR; creator OS and primary host confirmation pending. Do not claim cross-platform support. |

## Protocol and host decision

The fixture intentionally pins the legacy [MCP 2025-11-25 lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle),
[stdio transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports), and
[tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) subset to reproduce
the foundation contracts. It rejects unsupported negotiation, extra parameters
and operations. It is **not a general MCP implementation**. Select a supported
official SDK and current/legacy compatibility after host validation and dependency,
license, SBOM and SCA review. The fixture must not become a production fallback
or handle real project data. Research [current MCP specification](https://modelcontextprotocol.io/specification/latest)
and [Codex MCP configuration](https://developers.openai.com/codex/mcp) before actual host setup.
Desktop-only local MCP submission in the ChatGPT plugin directory has an approval
path; separately validate developer registration and account eligibility rather than
assuming a subscription grants them. See [OpenAI Apps SDK documentation](https://developers.openai.com/apps-sdk/).
No new standalone UI, remote service, provider subscription or browser login.

## Repeatable verification

From the repository root with Bun 1.5.0:
```sh
bun install --frozen-lockfile --ignore-scripts
bun run verify
bun run p0:probe
# Optional, with FFmpeg/ffprobe already installed and trusted on PATH:
bun run p0:probe --media
```

`bun run verify` includes the core subprocess probe. No additional dependency
downloads beyond the frozen existing install; no new package or SDK. The optional
media test uses only a short black frame clip in its own temp directory and deletes
it on normal completion. The default probe checks executable version availability
without using media inputs. Only run on your trusted development machine; no
provider accounts are required.

Acceptance for the **limited spike**:
- Same fixed project read via all three process instances; all routes are synthetic and scoped.
- Unknown tool, wrong plugin/route, unsafe project ID, extra fields, malformed
  JSON, wrong protocol, premature calls, invalid fixture launch, excessive frame
  size and message count denied; no raw exception or credential exposed.
- Fixed argv, constrained child environment, no shell or caller-selected executable
  or project path; temporary private directory and normal teardown.
- Exact pinned Bun CI, frozen lock and architecture/quality/contract/security
  checks pass; owner reviews logs + exact diff. If negative cases fail, do not merge.

## Residual risk / next checks

The temp-path validation is a development-only guard, not protection against a
malicious local OS user, filesystem races or untrusted SQLite content. No network
transport or host trust decision is delegated to this fixture. Temporary SQLite WAL
sidecars may be created by SQLite even in read-only access; never use real user data.
Crash cleanup is not guaranteed; only synthetic data is present.

Next: confirm actual creator OS and host, install/test official SDK using reviewed
dependency evidence, verify local registration with an actual host, then test
production transactional state and recovery and G1–G6 approval enforcement.
Playwright browser capability and CapCut handoff require explicit separate real
tests; real login and paid/external routing require owner action/consent. Keep
F01–F05 and requirement traceability open and do not claim ISO certification.

## 2026-12-26 — plugin-first direction (issue #10)

PR #7 was merged; PR #9 is now draft on develop, optional infrastructure only. Owner-reported Windows x64 probe (Bun 1.5.0, SQLite 3.54.1 WAL, 3/3 legacy stdio and self-seeding/EOF cleanup) is retained in PR #9 comment 8091607593; no independently reproduced Windows CI/exact checkout SHA or actual host invocation. Actual ChatGPT MCP unavailable in that conversation; cause unknown. macOS ARM64 untested. P0 primary goal is now independently installed stage-command plugins; see ADR-0004 for separate target host acceptance and command pilot. Neither fixture proves a production host or provider route.

## v4.3.0 P0-A/B reconciliation
Design targets and exact acceptance PA-01–05/PB-01/02 are in SYSTEM_DESIGN.md. Main/develop governance PR #11 merged after explicit owner exact-head approval; packages, installation and actual command execution pending. The legacy smoke remains optional diagnostic; SDK adoption/registration not prerequisite.

## Issue #13 P0-A feature
See P0_A_PLUGIN_PACKAGES.md for candidate local bundle and fixed synthetic runner checks, and separate actual-host test steps. Legacy MCP fixture remains optional; no actual host/provider/CapCut claims.
