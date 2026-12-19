# Gate / release checklist
Complete per version; record date, commit SHA, scope, reviewer and owner disposition. Blank checks are not passes.

- [ ] Approved SRS revision and release scope linked to issue/traceability.
- [ ] Architecture decisions, provider capability matrix and affected security boundaries reviewed.
- [ ] PR approved; code/build/dependencies versioned; repository settings and required checks verified.
- [ ] Requirements in release scope have passing tests or owner-approved disposition; actual provider tests labeled separately.
- [ ] Test output, defects, corrective actions and residual risks documented; high/critical risk treated or explicit owner disposition meeting policy.
- [ ] Secret/dependency scan and path/input/approval/redaction checks complete.
- [ ] Cross-platform host/OS/architecture support claims limited to tested versions.
- [ ] Final media and asset manifest validated if in scope; creator QC of continuity, narration, captions, duration and approved revisions.
- [ ] CapCut handoff/draft reopened in stated target version if claimed; otherwise document manual fallback.
- [ ] Release notes, installation, rollback/recovery, migration/backup instructions complete.
- [ ] Private evidence handled securely; no browser profile, actual project assets or credentials in public release.
- [ ] Owner acceptance recorded; tag/release only after approval. No auto-publish of creative content.

## Evidence record format
Version / commit / requirement IDs / test command / environment / result / evidence reference / reviewer / date / deviations / corrective action / decision.

## Design baseline merge (v4.2.1)
- [ ] Verify 20 risk entries and guard, exact candidate SHA, current main and strict native CI.
- [ ] No changed runtime/provider operations or dependencies outside approved scope.
- [ ] Owner explicitly accepts documentation-only baseline at exact head (not residual risk acceptance).
- [ ] High/critical treatments block relevant feature exposure at their gate; no P0 completion or release implied.
- [ ] If independent approval unavailable, record gap and owner manual sign-off; never substitute model comment.
