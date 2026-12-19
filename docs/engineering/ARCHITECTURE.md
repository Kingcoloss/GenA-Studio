# Architecture baseline — v4.1 (public-safe summary)

Three independently registered host plugins share local packages; existing AI host is the user interface.

```mermaid
flowchart TD
  U[Creator] --> H[Existing AI host]
  H --> W[Writer plugin]
  H --> A[Assets plugin]
  H --> E[Editor plugin]
  W --> C[Shared core contracts]
  A --> C
  E --> C
  C --> D[(SQLite job and asset ledger)]
  C --> F[Revisioned project files]
  C --> R[Provider registry]
  R --> N[Native host capabilities]
  R --> M[MCP adapters]
  R --> P[Playwright adapter]
  P --> S[Private browser profile]
  R --> L[Local media tools]
  E --> K[CapCut handoff]
```

## Proposed package layout
- packages/contracts: validated schemas, stable IDs, typed errors, protocol versions.
- packages/workspace, project-store: safe paths, journal, hashes, SQLite, revisions, leases.
- packages/provider-registry: capabilities, route negotiation, adapters, quotes and approvals.
- packages/browser: dedicated user-selected, persistent Playwright profiles (private outside project).
- packages/media: FFmpeg/ffprobe; local image normalization/finishing and timeline/render.
- plugins/writer, plugins/assets, plugins/editor: independent host manifests/skills and MCP entrypoints as supported by verified host.
- tests: unit, integration, contract, synthetic fixtures. Actual provider evaluation is separate.

Proposed technology: TypeScript, Node LTS, pnpm, Zod, SQLite and local MCP SDK; media tools FFmpeg/ffprobe and Sharp/ImageMagick where appropriate. Pin versions after P0 compatibility checks.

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
