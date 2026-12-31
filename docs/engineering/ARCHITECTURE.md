# Architecture baseline — v4.3.0 proposed reconciliation (public-safe summary)

Three independently installable host plugins share local packages; existing AI host is the user interface.

```mermaid
flowchart TD
  U[Creator] --> H[Existing AI host]
  H --> X[Host-specific packaging and stage invocation]
  X --> W[Writer plugin skills]
  X --> A[Assets plugin skills]
  X --> E[Editor plugin skills]
  W --> C[Shared core contracts]
  A --> C
  E --> C
  C --> D[(SQLite job and asset ledger)]
  C --> F[Revisioned project files]
  C --> R[Provider registry]
  R --> N[Native host capabilities]
  R --> M[Optional MCP provider adapters]
  R --> P[Playwright adapter]
  P --> S[Private browser profile]
  R --> L[Local media tools]
  E --> K[CapCut handoff]
```

## Clean Architecture base (ADR-0001)
The owner selected Clean Architecture on 2026-12-19. The P0 starter
implements a host-independent, dependency-inverted slice, with all features
beyond that slice still planned.

```mermaid
flowchart TD
  W[Writer inbound adapter] --> APP[Application: use cases and ports]
  A[Assets inbound adapter] --> APP
  E[Editor inbound adapter] --> APP
  I[Infrastructure: port implementations] --> APP
  APP --> D[Domain: entities and rules]
  I --> D
```

Arrows represent source dependencies, not the direction of a runtime call.
Application cannot depend on infrastructure, providers or plugins.

- `packages/domain`: pure profile, capability, and route rules.
- `packages/application`: project and route use cases, repository and provider-capability ports. Contracts start here and in Domain; boundary DTO/serialization adapters will be added when host schema is verified.
- `packages/infrastructure`: injected in-memory repository and static fixture capabilities. Future subpackages/adapters implement SQLite, workspace/journal/hash, provider registry, browser, MCP connectors, FFmpeg/ffprobe and image finishing without reversing dependencies.
- `plugins/writer`, `plugins/assets`, `plugins/editor`: independent host-agnostic inbound facades. Actual host manifests, portable Agent Skills, stage-command mappings and composition roots are to be implemented/tested per host. MCP is optional infrastructure, not required for invocation.
- `tests`: local unit and synthetic integration/ports tests. Live provider evaluation is separate.

Target baseline: TypeScript, Bun 1.5.0 runtime/package manager/test runner ([ADR-0002](adr/0002-bun-runtime-and-rename.md); native Linux CI foundation verified in PR #3; host/OS compatibility pending); future runtime adapters may adopt
Zod, SQLite, MCP SDK, Playwright, FFmpeg/ffprobe and Sharp/ImageMagick after
compatibility and dependency review. See [ADR-0001](adr/0001-clean-architecture.md)
and [P0 evidence](P0_FOUNDATION_EVIDENCE.md).

## Key decisions
- Writer can operate natively on host or route to another text provider; native host actions must be orchestrated by host, not fabricated by MCP.
- Assets use host-native, MCP, Playwright or manual import; verify actual media receipt before marking complete. Image/video continuity requires human QC.
- Editor provides frame-based, non-destructive timeline for deterministic local edit; optional external semantic edits through selected provider.
- CapCut Desktop: deliver ordered clips, audio, UTF-8 SRT, edit-plan JSON/CSV and preview. Draft integration only if verified in actual desktop version and reopened successfully. No reliance on undocumented private draft layout.
- Keep original files immutable; approved revisions select downstream inputs. Explicit consent to external upload and paid use, no automatic retry after ambiguous submission.
- No standalone UI, new chat host, or cloud backend. Native capability differs by host/version.
- No universal provider support claims. Routes depend on feature, credentials, model, quota, country and tested host.

## Proposed validation
Default portrait 1080x1920, 30 fps CFR, H.264/AAC 48 kHz; exact shot coverage, valid frame trims, narration/caption alignment and approved version linkage. Source generation duration and final cut duration are different: trim raw 10s clips to the narrative budget. Host/browser/CapCut support, x64/ARM64, and external generation need real acceptance before marketing as supported.

## Creator workflow and storyboard (ADR-0003)
Domain: immutable Master Registry and scene bindings, explicit production approval policies and revision dependencies. Application: guided setup, plan/review/approve, batch generation/repair, storyboard-to-timeline use cases. Infrastructure: persistent ledger, contact sheet renderer, QC/provider adapters, media processing. Inbound plugin facades translate conversational intent/status into existing host UI or text/files; no new dashboard or authority. Review panels are projections of distinct scene images. Production image/video is 9:16, not cropped from the board. Refer to [Creator Experience](CREATOR_EXPERIENCE.md).

## Plugin-first decision (issue #10, ADR-0004)

See [ADR-0004](adr/0004-plugin-first-host-agnostic.md) for the proposed stage registry, per-host adapter/distribution strategy, P0 command acceptance and branch policy. Tool availability is not user-facing command acceptance. Package/skills are inbound adapters; no change to domain dependency direction or authorization authority. All actual host/protocol/provider claims remain pending.

[SRS.md](SRS.md) and [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) specify proposed P0-A/B stage contract, canonical skill packaging, host adapters, fixed fixture invocation and test plan. Owner review required; no new runtime implementation.

P0-A implementation candidate: Application stage-contract.ts owns strict validation and synthetic use case, infrastructure p0-stage-fixture.ts implements fixed read port; scripts/plugin-runtime is the outer composition root copied into self-contained host package targets. No cross-plugin imports or provider calls. See P0_A_PLUGIN_PACKAGES.md.
