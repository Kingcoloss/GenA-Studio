# Proposed backlog
This is a planning artifact, not evidence of completed work.

## EPIC-P0 — compatibility and first reproducible development environment
- [ ] Confirm supported AI host extension schema and MCP runtime (actual docs + local smoke test).
- [x] Establish the Clean Architecture skeleton, three host-agnostic inbound adapters and a dependency check; no standalone UI.
- [ ] Validate migration to Bun 1.5.0 (ADR-0002): native install, generate/review `bun.lock`, frozen install, strict typecheck and native tests.
- [ ] Validate Bun strict typecheck and reviewed tooling/types as needed; verify host-specific composition roots and registration.
- [ ] Probe FFmpeg/ffprobe, Playwright, Bun and SQLite on available target OS/arch.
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
