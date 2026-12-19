# Quality management plan — ISO 9001-aligned
Status: proposed; all measures are targets, not achieved results.

## Quality policy and objectives
Prioritize consistent approved story assets, traceable/recoverable jobs, correct media output and creator usability. Do not trade security or approval for convenience.

| Measure | Target / method |
|---|---|
| Requirement coverage | 100% of required release-scope IDs linked to applicable tests and acceptance evidence |
| Automated checks | All applicable tests pass; no fabricated acceptance |
| Product scene coverage | Exact configured count of unique verified approved scenes; partial status explicit |
| Media conformance | 100% final releases pass metadata/playback/timeline checks; duration tolerance one frame after accounting for container padding |
| Recovery | Fixture proves resume only missing/failed jobs; ambiguous external jobs not auto-resubmitted |
| Security | No unresolved unacceptable risk or known critical/high defect without documented accepted disposition; secrets never committed |
| Provider quality | Track first-pass acceptance, actual cost per approved asset, and p50/p95 latency; do not promise fixed subscription throughput |
| Customer acceptance | Owner approves final cut and release; record feedback and manual effort |

Record baseline and target changes in issue/PR; actual values unknown until measured.

## Controls
- Verify requirements before design; match acceptance to observable outcomes. Validate that the solution meets the creator's intended need.
- Review architecture, contracts, security/privacy impact and media output with synthetic and approved real tests as applicable.
- Use unit, contract, integration, regression and compatibility tests; human-reviewed visual/narration quality cannot be replaced by metadata.
- Report issue, severity, affected version, reproduction, containment, root cause, corrective action and verification. Track until evidence supports closure.
- Evaluate provider and dependency reliability, capability, security, cost and change history before adoption. Record fallback and recovery.
- Review metrics at each gate (P0–P4), review quality/security plans at release or significant scope/provider change; record meeting decisions and actions. Periodically inspect whether the process is followed, not just whether tests pass.
- Keep audit records available to authorized reviewers. Real files/receipts/accounts are private; store redacted summaries or private evidence references in the public repository.

## Evidence
Issue -> requirement -> change/ADR -> commit/PR -> test run or manual validation -> defect resolution -> release/acceptance. A PR number alone is not test evidence. Record command, version, date, outcome, artifact checksum where relevant, reviewer and limitations.

## Creator usability and continuity (issue #4)
Proposed acceptance: at least 4 of 5 representative non-technical creators complete the six-scene workflow without technical instructions; include a rejected panel and resume, measure task success/time/blockers, obtain feedback and retest. Test Thai status and ordered text fallback; verify no silent approvals, no unnecessary regenerations and exact actual counts. Human reviews faces, wardrobe, props, setting and scene continuity; automated flags are advisory. These targets are not evidence of conformity or achieved metrics.

v4.2.1: F-03–F-05 in PREMERGE_RISK_TREATMENT.md specify exact selective repair, independent 9:16 media, selected WCAG 2.2 accessibility tests and 5-creator protocol. 4/5 target is not measured; no unsafe action or skipped gate counts as successful. Actual host and fallback proof required.
