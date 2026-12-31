# Proposed backlog
This is a planning artifact, not evidence of completed work.

## EPIC-P0 — plugin-first / host-agnostic command pilot
- [x] Owner approved issue #10/ADR-0004 governance and exact-head PR #11; merged into develop.
- [x] Owner approved exact-head SRS/System Design v4.3.0 and merged PR #12; separate P0-A issue #13/feature branch.
- [ ] P0-A: implement registry/skills/three packages and deterministic fixture status, init preview, resume diagnostic; validate manifests/version/hash/aliases/deny paths with Linux CI (PA-01–05).
- [ ] P0-B: test ChatGPT Desktop or eligible Codex surface on Windows x64: installation, skill discovery, actual stage invocation, negative/rollback; record exact version and evidence.
- [ ] Verify equivalent invocation on a second host (Claude Code or Gemini CLI candidate), and macOS ARM64 when available; unsupported targets remain unverified.
- [ ] Verify no stage command bypasses gate, revision, capability or consent checks. P0 fixture only; production enforcement remains P1.
- [ ] Confirm supported AI host extension schemas (actual docs + local smoke test); MCP SDK only when an optional routed capability requires it.
- [x] Establish the Clean Architecture skeleton, three host-agnostic inbound adapters and a dependency check; no standalone UI.
- [x] Validate migration to Bun 1.5.0 (ADR-0002): native install, generate/review `bun.lock`, frozen install, strict typecheck and native tests.
- [ ] Validate Bun strict typecheck and reviewed tooling/types as needed; verify host-specific composition roots and registration.
- [ ] Probe FFmpeg/ffprobe, Playwright, Bun and SQLite on available target OS/arch.
  - Issue #6/PR #7: reviewed Linux synthetic legacy stdio/SQLite proof merged. Issue #8/PR #9: unmerged draft; Linux CI and owner-reported Windows x64 probe evidence, actual host unverified. Optional diagnostic only. FFmpeg/Playwright/CapCut actual integration remains later validation.
- [x] Validate a synthetic in-memory project profile shared by three independent inbound adapters; no persistent workspace yet.
- [ ] Implement durable, safe local project workspace and verify portability.
- [ ] Establish unit/contract/integration test runner, secret/dependency scan, branch review/CI checks.
- [ ] Record compatibility matrix, decisions, command outputs, blockers, acceptance approval.

## EPIC-P1 — core and Writer
Implement CORE and WRI requirements with fake adapters and one approved alternate route proof.

## EPIC-P2 — Assets
Implement AST requirements, actual Meta pilot only with owner login/approval, ElevenLabs voice/timing acceptance, optional alternative adapter.

## EPIC-P3 — Editor
Implement EDT requirements; research and verify desktop integration and local media technical path; produce synthetic cut and actual handoff proof.

## EPIC-P4 — Full episode and release
Validate actual complete episode, interruption and recovery, verified assets/ZIP, final render, compatibility and measurements. Record owner acceptance.

## Issue #4 — v4.2 creator workflow additions (pending)
- [ ] P1 CORE-11, WRI-10, NFR-11: explicit gates, scoped consent, locked masters, conversational guided setup and optional advanced mode.
- [ ] P2 AST-10/11/12, NFR-12: ordered storyboard, independent portrait assets, advisory QC, batch decisions and selective repair, progress and accessible text fallback.
- [ ] P3 EDT-11: approved panel-to-clip mapping, narrative time fit, rough/final review.
- [ ] P4 NFR-13: representative non-technical usability validation; target 4/5 successful 6-scene workflows, report failures, timing, corrective actions and retest.

### Issue #4 pre-merge risk treatment follow-up
F01/F02 at P1; F03 at P1/P2; F04 at P1/P2; F05 at P4. Actual evidence required per PREMERGE_RISK_TREATMENT.md; guard is documentation and synthetic design validation only. F06 owner review exact SHA before design-only merge.

P0-A candidate: see P0_A_PLUGIN_PACKAGES.md and executable PA-01–05 checks. Mark packaging acceptance only after exact-head native CI and owner review; P0-B and all production features remain pending.
