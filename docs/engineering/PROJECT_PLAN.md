# Project management and implementation plan
Baseline: v4.2.1-ISO design merged in PR #5. Foundation remediation merged; no full milestone gate passed.
Updated: 2026-12-26. Approval owner: repository owner; v4.2.1 design and limited issue #6 compatibility spike merged (PR #7); plugin-first governance delta issue #10 merged via owner-approved PR #11; v4.3.0 SRS/design reconciliation owner-approved and merged via PR #12. P0-A scoped implementation issue #13; owner review and exact-head CI pending for feature merge. Issue #8/PR #9 held as optional diagnostic.

## Objective and scope
GenA Studio (formerly ShortMediaStudio) will deliver independently installable host plugins Writer, Assets and Editor using versioned shared contracts and local workspace; no standalone application or new cloud service. A creator can complete one episode, switch providers, recover interrupted jobs without duplicate spend, and export a verified cut plus an editable handoff.

## Framework and standards baseline
| Reference | Project application |
|---|---|
| ISO/IEC 29110-4-1:2018; ISO/IEC 29110-5-1-2:2025 (Basic profile) | Lightweight project management and software implementation life cycle for a small team |
| ISO 9001:2026 | Requirements management, quality objectives, review, measuring results, feedback and corrective action |
| ISO/IEC 27001:2022 + Amd 1:2024 | Security governance, scope, risk assessment/treatment, review and improvement |
| ISO/IEC 27002:2022 | Select and implement relevant security controls; record applicability and evidence |

This is a practical, project-level alignment proposal, not a formal clause-by-clause assessment or certification. Obtain applicable standards, agree organization scope, review any transition arrangements, and perform an independent gap assessment if formal conformity is required. ISO/IEC 27002 is guidance, not a certifiable management system.

Official references:
- https://www.iso.org/standard/67223.html
- https://www.iso.org/standard/82669.html
- https://www.iso.org/standard/9001
- https://www.iso.org/standard/27001
- https://www.iso.org/standard/88435.html
- https://www.iso.org/standard/75652.html

## Roles
| Role | Accountability |
|---|---|
| Owner / product authority | Agreement, prioritization, project approval, external cost/upload approval, release and acceptance |
| Project lead | Plan and assess changes, track milestones, risk and actions |
| Developer / AI implementation assistant | Design, implement, document, test; surface uncertainties; cannot approve own deliverable |
| Reviewer / QA | Verify acceptance/test evidence and evaluate residual risks; seek separate reviewer where practical |
| Security owner | Approve risk treatment, access, incident response and private evidence handling |

For a one-person project, roles may be combined but reviews and approvals are logged; AI-generated work requires human acceptance. Identify named role holders privately.

## Lifecycle
| Activity | Work product and evidence |
|---|---|
| PM planning | Scope/agreement, approved SRS, estimate, prioritized issues, schedule, risks, roles, configuration list |
| PM execution | Issue/PR activity, versioned status, change requests, progress and actual cost/time |
| PM assessment/control | Review milestones, compare planned vs actual, handle deviations, update risks/actions |
| PM closure | Accepted release, known issues, handoff, archived evidence, lessons learned |
| SI initiation | Approved requirement and iteration plan |
| SI requirements | SRS and traceability, verification of completeness, owner validation of desired outcome |
| SI architecture/design | ADRs, contracts, trust boundaries, reviewed design |
| SI construction | Source commits, build outputs, reproducible dependencies, unit tests |
| SI integration/test | Integration and contract tests, actual provider probe where authorized, defect log, regression |
| SI delivery | Versioned release, verification/validation record, installation and recovery guide, owner acceptance |

## Milestones (not calendar commitments)
| Gate | Deliverables | Exit evidence |
|---|---|---|
| P0-A | Reviewed SRS/design, stage registry, three independent host packages and canonical skills; fixed fixture status/init preview/resume diagnostic | Package/registry validation, native CI, no egress, real writes or provider dependency; PA-01–05 |
| P0-B | Actual host install/invocation pilot; Windows x64 primary and second host per recorded availability | PB-01/02: actual results, denied capability, remove/reinstall, host/version-specific evidence; explicit limitation if second unavailable, no MCP prerequisite |
| P1 | Shared core, stable IDs, revisions, provider registry, approval/ledger; Writer, guided creator mode and master registry | One approved draft; exact 40/50-scene fixture; route switch; restart and schema tests |
| P2 | Assets; manual/import, optional host image; Meta browser + approved 6-scene pilot; ElevenLabs timing | Provider capability evidence; resume/reconcile; verified downloads; six-panel storyboard/review/repair; voice/timestamp test; fallback if unsupported |
| P3 | Editor (media probe/normalization, storyboard-linked timeline, audio/captions, render, CapCut handoff) | Six-clip valid portrait render; Thai subtitle check; actual handoff acceptance or recorded blocker |
| P4 | Full episode plus scale | Approved complete episode; configured scene count; render/manifest; cost/time metrics; non-technical usability pilot; manual effort and known constraints |

No live provider test, credentials, payment or publication is authorized by this plan. Ask the owner when required.

## Configuration, change and records
Main holds the approved stable milestone baseline. Develop integrates approved short-lived feature branches; a separate owner-approved milestone PR promotes develop to main. PR #9 is draft on develop as an optional compatibility diagnostic, not a dependency of plugin packaging. See ADR-0004. Requirement/design revisions, package versions, tool/model versions where available, tests and manifests identify their source commit. Changes describe impact, cost, security, data, test and acceptance, with owner disposition. Maintain traceability and ADRs. Use short-lived branches and PRs, recommend enforceable main/develop branch rules and mandatory checks once repository admin enables them. Private test evidence (real media/accounts) stays outside public Git with access controls and non-sensitive evidence references.

## Creator UX and production gates
See [Creator Experience](CREATOR_EXPERIENCE.md) and ADR-0003. G1–G6 are production approvals, not project implementation milestones P0–P4. Each milestone delivers usable guided workflows for the features it enables. All new acceptance criteria remain pending; historical risk and compliance reports are not re-scored by this design-only change. See COMPLIANCE_DELTA.md.

### v4.2.1 risk gate refinement
Before design merge follow PREMERGE_RISK_TREATMENT.md. All owner-approved direction preserved, 57 requirement IDs unchanged. No runtime or paid actions now. Approve exact candidate and design-only scope; for implementation, no high/critical exposure before actual required treatment evidence.
