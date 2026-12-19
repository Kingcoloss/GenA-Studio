# ADR-0003 — Guided creator workflow and revision-locked storyboard

Status: owner approved product direction on 2026-12-19; engineering baseline pending PR review (issue #4).

Decision: retain the three independent plugin architecture and Bun runtime. Use chat-first creator mode with optional advanced controls; six explicit human gates plus separate resource/upload consent. Render a manga-layout review board from individual master-bound scene assets; output independent portrait media, never crop production frames from the board. Gate decisions, reference revisions and actual file identities are enforced in the application/domain, not host UX. Provide plain text/file fallback.

Alternatives rejected: standalone app (scope); prompt-only approval (authority ambiguity); composite-only images (resolution/continuity constraints); mandatory per-scene manual prompting (friction); automatic AI quality sign-off (creative judgment and drift).

Consequences: versioned review state, contact sheet renderer, dependency invalidation and additional QA needed; all provider capabilities remain conditional. Quality and risk plans updated; no implementation or residual risk closure implied. See ../CREATOR_EXPERIENCE.md and ../TRACEABILITY.md.
