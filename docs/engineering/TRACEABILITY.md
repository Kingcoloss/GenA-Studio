# Requirements traceability — public-safe summary
Source baseline: SRS/System Design v4.2.1 (2026-12-19); owner-approved v4.3.0 reconciliation (PR #12 merged) in SRS.md and SYSTEM_DESIGN.md. The authoritative private documents are retained by the owner; this is a sanitized summary preserving IDs and priorities. M=must, S=should, C=could. Gate indicates planned earliest verification; "Pending" means not implemented, tested or approved. Link actual evidence by exact commit and run ID after verification.

| ID | Priority | Requirement summary | Gate | Acceptance evidence planned | Status |
|---|---|---|---|---|---|
| CORE-01 | M | Independent host plugins and portable stage contracts share compatible workspace | P0 | PA-01/02/03, PB-01/02; actual read/write revisions P1 | Pending |
| CORE-02 | M | Validated project profile | P1 | Schema positive/negative tests | Pending |
| CORE-03 | M | Stable IDs, immutable approval and stale revisions | P1 | Revision/staleness tests | Pending |
| CORE-04 | M | Host/provider/route separation and observed capabilities; MCP optional | P0 | PA-01/03/04, PB-01; real provider probe later | Pending |
| CORE-05 | M | Durable job ledger with intent, attempts and state | P1 | Restart and ambiguous-submit fixture | Pending |
| CORE-06 | M | Staged hash-verified atomic media ingest | P1 | Crash/reconcile and corrupt import tests | Pending |
| CORE-07 | M | Pause/resume and retry only allowed jobs | P2 | Restart at partial coverage, recover | Pending |
| CORE-08 | M | Scoped approval and cost constraints | P1 | Stale approval and budget denial tests | Pending |
| CORE-09 | M | Verified manifest and sanitized ZIP | P2 | Missing/duplicate/traversal and hash tests | Pending |
| CORE-10 | S | Measured provider routing with override | P4 | Benchmark and explainability | Pending |
| CORE-11 | M | Version-bound G1–G6 approval gates, explicit consent and revision invalidation | P1 | Gate/state/revoke/stale and consent-denial fixtures | Pending |
| WRI-01 | M | Original idea generation and choice | P1 | Ten distinct plots and locked selection | Pending |
| WRI-02 | M | Story bible, characters, causality, arc | P1 | Schema + creator approval | Pending |
| WRI-03 | M | Episode narration with hook and retention beats | P1 | Timing estimate and later narration QA | Pending |
| WRI-04 | M | Versioned character/location/prop masters | P1 | Reference resolution and approved masters | Pending |
| WRI-05 | M | Exact configurable shot count, stable IDs and timing | P1 | 40/50 count, no duplicates, span/ref tests | Pending |
| WRI-06 | M | Separate ordered image/video prompt blocks | P1 | Count, ordering and reference coverage | Pending |
| WRI-07 | M | Host-native default and selectable alternate text route; verified native output via validated port | P1 | Native draft + alternate route with unchanged bible | Pending |
| WRI-08 | M | Cross-episode continuity review | P1 | Review report linked to revision | Pending |
| WRI-09 | S | Captions and cover specifications | P1 | Episode-aware export checks | Pending |
| WRI-10 | M | Master registry and scene/wardrobe/style continuity references | P1 | Scene binding fixture, changed master invalidates dependent approvals | Pending |
| AST-01 | M | Import actual master assets from selected route | P2 | Actual file not preview, manual import test | Pending |
| AST-02 | M | Complete portrait scene images with master refs | P2 | Exact coverage and human QC | Pending |
| AST-03 | M | Meta AI browser image-to-video route | P2 | Batch math, dedicated profile, approved six-shot pilot | Pending |
| AST-04 | S | Optional alternate media route | P2 | Capability + cost approval and pilot | Pending |
| AST-05 | M | Prepare/submit/observe/collect, evidence and metadata | P2 | UI change/ambiguity/download fixtures | Pending |
| AST-06 | M | Contact sheet QC and selective regeneration | P2 | Human rejection and version preservation | Pending |
| AST-07 | M | ElevenLabs voice and timing | P2 | Actual voice probe, timing/alignment acceptance | Pending |
| AST-08 | M | Media verification, revision and ZIP completeness | P2 | Hash, missing and damaged asset tests | Pending |
| AST-09 | S | Extensible provider adapter | P2 | Fake adapter contract tests | Pending |
| AST-10 | M | Manga-layout storyboard preview with ordered independent portrait panels | P2 | 40/50 coverage; panel ID/order and 9:16 source mapping; readable text fallback | Pending |
| AST-11 | M | Scene-level continuity QC against locked references | P2 | Seeded drift cases, advisory findings and human decision | Pending |
| AST-12 | M | Batch scene review and selective regeneration; preserve unaffected revisions | P2 | Reject scene 04/06, retry only 04, previous versions and approved peers unchanged | Pending |
| EDT-01 | M | Media probing and input validation | P3 | VFR/rotation/invalid metadata tests | Pending |
| EDT-02 | M | Revisioned frame timeline | P3 | Bounds, overlaps, coverage math | Pending |
| EDT-03 | M | Portrait normalized render | P3 | 1080x1920, CFR, codec, playback and duration | Pending |
| EDT-04 | M | Cut/trim/transition/still motion/basic color | P3 | Synthetic golden tests | Pending |
| EDT-05 | M | Audio mix, backing ducking and clipping checks | P3 | Audio peak/mix and narration preservation | Pending |
| EDT-06 | M | UTF-8 SRT, optional caption burn-in | P3 | Thai captions, timing and visual review | Pending |
| EDT-07 | M | Image finishing without changing originals | P3 | Original checksum and cover dimensions/font | Pending |
| EDT-08 | M | CapCut edit handoff; verified official draft route if available | P3 | Manual import or actual draft reopen proof | Pending |
| EDT-09 | M | Final verified export and approval; no autopublish | P4 | Manifest, metadata, stale/reject checks | Pending |
| EDT-10 | C | Optional timeline adapters | P3 | Separate compatibility proof | Pending |
| EDT-11 | M | Map approved storyboard panels to a narrative timeline | P3 | Ordered scene refs and approved source intervals; duration and stale tests | Pending |
| NFR-01 | M | Data integrity / concurrency | P1 | Transaction, lease and failure fixtures | Pending |
| NFR-02 | M | Security and privacy | P1 | Paths, redaction, credentials and approval tests | Pending |
| NFR-03 | M | Inspect/resume usability | P2 | Per-scene recovery walkthrough | Pending |
| NFR-04 | M | Extensible provider contracts | P1 | Fake/unsupported adapter test | Pending |
| NFR-05 | M | Per-host package/activation and OS/architecture portability | P0 | PA-02/05, PB-01/02; real workspace move P1 | Pending |
| NFR-06 | M | Resource behavior | P2 | Worker, stream and disk preflight tests | Pending |
| NFR-07 | M | Redacted observability | P1 | Structured event/redaction fixture | Pending |
| NFR-08 | M | Cost control | P1 | Reserve/settle/unknown ledger tests | Pending |
| NFR-09 | M | Quality | P4 | Approved coverage, conformance and human QC | Pending |
| NFR-10 | M | Performance baseline | P4 | Fixture timings, p50/p95 and manual time | Pending |
| NFR-11 | M | Chat-first guided creator mode and optional advanced controls | P1 | Natural-language story setup, provider preset, approval prompt; text fallback | Pending |
| NFR-12 | M | Plain-language status, actionable recovery and accessible review | P2 | Plain Thai progress/error, resume and board text labels; no secrets shown | Pending |
| NFR-13 | M | Non-technical creator usability acceptance | P4 | Proposed target: at least 4 of 5 representative creators complete pilot without technical instructions; report failures | Pending |

NFR priority M here is a proposed engineering planning convention because the source SRS lists nonfunctional criteria without a priority column. Owner to confirm; the owner approved the product direction in issue #4; formal baseline review pending.

## Supplementary fixture evidence
See FOUNDATION_REVIEW.md for F-01–F-07 test mapping and gaps. The 57 statuses remain Pending until complete acceptance evidence and owner review.

v4.2.1 risk refinement: existing 57 IDs unchanged, all Pending. PREMERGE_RISK_TREATMENT.md and RISK_TREATMENT_PLAN.json map 20 risks to existing requirement IDs, required evidence and fail-closed exposure gates. Design guard and synthetic example decisions are not feature acceptance.

## Issue #10 — plugin-first direction merged; v4.3.0 reconciliation proposed

Existing requirement IDs/statuses/gates and risk treatment IDs are unchanged. P0 command/package validation is incremental evidence for CORE-01/04 and NFR-05 (independent install, accurate capability denial, host/OS portability). CORE-02, CORE-08/11, WRI-01/02/03/05/06/10, AST-10/11/12, EDT-11 and NFR-01/02/04/08/11/12/13 apply to later validated use cases and creator experience, not a skills-only/P0 fixture claim. [ADR-0004](adr/0004-plugin-first-host-agnostic.md) specifies proposed command mapping, actual host acceptance, missing prerequisites/denial and rollback. Actual stage implementation remains pending.

P0-A/B planned test IDs PA-01–05 and PB-01/02 in SYSTEM_DESIGN.md map to the existing CORE/NFR IDs. No test or status is accepted by this document.

## Issue #13 — P0-A contract/package implementation candidate
PA-01–05 are implemented in scripts/check-p0-packages.mjs and scripts/p0-packages.mjs; actual results and exact commit/CI recorded in feature PR. See P0_A_PLUGIN_PACKAGES.md. No product requirement status changes: actual host PB-01/02 and subsequent controls remain pending.
