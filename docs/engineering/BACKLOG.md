# Proposed backlog
This is a planning artifact, not evidence of completed work.

## EPIC-P0 — compatibility and first reproducible development environment
- [ ] Confirm supported AI host extension schema and MCP runtime (actual docs + local smoke test).
- [x] Establish the Clean Architecture skeleton, three host-agnostic inbound adapters and a dependency check; no standalone UI.
- [x] Validate migration to Bun 1.5.0 (ADR-0002): native install, generate/review `bun.lock`, frozen install, strict typecheck and native tests.
- [ ] Validate Bun strict typecheck and reviewed tooling/types as needed; verify host-specific composition roots and registration.
- [ ] Probe FFmpeg/ffprobe, Playwright, Bun and SQLite on available target OS/arch.
  - Issue #6: limited synthetic legacy stdio and SQLite compatibility probe proposed; verify exact PR CI before asserting its result. Owner selected macOS ARM64 + ChatGPT Desktop; actual target testing remains open.
  - Issue #8: self-seeding local dev launcher and manual host pilot runbook. Linux CI tests are not device/host evidence.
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
