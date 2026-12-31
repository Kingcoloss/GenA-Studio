# Risk and compliance baseline delta — v4.3.0
Date: 2026-12-26. Scope: process and design changes only; no legal/ISO
certification, formal ASVS level, or residual risk acceptance. Historical
private report v1.3.1 remains a historical assessment, not a current
implementation percentage. Do not re-score it without actual scope evidence.

## Actual evidence vs planned controls
- PR #11 head 7008ad099c8d45c819290f2679c28ecb054e1cab passed Foundation
  quality run 51944822524: Bun 1.5.0, frozen install and committed native
  lock, 6 boundaries, 57 draft requirement IDs, 20 planned risk controls,
  13/13 tests, scoped tracked-tree heuristic scan, workspace SBOM and
  legacy synthetic probe. Owner approved that exact head; merged into
  develop at 72782bc8e8d8f1e2231d636c072f85722e8a7d00.
  Main unchanged at fbaa295c5386544b652e1d507cd20517744b2a15.
- PR #9 remains draft with owner-reported Windows x64 limited probe; not
  actual host command execution. Actual host install, second host, macOS
  ARM64, real workspace, providers, editor and CapCut remain pending.
- All 57 product requirement statuses Pending; 20 risks retain inherent
  ratings and residual TBD. No new runtime control installed. Native
  CI for this documentation candidate is required, record exact head
  and check in PR before review. No direct merge; owner disposition needed.

| Standard/control baseline | v4.3 design delta | Gap / evidence needed |
|---|---|---|
| ISO/IEC 29110 Basic lifecycle | traceable change control, SRS/design/ADR and P0-A/B scoped acceptance | review exact revision; phased evidence at each milestone |
| ISO 9001 quality process | observable stage contracts, acceptance criteria, nontechnical pilot, separate fixture/live evidence | actual host usability, corrective action and owner acceptance |
| ISO/IEC 27001/27002 | classification, scope, least privilege, explicit gate/consent, no secret/real media in public Git | verified branch rules, trusted identity, operational control and residual risk assessment |
| OWASP SAMM, ASVS, API/LLM/Agentic Top 10; NIST SSDF | untrusted skill/model/provider input; stage allowlist, deny path/tool injection, artifact validation | PA-02/04, actual P1+ auth, egress and supply-chain tests; not full ASVS conformance |
| Agent Skills / host manifest formats | canonical metadata, versioned host mappings and portable skill workflow; independent install | PA-01/02/05, PB-01/02 on actual versions |
| JSON Schema; MCP | stage schema proposed; current read-only contracts separate; MCP optional | new strict schema tests, actual MCP SDK/protocol review only if selected |
| OpenAPI / RFC 9457 | conditional N/A: no owned HTTP API planned | review and contract before any approved HTTP boundary |
| SLSA / CycloneDX / SemVer | pinned build, locked deps, workspace SBOM, package hashes planned | actual reproducible package, provenance/licenses/SCA; no SLSA level claim |
| WCAG 2.2 selected criteria | text alternatives, Thai labels, accessible reviews, explicit confirmations | actual host text/keyboard/status evidence and 4/5 usability target |

Risk impact: R-01/03/15 (package prompt/injection, secrets, authority); R-04/06
(host manifest changes and portability); R-07/13 (package provenance);
R-11/12 (develop and exact-head native CI); R-05/18/20 (no fake state,
replayed approval or automatic paid path). Existing treatment JSON is
unchanged, all mandatory controls still apply. Revise assessment once actual
evidence; no closure from a proposed design. Branch rules on develop/main
and independent reviewer capacity are not verified or modified; owner manual
exact-head review still required. See RISK_REGISTER, THREAT_MODEL, and
PREMERGE_RISK_TREATMENT for complete scope.

## Issue #13 — P0-A implementation delta
PR #12 owner-approved exact head 0188dd1e701a4996d637b375fd08ca2144f92f35 merged into develop at 8d47721d4f8c04827040bb04b3e071e14c24fdd0. Scoped P0-A candidate implements 13-stage registry, 9 build targets, deterministic integrity receipts, synthetic read/preview and denial tests. Native CI and review recorded in feature PR; actual host installation/activation not measured. See P0_A_PLUGIN_PACKAGES.md. 57 requirements and 20 risk treatments remain pending; historical report scoring basis unchanged.
