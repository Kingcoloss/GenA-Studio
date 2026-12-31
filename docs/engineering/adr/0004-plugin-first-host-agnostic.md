# ADR-0004 — Plugin-first, host-agnostic stage commands

Status: direction approved; PR #11 exact head 7008ad099c8d45c819290f2679c28ecb054e1cab merged into develop at 72782bc8e8d8f1e2231d636c072f85722e8a7d00 (2026-12-26).
Owner approved the direction and governance-only PR #11 merge, not feature implementation, P0 acceptance, provider use or residual-risk acceptance. Supersedes the MCP-first validation order, not
ADR-0001, ADR-0002 or ADR-0003.

## Context and decision

The creator installs Writer, Assets or Editor into an AI host of their choosing,
then invokes a stage using a named skill/command or ordinary language. They
must not need to configure MCP or invoke low-level tools to initiate production.
A plugin is the user-facing package, a skill is a repeatable workflow, and
MCP is only one optional infrastructure transport. The existing synthetic
stdio/SQLite fixture remains engineering evidence, not a user-facing product.

Keep three independently installable plugins, the shared local core, Bun 1.5.0,
Clean Architecture and stable versioned contracts. Use host-neutral Agent Skills
(`SKILL.md` metadata/instructions + references/templates) as the canonical
workflow content. Package/generate separate host-specific distribution manifests
and maps from that source; no assumption that a single manifest works everywhere.
The model/provider of the active supported host is the default Writer route
when capability is available. An alternate user-selected provider is an optional
route, never an automatic paid fallback. Host-native assets depend on actual
host tools, not model claims. MCP, Playwright, official APIs, local tools and
manual import remain optional routes subject to existing capability/consent
policy. No standalone app or new cloud backend.

## Logical layers and dependencies

```mermaid
flowchart TD
  H[Chosen AI host] --> X[Host package and invocation adapter]
  X --> W[Writer skills]
  X --> A[Assets skills]
  X --> E[Editor skills]
  W --> C[Validated stage use cases and ports]
  A --> C
  E --> C
  C --> D[Domain and gate/revision rules]
  I[Local workspace and provider adapters] --> C
  I --> D
```

The drawing describes inbound invocation and source dependencies, not a mandate
to route model generation through a new process. Shared domain/application
contracts must not import host SDK, browser or media implementation. Host
package/skill adapters are presentation/inbound adapters, not security
authorities. Infrastructure implements the outbound ports. Shared state is
local/versioned; invocation resolves stable project and episode IDs under
workspace containment. Hosts without trusted local execution cannot claim
access to a local workspace. Use explicit supported file import/export or
manual read-only drafting; stop rather than fabricate state.

## Stage registry proposal (not available commands yet)

Stable stage IDs are independent of host command syntax. Commands are proposed
skill names and map to validated use cases, never arbitrary shell, file paths
or tool names. The Writer bundle exposes project setup/common inspection and
Writer stages. Assets and Editor can consume a compatible approved project
without requiring a live Writer process; each can show project status/resume
via shared core. Missing required approved inputs produce actionable guidance.

| Stage ID | Proposed skill/command | Owner | Inputs / output |
|---|---|---|---|
| project.init | gena-init | Writer | project brief -> draft production profile |
| project.status | gena-status | Shared | project reference -> actual status, blockers |
| writer.plot | gena-plot | Writer | brief -> original plot options |
| writer.bible | gena-bible | Writer | selected plot -> versioned story bible |
| writer.script | gena-script | Writer | approved bible + EP -> narration/shot plan |
| assets.master | gena-master | Assets | approved narrative -> reference masters; creator review |
| assets.storyboard | gena-storyboard | Assets | approved shot/master revisions -> manga board |
| assets.image | gena-image | Assets | approved scenes -> independent image receipts |
| assets.video | gena-video | Assets | approved image/prompt -> clip receipts |
| assets.voice | gena-voice | Assets | approved narration/voice -> audio/timing receipts |
| editor.edit | gena-edit | Editor | approved media/voice -> timeline/rough cut |
| editor.export | gena-export | Editor | approved cut -> verified render and handoff |
| project.resume | gena-resume | Shared | project reference -> next valid stage or reconciliation |

Preserve creator-friendly defaults (configurable season/EP count including 10,
40/50 scenes, 3–4 minute narrative budget, portrait 9:16 scene/video,
3:4 master images, raw 10-second clips trimmed to actual cut). Defaults are
proposed profile choices, not immutable rules. G1–G6, immutable revisions,
separate authorized external/paid scope, unknown-submit reconciliation and
selective repair from the existing baseline still govern transitions. A stage
command requests an action; it is never consent, gate approval or provider
authorization. No false completion based on model-generated text.

## Host adapter matrix / package distribution

| Target | Proposed packaging and activation | What must be tested |
|---|---|---|
| ChatGPT Desktop / Codex | OpenAI supported plugin manifests/local marketplace, canonical skills, host native mention or skill invocation (e.g. $gena-status where offered) | install, enable, discovery in correct environment, actual skill activation and expected structured result; account/local availability |
| Claude Code | Claude Code plugin package and skill mapping; use verified namespaced invocation | install, skill discovery, local workspace capability, normal invocation and denied transition |
| Gemini CLI | Gemini extension manifest, skills and verified custom command mapping (e.g. /gena:status) | install, discovery, actual skill activation, permissions and equivalent result |
| Other hosts | adapter only after reviewing actual host extension/skill support | no compatibility claim without evidence |

These are target candidates, not installed integrations. A host/provider name
does not confer entitlement, CLI/runtime execution, image/voice/video tools,
trusted confirmation, filesystem access or distribution rights. A public
OpenAI desktop-only Local MCP submission is a separate eligibility process;
skills-only private/local packaging should be verified first. Each host package
has independent version/schema/installation instructions and source provenance.
Do not publish or expose a network listener for the pilot.

References (reviewed 2026-12-26):
- https://github.com/agentskills/agentskills
- https://developers.openai.com/plugins/concepts/plugins
- https://developers.openai.com/plugins/build/skills
- https://developers.openai.com/plugins/build/plugins
- https://learn.chatgpt.com/docs/reference/slash-commands
- https://code.claude.com/docs/en/skills
- https://geminicli.com/docs/extensions/reference/
- https://developers.openai.com/plugins/deploy/desktop-only

## P0 replan and gates

P0-A (governance and package contract): this ADR/branch CI, next separate PR
for three minimal declarative packages and a host-neutral stage registry,
command tests, portable templates, no real provider calls. Test first on
available Windows x64 with ChatGPT Desktop/Codex, then add a second host
such as Claude Code or Gemini CLI when available. macOS ARM64 remains a target.
P0-B (actual host command pilot): owner installs from a trusted local source,
sees the skill in the host, invokes a synthetic read-only stage with an
observable result rather than a fabricated model answer, tests wrong stage or
missing prerequisites and disabled capability, removes plugin and repeats
installation without lost configuration. Record host version, OS/arch,
plugin/content hash, invocation syntax, actual activation/tool or runtime event,
output, denial evidence, rollback and owner decision. Separately prove at
least two supported host environments invoke equivalent stage contracts before
claiming host-agnostic validation; if second unavailable, record unsupported/
pending scope and obtain owner disposition, not full support. No P0 closure
from package/manifest validation alone.

P1 implements real project persistence, gate enforcement, shared core and
Writer. P2 implements Assets, locked masters, manga storyboard, alternate
providers and consented pilots. P3 Editor, timeline, local render and actual
CapCut handoff. P4 end-to-end, recovery, usability and release.

PR #7 is reviewed synthetic compatibility baseline. PR #9 / issue #8 is held
as draft on optional infrastructure branch, with Linux CI and owner-reported
Windows x64 probe evidence preserved; neither host registration nor actual
command invocation is proven. No requirement that PR #9 merge before P0-A/B.
Do not delete or rewrite it. MCP implementation/SDK review resumes only when a
selected route needs it.

## Branch and release policy

- `main`: owner-approved stable/milestone baseline; no direct commits.
- `develop`: integration branch created from approved main; all work through
  reviewed short-lived branches and PRs. No direct commits/force-push.
- `feat/p0-plugin-first-*`, `fix/*`, `chore/*`, `docs/*`: branch from current
  develop and target develop. Bootstrap branch is based on the identical main
  SHA. Run pinned native CI on both base branches; verify exact head and
  applicable tests before manual owner approval. Draft is not acceptance.
- `develop -> main`: separate milestone/release PR with scoped acceptance
  evidence from actual hosts, risk disposition, rollback and owner approval.
  Hotfix from main only when approved, then reconcile back to develop via PR.
- Existing PR #9 is retargeted to develop as draft for later revisit, no merge
  until optional diagnostic scope separately approved; re-check exact base and
  CI. Never auto-merge.
- This policy requires GitHub branch-rule configuration by an authorized owner
  to be technically enforced; current settings/independent reviewer availability
  are not asserted. Until verified, manual owner exact-head approval remains
  mandatory under R-11/R-12.

No new product requirement IDs, risk scores or acceptance claims. Existing
SRS/design v4.2.1 remains historical baseline; the proposed v4.3.0 reconciliation in SRS.md and SYSTEM_DESIGN.md must receive separate owner review before implementation
beyond this governance scope. See TRACEABILITY, PREMERGE_RISK_TREATMENT and
RISK_TREATMENT_PLAN for existing gate/block conditions.
