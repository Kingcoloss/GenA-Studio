# GenA Studio — engineering instructions

Scope: this repository. The ISO engineering baseline was approved by the owner and merged through PR #1. Clean Architecture is the owner-selected project base; Foundation remediation merged via PR #3; P0 compatibility remains pending. The owner selected Bun as runtime and package manager and GenA Studio as the product name (ADR-0002). Derives from product SRS/design v4.2.1 (issue #4, PR #5) and the owner-approved v4.3.0 reconciliation (PR #12 merged into develop at 8d47721d4f8c04827040bb04b3e071e14c24fdd0). P0 implementation acceptance is pending. The product is three independent host plugins (Writer, Assets, Editor) with shared local packages; do not build a standalone app. Do not treat proposed MCP/host/provider support as verified. Plugin-first/host-agnostic stage commands are the approved direction (issue #10, ADR-0004, PR #11 merged into develop 72782bc8e8d8f1e2231d636c072f85722e8a7d00); MCP is an optional infrastructure route, not the primary command surface. Existing PR #9 is held as draft, not a P0 prerequisite.

## Required development cycle (ISO-aligned)
1. Start from an approved issue identifying SRS requirement IDs, scope, risks, acceptance criteria and test approach. Clarify or record any assumption before changing scope.
2. Branch from current develop for normal feature/fix/chore/docs work and target develop via PR; main is the reviewed milestone baseline. Use a separate owner-approved develop-to-main PR for each milestone, and reconcile approved main hotfixes back through a PR. Never force-push, commit straight to main/develop, or merge your own work without designated owner review. See ADR-0004.
3. Update traceability and applicable architecture decisions, threat model and risk register whenever behavior or trust boundaries change.
4. Write tests before/with code (unit, contract, integration, regression). Record the exact commands, versions, results and limitations. Mock results are not external acceptance evidence.
5. Inspect diff for secrets, data exposures, dependency vulnerabilities, unsafe paths, external submissions, cost and compatibility. Run applicable checks. Block release for failed acceptance criteria or unresolved unacceptable risk.
6. Obtain approval; record baseline/revision and release evidence. Record defects and corrective actions, verify their effectiveness. Maintain rollback/recovery instructions.
7. Never claim ISO conformity or certification merely from these files. The standards, risk treatment and acceptance criteria must be reviewed for the actual organization/project scope.

## Technical ground rules
- Enforce Clean Architecture (ADR-0001): Domain has no framework/I/O dependencies; Application depends only on Domain and owns outbound ports; Infrastructure implements ports; each Writer/Assets/Editor inbound adapter depends only on Application/Domain. Compose adapters at an outer composition root; no cross-plugin imports.
- Run `bun run verify` to verify six package dependency boundaries, baseline consistency and the local test suite. The checker is a declared/literal-import guard, not a full AST security scanner. Bun lockfile, native Bun runtime/strict typecheck evidence, CI and live provider checks must be validated before claiming production readiness.
- Bun 1.5.0 / TypeScript / validated contracts, SQLite local state, testable provider adapters, Playwright for user-owned browser profiles, FFmpeg/ffprobe for deterministic media processing.
- Capabilities: HOST_NATIVE, MCP, PLAYWRIGHT, LOCAL_TOOL, MANUAL_IMPORT. Probe actual host/provider; do not invent integrations.
- Revisions immutable after approval. Stable project/episode/scene IDs, manifests, verified hashes, atomic staging, leases and job ledger. Unknown external submission must be reconciled, not blindly retried.
- Browser profiles (including cookies, local storage) and API credentials are private local secrets outside workspace, never repository fixtures. No real account or generated media in public Git. Use synthetic fixtures.
- Never auto-buy credits, silently switch to a paid route, bypass authentication challenges, auto-publish, or upload local data beyond explicit approval. No credentials in model context, logs or exported ZIP.
- Use path containment and argument arrays (no arbitrary model-controlled shell); validate media and external content; protect backups; least privilege. Explicit review of any third-party dependency/provider update.
- Windows/macOS and x64/ARM64 are targets, not supported claims until individually tested. No assumption CapCut can import arbitrary timeline JSON or private draft formats.

Read docs/engineering/SRS.md, SYSTEM_DESIGN.md, COMPLIANCE_DELTA.md, CREATOR_EXPERIENCE.md, PROJECT_PLAN.md, QUALITY_PLAN.md, SECURITY_PLAN.md, TRACEABILITY.md and RELEASE_CHECKLIST.md before work. Run `bun run check:baseline` for document consistency; this is not product CI or certification.

- Deliver creator-friendly chat-first UX from P1. Use optional advanced controls, simple natural-language confirmations, labeled storyboard/text fallback and actionable resume. Preserve revision-bound G1–G6, separate scoped external/paid consent, selective regeneration and human QC. Never make UI convenience an authority to bypass gate checks.

Before merge/release, read docs/engineering/PREMERGE_RISK_TREATMENT.md and RISK_TREATMENT_PLAN.json. All gate/consent, cost ceiling, recovery, reference and accessibility conditions block relevant feature exposure until verified; passing design guard does not accept residual risk. Current SHA and native CI plus explicit human owner disposition required for design-only merge; no auto-merge.

P0-A is limited to reviewed package/skill/registry contracts and fixed synthetic fixture read/preview; no provider action or real persistence. Owner approved the exact v4.3.0 head and P0-A scope; issue #13 and separate feature PR. No implementation merge without new owner review. P0-B requires actual host installation and observable fixture invocation.

See docs/engineering/P0_A_PLUGIN_PACKAGES.md for the candidate packaging/runtime limits, exact tests and separate P0-B procedure.
