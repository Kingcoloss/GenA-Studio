# P0-A Plugin Packages — local pilot implementation (issue #13)

Baseline: owner-approved SRS/System Design v4.3.0, PR #12 exact head
0188dd1e701a4996d637b375fd08ca2144f92f35, merged into develop at
8d47721d4f8c04827040bb04b3e071e14c24fdd0. This feature is subject to
exact-head review, native CI and owner approval. P0-B actual host installation
is separate. Nothing here authorizes a real project, login, external media,
paid usage, public marketplace, or release. PR #9 remains optional draft.

## What's implemented
- 13 stable stage IDs in contracts/v1/stages.json; 17 owned/shared canonical
  skills (Writer 6, Assets 7, Editor 4), mapped to each target. Skills are reviewed
  instructions, not security authority. Shared globally visible skills get
  bundle-qualified names to avoid collision; Claude has native plugin scope.
- Application pure validation/dispatch and fixed infrastructure read port;
  output package runtime is a self-contained copy of the reviewed modules
  plus a single composition root, not a new service or MCP server.
- Exactly 3 logical plugins × 3 candidate packaging targets = 9 local bundles,
  with validated manifests, canonical skill metadata, Gemini TOML mappings,
  byte-stable ZIP archives (stored, fixed date, sorted entries), SHA-256 payload
  receipt and archive index. The manifest templates are reviewed minimal
  candidates, not a full vendor-schema validator or actual installation proof.
- Only project.status and project.resume for each bundle and project.init
  preview for Writer return FIXTURE_OK. Everything else fails closed.
  Fixture: synthetic-story, 3 episodes, 40 scenes, 240 seconds max each, 9:16,
  DRAFT, next stage writer.plot blocked. No project files or database writes;
  no provider or external side effect. Unknown, malformed, wrong plugin,
  unimplemented, real project and invalid mode are denied.
- Receipt includes exact build checkout SHA, registry version, payload hash,
  accepted request and safe output hash; exit code is 0 for fixture success,
  2 for denial. Host activation is explicitly false in the runner evidence;
  P0-B must record the actual host execution event and observed exit/result
  independently. Hashes are integrity evidence, not signatures, authorization,
  attestation of a host or a malicious-code sandbox. Review the source first;
  use a trusted non-symlink local checkout. No untrusted package execution.

## Build privately (after owner accepts the exact feature commit)
Prerequisites: Git and trusted Bun 1.5.0 on a supported local OS. No new
dependencies; do not install from an unknown source. Commands from clean
repository root on the reviewed commit:

```powershell
bun --version
bun install --frozen-lockfile --ignore-scripts
bun run verify
bun run p0:packages
```

The final command prints the index and creates ignored dist/p0-a:
- openai/gena-{writer,assets,editor}/ and a local marketplace catalog
- claude/gena-{writer,assets,editor}/
- gemini/gena-{writer,assets,editor}/
- archives/ (9 ZIPs), index.json, openai-repo-marketplace.json.

Existing candidate directory is reused only if exact content verifies against
the source checkout and SHA. For a new commit, move the old directory to an
owner-selected backup location, then build again. Never delete or overwrite
unrelated installations or settings. ZIPs are local only; CI uploads the
non-sensitive index, SBOM and hashes, not package archives or user data.
CI pull-request checkout may be a merge ref; archive receipts bind the actual
checkout SHA, so compare builds from the same commit, not different source SHAs.
Compare index archive hash with `Get-FileHash -Algorithm SHA256 <archive>`
or `shasum -a 256 <archive>`. No auto-update or install hooks.

## First test: runner from terminal, not AI-host acceptance
From repository root (PowerShell):
```powershell
bun ./dist/p0-a/openai/gena-writer/runtime/run.mjs project.status
bun ./dist/p0-a/openai/gena-assets/runtime/run.mjs project.resume
bun ./dist/p0-a/openai/gena-writer/runtime/run.mjs project.init
bun ./dist/p0-a/openai/gena-editor/runtime/run.mjs project.init
bun ./dist/p0-a/openai/gena-writer/runtime/run.mjs writer.plot
```
Expected: first three FIXTURE_OK with fixture flags, source hash, evidence hash
and nextAction STAGE_NOT_IMPLEMENTED. Last two WRONG_PLUGIN and
STAGE_NOT_IMPLEMENTED with exit 2. Confirm no changes to real workspace and
no provider submissions. After each command PowerShell `$LASTEXITCODE` is
the observed exit code. If Bun missing/wrong version, or bundle modified,
stop and report actual error. These are P0-A tests, not P0-B evidence.

## P0-B host pilot — candidate instructions, not verified host support
Use an owner-approved test account/device and local trusted checkout. Inspect
the actual host version, install permissions and package digest. Choose one
bundle first (no cross-plugin dependencies). Do not approve broad shell
permissions, skip trust prompts or paste credentials. If a host requires
unsupported packaging, cannot load bundled scripts or cannot show a tool
event, record unsupported, not a fabricated success.

| Host target | Candidate local installation and invocation | Remove/rollback |
|---|---|---|
| ChatGPT Desktop / eligible Codex | From the reviewed clone, generate packages. For a repo marketplace, inspect dist/p0-a/openai-repo-marketplace.json; copy it to .agents/plugins/marketplace.json only in a dedicated test repo with no existing catalog; restart host and inspect available local source "GenA Studio P0-A (Local)". Alternatively Codex's documented local marketplace add can point to generated dist/p0-a/openai root. Select gena-writer; ask "ดูสถานะโปรเจกต์จำลองด้วย gena-writer-status". Actual available skill name/UI is recorded in PB-01; do not assume slash syntax. | Disable/remove only GenA entries via host; remove only catalog created for dedicated test repo/marketplace; restart and confirm missing. Do not overwrite global config; if catalog exists, use a separate test checkout or owner-reviewed manual merge. |
| Claude Code (distinct from Claude chat) | In terminal, use documented local plugin-dir development mode (check installed CLI help first): claude --plugin-dir ./dist/p0-a/claude/gena-writer. Check skills and try /gena-writer:gena-writer-status. | Close the local test session; remove explicit install via its plugin manager only if installed; verify unrelated plugins remain. |
| Gemini CLI | gemini extensions install ./dist/p0-a/gemini/gena-writer (review consent, no auto-update). Restart, inspect extensions list, try /gena-writer:status or discovered canonical skill. | gemini extensions uninstall gena-writer; restart and verify absent. |

Host packaging references checked 2026-12-31: https://developers.openai.com/plugins/build/plugins ,
https://developers.openai.com/plugins/build/skills ,
https://code.claude.com/docs/en/plugins ,
https://code.claude.com/docs/en/plugins/install ,
https://geminicli.com/docs/extensions/reference/ and https://agentskills.io/home .
These are documented target formats; check exact installed host before testing.
The local marketplace's ON_INSTALL metadata is a catalog policy, not provider
access or authorization; the packages declare no authentication components.

### PB evidence template (do not fill with assumed values)
Host/product and version; OS/architecture; package sourceSha and payload
hash; install/enable scope, discovery, actual invocation/command event,
observed output (including evidenceHash) and exit status; denied local
capability/wrong-stage behavior; uninstall/reinstall and preservation of
unrelated settings; redacted date/tester; actual limitations. Host that cannot
run the reviewed bundled command must say UNSUPPORTED_HOST. A chat answer,
sample JSON or terminal-only fixture cannot stand in for host activation.
Primary Windows x64; second actual host or explicit limited-scope owner
disposition; macOS ARM64 still pending. Do not publish.

## Traceability and risk
| Planned check | Executable evidence | Limits |
|---|---|---|
| PA-01 | check-p0-packages: exact SRS stage mappings/registry + mutation negatives | manifest/alias only, no actual activation |
| PA-02 | exact allowed files/manifest, symlink/escape/extra/modified/unsafe source and archive denial | scoped source/integrity, not complete supply-chain assessment |
| PA-03 | cross-bundle pure result, in-memory preview; native runner children per target | synthetic fixture only |
| PA-04 | malformed/version/extra/accessor, unimplemented, wrong owner, unknown, real or unsafe inputs; native denied cases | P1 trusted identity/ledger/approval not implemented |
| PA-05 | deterministic packages twice, archive/payload SHA, frozen lock, pinned CI, install/remove instructions | actual installed versions and rollback pending PB-01/02 |

Run bun run check:p0-packages and bun run verify; obtain exact commit CI logs
and record actual results in the PR. Node-only checks are supplementary, never
substitute for native Bun/host evidence. All 57 product IDs remain Pending and
20 risk treatments remain Pending, residual TBD. Neither CI passage nor P0-A
review is formal standards conformity or approval of provider exposure.
