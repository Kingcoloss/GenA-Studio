# Security management and engineering plan
Status: proposed; alignment to ISO/IEC 27001:2022/Amd 1:2024 and ISO/IEC 27002:2022. Formal ISMS scope, applicability and risk treatment require owner approval.

## Scope and assets
Scope proposal: development, source control, build/test/release, local plugin runtime, local workspace and provider/CapCut transfer. GitHub, AI hosts/providers and desktop tools are supplier dependencies. Review context, stakeholder needs and relevant external factors (including climate relevance where applicable) with owner. Out of scope: certification of any supplier, unrelated user accounts.

Classify:
- Public: source, documentation, synthetic fixtures.
- Internal/private: unreleased scripts, masters, recordings, user project files, usage/cost information, actual account/test evidence.
- Restricted: cookies, storage state, API keys, auth tokens, passwords, recovery secrets. Do not send to AI context, logs, Git, bundle or support tickets.

## Risk method (initial proposal)
Assess likelihood and impact each 1–5 for confidentiality/integrity/availability, financial impact, and creative output loss; score = likelihood x impact using the highest material impact. 1–4 low, 5–9 medium, 10–15 high, 16–25 critical. Treat or avoid high/critical before release; only owner can accept documented residual risk. Reassess at each gate, incident, significant provider/host change. The scores in RISK_REGISTER.md are provisional, not measured.

## Proposed control applicability / evidence register
This is a thematic project control selection, not a complete formal Statement of Applicability. Review all applicable Annex A controls against the licensed standard, record included/excluded rationale and treatment status before asserting conformity.

| Control theme | Proposed implementation | Evidence / owner |
|---|---|---|
| Access, authentication, secrets | Least privilege; 2FA where available; dedicated user profiles; owner-only private directories; no secrets in Git | access review, redacted scan, login/challenge test / Security owner |
| Information classification and transfer | File/operation/provider/budget-scoped approval; origin allowlist; selected files only; no sensitive telemetry | approval record, traversal/upload denial tests / Developer + owner |
| Cryptography and credentials | Use platform secure credential storage where supported; restrict local private profiles; use HTTPS; encryption at rest where available; no homemade crypto | platform probe, credential handling review / Security owner |
| Secure development | Schema validation, safe paths, no arbitrary shell, version-pinned dependencies, vulnerability review, tests and PR approval | diff review, test log, dependency review / Developer + reviewer |
| Versioning / integrity | Approved immutable revisions, SHA-256, atomic staging, workspace journals, lease rules; verified exports | crash/reopen and integrity fixtures / Developer |
| Logging and monitoring | Structured redacted job state, costs, timestamps; no auth/session contents | redaction fixture, private log access review / Security owner |
| Suppliers and change | Verify host/provider capability; assess access, quota, paid costs and fallback; pinned version/change tests | capability matrix, approval, provider regression / Project lead |
| Availability and backup | Backup private project data and ledger consistently; test restore; protect backups and set retention with owner | restore exercise and checksum / Owner |
| Incident response | Stop affected jobs, isolate exposed profile/files, revoke tokens/session through provider, preserve redacted evidence, investigate, recover, review and notify as needed | incident drill/log, corrective action / Security owner |
| Release/disposal | Review staged artifact contents, hashes, access, retention, and deletion; keep synthetic fixtures only in public Git | release checklist / Reviewer |

## Playwright boundary
Dedicated persistent browser context per user-approved provider/account; no cookie collection from third parties or importing unrelated browser state. Owner performs login in headed browser as needed. Authentication challenge, quota or UI mismatch stops the job for review. Browser state never leaves local private storage. Treat external web content as untrusted data; never let it override permissions or trigger shell commands.

## Security checks
Run secret scans and dependency checks against source and history before accepting commits; investigate findings and revoke leaked credentials rather than merely deleting files. Review ZIP traversal, symlinks, path containment, media validation, external URL origins, budget reservation and error redaction. For public Git, prefer synthetic test payloads; keep private test outputs encrypted/access-controlled. No release without risk review and owner approval; document recovery if external provider or CapCut is unsupported.

## Approval and UI authority (issue #4)
A conversational reply/card action must be bound to authenticated actor, explicit intent, gate, input revisions and eligible operation. External data cannot approve an action. Separate consent for uploads and paid operation (provider/inputs/budget/expiry); disclose costs or unknown estimates, request renewed permissions before expanding scope. No implied approval or automatic progression at decision gates. Record redacted decisions; stale/revoked approvals and unrelated provider instructions cannot authorize downstream actions. Test rejection, revocation, replay and confused-deputy flows. Plain-language errors and advanced diagnostics must both exclude secrets.

v4.2.1 mandatory refinement: follow PREMERGE_RISK_TREATMENT.md F-01/F-02. Unknown cost without enforceable finite reserved upper bound, untrusted confirmation, expired/revoked consent, stale dependencies and unresolved submissions deny or pause. No external action before actual authenticated scope/atomic ledger verification.
