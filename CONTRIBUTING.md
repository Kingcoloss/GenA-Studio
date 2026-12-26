# Contributing to GenA Studio

This repository hosts source code for the Writer, Assets and Editor plugins and their shared local core. See [project plan](docs/engineering/PROJECT_PLAN.md) and [architecture](docs/engineering/ARCHITECTURE.md).

## Workflow
- Create an issue using the change/defect template, with requirement IDs, acceptance and risks.
- Use a short-lived branch (feat/, fix/, chore/, docs/) from current develop, target develop, and commit focused changes. Main is the stable milestone baseline; promote develop to main only through a separate owner-reviewed milestone PR. See [ADR-0004](docs/engineering/adr/0004-plugin-first-host-agnostic.md).
- Run applicable tests and record evidence. Update traceability when requirements change. A requirement change needs owner approval and a new baseline revision.
- Open a PR; use the review checklist. Require owner approval and passing applicable checks before merge. Report any skipped check with justification.
- Tag releases only after the release gate; use semantic versioning for public package contracts. Keep compatibility and rollback documentation.
- Report security vulnerabilities privately to the repository owner through a verified channel; do not publish exploit details, secrets or private project data in issues.

The repository is public. Only source code, public-safe engineering documentation, and synthetic test fixtures belong here. Do not commit browser profiles, private media, voice samples, account details, or actual production project data.
