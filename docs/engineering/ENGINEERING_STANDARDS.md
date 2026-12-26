# Engineering standards and P0 assurance profile

Status: proposed for owner review in PR #3, refs #2. Keep ISO 29110/9001/27001/27002
governance; use the following complementary, tailored controls. No formal
certification, full ASVS level, SLSA level, or protocol conformance is claimed.

| Framework | Scope / engineering evidence |
|---|---|
| OWASP SAMM v2; NIST SSDF 1.1 | review security design, test evidence, vulnerability response and risk records |
| OWASP ASVS 5.0; API Security Top 10 2023 | validation, authorization, secret isolation, supplier boundary; REST-specific controls conditional |
| OWASP LLM Top 10 2025; Agentic Top 10 2026 | untrusted content, no authority from text, explicit human approval before any external effect |
| JSON Schema 2020-12 | exact field contracts; contracts/v1/tools.json; positive/negative boundary tests |
| Agent Skills / host package specifications | canonical SKILL.md, per-host manifest/alias, package integrity and actual install/invocation evidence (PA-01–05, PB-01/02); no compatibility claim from schema validation |
| MCP | optional capability transport; legacy synthetic stdio evidence only, actual SDK/protocol/version and auth review when selected |
| OpenAPI 3.2.1 / RFC 9457 | N/A until owned HTTP endpoint exists; then approve API contract, errors, auth and lint/test before exposure |
| NIST AI RMF / GenAI profile | accountable owner, model/asset provenance and evaluation, rights/consent, budget gate |
| SLSA 1.2 / CycloneDX 1.7 | pin CI Actions, frozen lock, workspace SBOM, hashes; provenance and full tool/provider inventory before release |
| SemVer 2.0 / Conventional Commits 1.0 | version schemas/API, conventional PR/commit messages, breaking change requires major version and migration |

Official references: https://owaspsamm.org/model/ ; https://asvs.owasp.org/ ;
https://csrc.nist.gov/Pubs/sp/800/218/Final ; https://genai.owasp.org/ ;
https://json-schema.org/draft/2020-12 ; https://modelcontextprotocol.io/ ;
https://spec.openapis.org/oas/v3.2.1.html ; https://www.rfc-editor.org/rfc/rfc9457 ;
https://www.nist.gov/itl/ai-risk-management-framework ; https://slsa.dev/spec/v1.2/ ;
https://cyclonedx.org/specification/overview/ ; https://semver.org/ ;
https://www.conventionalcommits.org/en/v1.0.0/ .

## Merge and exposure boundaries
- Required owner review of changes and risks; main must use PRs, block force push/deletion
  and require the Foundation check, with independent reviewer if possible. Repository
  administration is separate from a workflow file. Confirm actual settings.
- Before Foundation merge: generated and committed native Bun lock, frozen install,
  passing native type/test/check on candidate commit; review scoped secret scan;
  owner approval. Local Node-only fixture execution is supplementary.
- P0-A package/fixture checks and P0-B actual host command compatibility; optional actual MCP proof when selected, SQLite/ledger/approval (P1), provider
  integration (P2), CapCut and editor (P3), and production (P4) remain separate gates.
- The credential/profile, paid external operation or file egress capability is
  deliberately absent in the current local read-only fixture. Introducing one
  requires an approved change, enforced scoped approval and durable budget/intent
  ledger with reconcile-only handling for UNKNOWN_SUBMISSION.
- SBOM inventories only local workspace package manifests, not Bun, CI internals,
  provider services or future SDKs. On adding an external dependency stop and
  extend tooling to lock-resolved component graph, license and vulnerability review.
- Scoped heuristic scan checks tracked files and pathname/credential patterns;
  not a complete DLP or history scan. Review repository history privately with a
  dedicated scanner before provider credentials enter any environment.
