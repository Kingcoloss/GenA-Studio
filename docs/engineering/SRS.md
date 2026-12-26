# GenA Studio — SRS v4.3.0 (public-safe implementation baseline, proposed)
Updated 2026-12-26. Owner approved the Plugin-first direction and merged PR #11
(head 7008ad099c8d45c819290f2679c28ecb054e1cab) into develop at
72782bc8e8d8f1e2231d636c072f85722e8a7d00. This specification is the proposed
reconciliation of private SRS v4.2.1 and ADR-0004; the detailed private v4.3.0
remains outside public Git. Approval of this revision is separate from PR #11.
No product acceptance, real provider action, or new risk acceptance.

## Scope and actors
Three independently installable AI-host plugins, Writer, Assets, Editor; no
standalone app, fourth daemon, new hosted service or new AI host. The creator
chooses the supported AI host by installation. The host's native model is the
default writer where actually available; it may use selected alternate
providers. Stage commands or natural-language requests start workflows.
The package/skill layer is presentation and orchestration, not authority.
Bun 1.5.0/TypeScript Clean Architecture and versioned local contracts remain.

Creator chooses workspace, story, providers, login, decisions, cost, and final
cut. AI host provides conversation and observed capabilities; shared Application
validates project references, revisions, operations, decisions and results.
Infrastructure owns persistence, providers and media. Maintainer ships reviewed
host-specific package versions. External tools (Meta AI, ElevenLabs, optional
alternate image/video/text; CapCut for edit handoff) are capability-dependent,
not installation prerequisites. Subscription or host name does not prove access.

## Normative requirements and continuity
[TRACEABILITY.md](TRACEABILITY.md) is the complete public requirement inventory:
11 CORE + 10 WRI + 12 AST + 11 EDT + 13 NFR = 57 existing stable IDs. Its
priority, stage, and planned acceptance columns are part of this baseline;
all statuses stay Pending. The following clarifications extend existing IDs
without deleting requirements or introducing a second competing numbering
system.

| Existing IDs | Plugin-first requirement refinement | Verification |
|---|---|---|
| CORE-01, NFR-05 | Each bundle installs/enables/disables/removes independently in an eligible host. Host-specific mappings of stable stages share compatible core/project contracts, not live cross-plugin processes. Never claim a universal binary or manifest. | P0-A packaging/fixture + P0-B actual install, invoke, remove/reinstall on available Windows x64, then second host or owner-disposed limitation; real persistence P1. |
| CORE-02, CORE-04, WRI-07, NFR-04 | Separate host from provider and execution route. Host-native LLM default when observed; alternate text/media provider via discovered MCP, owner-chosen browser, supported official API/local/manual capability. MCP is optional transport; no fake native calls from MCP. An unavailable route returns typed reason and selectable permitted fallback. | Deny unsupported capability; P1 native draft and selected alternate route preserve approved inputs. No silent paid fallback. |
| CORE-03/05/06/07/08/09/11, NFR-01/02/03/07/08 | Stage ID and project/episode selector are validated data, not paths/executables/approval. Real local state only through trusted execution and contained workspace; no access = explicit unsupported/manual draft. Distinguish draft, verified, approved and unknown, preserve exact revisions, recover without repeated spending. | Negative wrong-stage/plugin, project/path, malformed input, stale/replay and consent cases; actual transactional implementation at P1/P2; P0 fixture exercises only synthetic read/preview. |
| WRI-01..10, NFR-11 | Guided original plot choices, bible, per-EP narration, shot order/prompt exports and master specifications; no mandatory technical commands. Configurable defaults and text fallback. | P1 creator review, exact count, continuity, host-native/alternate draft and unchanged dependencies. |
| AST-01..12, NFR-06/12 | Masters are reference revisions, 3:4 portrait by default; independent 9:16 scene images/video, six-panel review boards (manga layout, photorealistic media), verified media, voice/timing; no collage crop-as-source, no auto-approval. | P2 six-scene pilot, exact 40/50 manifests separately; reject scene 04 of 06, preserve five peers and invalidate only dependent clips/timeline. |
| EDT-01..11, NFR-09/10 | Deterministic non-destructive editing, selected approved panel/asset/narration versions, valid frame trims, MP4 + SRT + handoff; raw clip duration differs from final cut. Actual CapCut draft only if verified; otherwise tested manual handoff. | P3 fixture and actual handoff; P4 complete approved render, actual measurements. |
| NFR-13 | Nontechnical users can follow native host workflow with ordinary language, accurate Thai labels, optional advanced settings. | P4 target 4/5 of five representative creators complete six-scene workflow including rejection/resume, without technical instructions or unsafe shortcuts. |

## Stage command catalog (planned; names are not universally literal aliases)
Source: ADR-0004. One stage ID has one meaning independent of host and
natural-language alias. A stage request starts a draft/plan or eligible use
case, never an approval. Shared status/resume are available from each
independent bundle; project setup belongs to Writer. Exact host aliases and
version evidence are specified by the system design.

| Stage ID | Skill | Bundle | Output or prerequisite |
|---|---|---|---|
| project.init | gena-init | Writer | draft profile; confirm before real persistence |
| project.status | gena-status | Shared | actual project status, blockers; no external action |
| writer.plot | gena-plot | Writer | original plot choices from brief |
| writer.bible | gena-bible | Writer | bible candidate from chosen plot |
| writer.script | gena-script | Writer | EP narration, shot plan/prompt drafts from reviewed bible |
| assets.master | gena-master | Assets | master reference set candidate from G1 inputs, G2 review |
| assets.storyboard | gena-storyboard | Assets | ordered board from approved masters and shot refs, G3 review |
| assets.image | gena-image | Assets | independent image candidates from G1–G3, per-scene review |
| assets.video | gena-video | Assets | selected approved image and motion plan -> verified clip candidate |
| assets.voice | gena-voice | Assets | approved narration/voice -> audio and actual timing candidate |
| editor.edit | gena-edit | Editor | G1–G4 current -> timeline candidate / rough cut, G5 review |
| editor.export | gena-export | Editor | G5 current -> candidate render/manifest, G6 required before final delivery |
| project.resume | gena-resume | Shared | next eligible stage or reconciliation; no blind retry |

Within G1 the creator may review plot/bible/script drafts in order; G1 is
not satisfied until precise story/script/EP subject is approved. For image
to video the selected image must be human-reviewed for actual revision and
operation consent separately current; partial per-scene G4 review is not
full G4. Voice may follow clips, but is required before full G4. See
PREMERGE_RISK_TREATMENT.md for authoritative F-01–F-06; no command, model,
prompt, card or file can waive these requirements.

## Creator defaults (editable)
Thai colloquial third-person narration, optional EN; original drama, horror,
thriller, romance; 3/6/10 episodes selectable (including custom); 40/50
scenes presets; 3–4 minute EP target (shorter allowed); hook roughly first
3 s, tension/retention beats around 15–25 s. 3:4 master reference default,
9:16 scene/reel, 10 s raw video request, not 10 s final edit per scene.
40 shots / 180–240 s = 4.5–6 s average before overlap adjustment.
Manga-style contact sheet reviews 6 independent scene panels/page; 40 -> 7
pages, 50 -> 9; stable refs and review only. Creator may override presets.
No guarantee of identity or timing solely from a prompt; verify actual media.

## Acceptance gates (P0-A/B then P1–P4)
| Gate | Minimum deliverable / acceptance |
|---|---|
| P0-A | Signed-off design then 3 minimal reviewed packages, portable skills and stage registry; fixture-only status, init preview and read-only resume diagnostic; validate mapping, deterministic read-only result, deny all non-enabled stages and malformed/unknown/cross-plugin inputs, package containment and no egress/hooks/credentials. Artifact hashes + native CI. |
| P0-B | User installs primary ChatGPT Desktop or distinct eligible Codex surface on actual Windows x64; record exact host/product/version/scope, package hash, discovery and real activation with trusted fixture execution/output, missing capability and remove/reinstall evidence. Test equivalent contract on second supported host, or explicit owner limitation; macOS ARM64 pending. A chat-generated imitation or legacy MCP probe is not evidence. |
| P1 | Real shared workspace, trusted runtime/approval/ledger, Writer and master registry; one approved EP draft, 40/50-shot fixture with continuity, selected alternate writer route if authorized. |
| P2 | Locked references and 6-scene pilot; actual local import/probed provider, selected Meta/browser and ElevenLabs pilot if separately authorized, timing, selective repair and unknown-submit recovery. |
| P3 | Real verified 6-scene 9:16 rough cut and captions, manual CapCut handoff or verified editable draft reopen, G5/G6 as required. |
| P4 | Full configured EP, complete manifest/ZIP, human final approval, recovery, measured provider/cost/manual time and usability target; other host/OS claims scoped to evidence. |

No new dependency, account access, upload, generation, payment, publishing,
real workspace or host installation authorized by this document. P0-A excludes
implementation of full story/media/editor stages, real project creation,
MCP server registration and public distribution. No feature implementation
before approval of this exact design PR and a scoped P0-A issue.
